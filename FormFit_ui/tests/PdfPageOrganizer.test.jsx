import { useState } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import PdfPageOrganizer from '../src/components/tools/PdfPageOrganizer';

const preview = vi.hoisted(() => ({ loadPdfPreview: vi.fn(), renderPdfThumbnail: vi.fn() }));
vi.mock('../src/utils/pdfPreview', () => preview);
const file = new File(['fixture'], 'pages.pdf');
function Harness() {
  const [selection, setSelection] = useState('');
  return <><output data-testid="selection">{selection}</output><PdfPageOrganizer file={file} selection={selection} onChange={setSelection} text={en => en} /></>;
}
beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ drawImage: vi.fn() });
  preview.loadPdfPreview.mockResolvedValue({ numPages: 3, destroy: vi.fn().mockResolvedValue() });
  preview.renderPdfThumbnail.mockResolvedValue();
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.clearAllMocks(); });

it('moves, removes and restores pages without producing an empty selection', async () => {
  render(<Harness />);
  await screen.findByRole('button', { name: 'Move earlier: page 2' });
  fireEvent.click(screen.getByRole('button', { name: 'Move earlier: page 2' }));
  expect(screen.getByTestId('selection')).toHaveTextContent('2,1,3');
  fireEvent.click(screen.getByRole('button', { name: 'Remove page 1' }));
  fireEvent.click(screen.getByRole('button', { name: 'Remove page 3' }));
  expect(screen.getByTestId('selection')).toHaveTextContent('2');
  expect(screen.getByRole('button', { name: 'Remove page 2' })).toBeDisabled();
  fireEvent.click(screen.getByRole('button', { name: 'Restore all pages' }));
  expect(screen.getAllByRole('button', { name: /^Remove page/ })).toHaveLength(3);
});

it('releases a document that finishes loading after unmount', async () => {
  let resolve;
  preview.loadPdfPreview.mockImplementation(() => new Promise(done => { resolve = done; }));
  const view = render(<Harness />);
  await waitFor(() => expect(resolve).toBeTypeOf('function'));
  view.unmount();
  const destroy = vi.fn().mockResolvedValue();
  resolve({ numPages: 3, destroy });
  await waitFor(() => expect(destroy).toHaveBeenCalledOnce());
});

it('shows invalid selections without silently replacing the requested order', async () => {
  render(<PdfPageOrganizer file={file} selection="4" onChange={vi.fn()} text={en => en} />);
  expect(await screen.findByRole('alert')).toHaveTextContent('Correct the page selection');
  expect(screen.queryByRole('button', { name: /^Remove page/ })).not.toBeInTheDocument();
});
