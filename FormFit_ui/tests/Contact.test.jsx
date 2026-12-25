import { Readable } from 'node:stream';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ConnectSection from '../src/features/foundation/ConnectSection';
import i18n from '../src/utils/i18n';
import handler from '../api/contact';
import { validateContact } from '../shared/contact';

const send = vi.hoisted(() => vi.fn());
vi.mock('resend', () => ({ Resend: class { emails = { send }; } }));
const origin = 'https://example.test';
const valid = { name: 'Test Sender', email: 'test@example.org', subject: '', message: 'Question about sizing' };
let ip = 0;
async function post(body = valid, headers = {}, method = 'POST', parsed = false) {
  const request = Readable.from([typeof body === 'string' ? body : JSON.stringify(body)]);
  if (parsed) request.body = body;
  request.headers = { origin, 'content-type': 'application/json', 'x-vercel-forwarded-for': '192.0.2.' + ++ip, ...headers };
  request.method = method;
  const res = { setHeader: vi.fn(), status(status) { this.code = status; return this; },
    json(result) { return { status: this.code, ...result }; } };
  return handler(request, res);
}

beforeEach(async () => {
  await i18n.changeLanguage('en');
  vi.stubEnv('SITE_URL', origin);
  vi.stubEnv('EMAIL_FROM', 'sender@example.test');
  vi.stubEnv('EMAIL_TO', 'support@example.test');
  vi.stubEnv('RESEND_API_KEY', 'mock-only');
  send.mockReset().mockResolvedValue({ data: { id: 'accepted-test' } });
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

it('sends escaped HTML and plain text, with server-controlled addresses and a stable retry key', async () => {
  const input = { ...valid, message: '<script>bad</script>\nA & B', name: '<Name>' };
  const headers = { 'x-contact-start': String(Date.now()) };
  const result = await post(input, headers);
  expect(result.status).toBe(202);
  expect(await post(input, headers)).toEqual(result);
  const [mail, options] = send.mock.calls[0];
  expect(options).toEqual({ idempotencyKey: 'formfit-contact/' + result.reference });
  expect(send.mock.calls[1]).toEqual(send.mock.calls[0]);
  expect(mail).toMatchObject({ from: 'FormFit <sender@example.test>', to: ['support@example.test'],
    subject: 'FormFit Contact Enquiry', replyTo: valid.email });
  expect(mail.html).toContain('&lt;script&gt;bad&lt;/script&gt;');
  expect(mail.html).toContain('&lt;Name&gt;');
  expect(mail.html).not.toContain('<script>');
  for (const detail of [input.message, result.reference, origin, 'Submitted (UTC)', 'New Contact Enquiry']) expect(mail.text).toContain(detail);
  expect(mail).not.toHaveProperty('attachments');
  await post({ ...valid, subject: ' My question ' });
  expect(send.mock.calls[2][0].subject).toBe('My question');
});

it('handles pre-parsed Vercel bodies, including size limits without Content-Length', async () => {
  expect((await post(valid, {}, 'POST', true)).status).toBe(202);
  expect((await post({ ...valid, message: 'x'.repeat(26000) }, {}, 'POST', true)).status).toBe(413);
});

it('rejects spoofed fields, spam, invalid origins, malformed and oversized bodies', async () => {
  expect((await post(valid, {}, 'GET')).status).toBe(405);
  expect((await post(valid, { origin: 'https://other.test' })).status).toBe(403);
  expect((await post(valid, { origin: undefined })).status).toBe(403);
  expect((await post(valid, { 'sec-fetch-site': 'cross-site' })).status).toBe(403);
  expect((await post(valid, { 'content-type': 'text/plain' })).status).toBe(415);
  expect((await post('not JSON')).status).toBe(400);
  expect((await post('x'.repeat(25000))).status).toBe(413);
  expect((await post(valid, { 'content-length': '25000' })).status).toBe(413);
  for (const field of ['from','to','website','attachments']) expect((await post({ ...valid, [field]: 'trap' })).status).toBe(400);
  for (const values of [{}, { ...valid, email: 'missing@domain' }, { ...valid, name: ' ' },
    { ...valid, subject: 'Hi\r\nBcc: test@example.org' }, { ...valid, message: [] }]) expect((await post(values)).status).toBe(422);
  expect(send).not.toHaveBeenCalled();
});

it('enforces field lengths at both boundaries', () => {
  for (const [field, min, max] of [['name',2,100], ['subject',0,150], ['message',10,3000]]) {
    for (const n of [min,max,max+1,Math.max(0,min-1)]) {
      const { errors } = validateContact({ ...valid, [field]: 'x'.repeat(n) });
      expect(Boolean(errors[field])).toBe(n < min || n > max);
    }
  }
});

it('limits repeated requests from one IP', async () => {
  const headers = { 'x-vercel-forwarded-for': '198.51.100.1' };
  for (let i = 0; i < 5; i++) expect((await post(valid, headers)).status).toBe(202);
  expect((await post(valid, headers)).status).toBe(429);
  expect(send).toHaveBeenCalledTimes(5);
});

it.each(['EMAIL_FROM','EMAIL_TO','RESEND_API_KEY','SITE_URL'])('fails closed without %s', async name => {
  vi.stubEnv(name, '');
  expect(await post()).toEqual({ status: 503, code: 'configuration' });
  expect(send).not.toHaveBeenCalled();
});

it('keeps provider errors private and requires an acceptance ID', async () => {
  send.mockResolvedValueOnce({ error: { statusCode: 403, message: 'private' } })
    .mockResolvedValueOnce({ error: { statusCode: 429 } }).mockRejectedValueOnce(new Error('private')).mockResolvedValueOnce({});
  expect(await post()).toEqual({ status: 503, code: 'configuration' });
  expect((await post()).status).toBe(429);
  expect(await post()).toEqual({ status: 502, code: 'failed' });
  expect((await post()).status).toBe(502);
});

it('validates locally, prevents duplicate clicks, preserves failures and clears after acceptance', async () => {
  let finish;
  const fetch = vi.fn().mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }))
    .mockResolvedValueOnce({ status: 202, json: async () => ({ code: 'accepted', reference: 'test' }) });
  vi.stubGlobal('fetch', fetch);
  render(<MemoryRouter><ConnectSection /></MemoryRouter>);
  const form = screen.getByRole('form');
  fireEvent.submit(form);
  expect(form.querySelectorAll('[aria-invalid=true]')).toHaveLength(3);
  for (const [name, value] of Object.entries(valid)) fireEvent.change(form.elements[name], { target: { value } });
  fireEvent.submit(form);
  fireEvent.submit(form);
  expect(screen.getByRole('button', {name: 'Sending Message...'})).toBeDisabled();
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(fetch.mock.calls[0][0]).toBe('/api/contact');
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ ...valid, website: '' });
  finish({ status: 503, json: async () => ({ code: 'configuration' }) });
  expect(await screen.findByText(/Email sending is not configured/)).toBeVisible();
  expect(form.elements.message.value).toBe(valid.message);
  fireEvent.click(screen.getByRole('button', {name:'Try Again'}));
  expect(await screen.findByText('Message Sent')).toBeVisible();
  expect(form.elements.message.value).toBe('');
  expect(screen.getByRole('status')).toHaveTextContent('Thank you for contacting FormFit.');
  expect(fetch.mock.calls[0][1].headers).toEqual(fetch.mock.calls[1][1].headers);
  fireEvent.change(form.elements.name, { target: { value: 'Another Sender' } });
  expect(screen.getByRole('button', {name:'Send Message'})).toBeEnabled();
});
