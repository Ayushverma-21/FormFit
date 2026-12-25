const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = value => value.replace(/[&<>"']/g, char => entities[char]);

export function contactEmail(data, source, reference, submitted) {
  const subject = data.subject || 'FormFit Contact Enquiry';
  const fields = [
    ['Name', data.name], ['Email', data.email], ['Subject', subject], ['Message', data.message],
    ['Submitted (UTC)', submitted], ['Reference ID', reference], ['Website', source],
  ];
  const text = ['FormFit', 'New Contact Enquiry', ...fields.map(([label, value]) => label + '\n' + value)].join('\n\n');
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1"></head>
    <body style="margin:0;background:#f1f5f9;color:#0f172a;font:16px/1.6 Arial,sans-serif">
      <div style="max-width:560px;margin:16px auto;background:#fff;border:1px solid #cbd5e1;border-radius:12px;overflow:hidden">
        <div style="padding:16px 24px;background:#0f766e;color:white;font-size:22px;font-weight:bold">FormFit</div>
        <div style="padding:20px 24px;overflow-wrap:anywhere;word-break:break-word">
          <h1 style="margin:0;font-size:22px">New Contact Enquiry</h1>
          ${fields.map(([label, value]) => `<div style="margin-top:16px;border-top:1px solid #e2e8f0;padding-top:10px">
            <strong style="color:#0f766e;font-size:14px">${label}</strong>
            <div style="white-space:pre-wrap">${escape(value)}</div></div>`).join('')}
        </div>
      </div>
    </body></html>`;
  return { subject, replyTo: data.email, text, html };
}
