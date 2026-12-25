# FormFit architecture

FormFit prerenders React routes at build time. Image, PDF and exam tools continue to process files in the browser. There is no database, user account or background mail worker.

## Contact workflow

1. `FormFit_ui/src/features/foundation/ConnectSection.jsx` renders the existing form on the homepage and Contact page. The English and Hindi strings live in `content/contactContent.js`. Form entries remain in the controls. No message data is saved to browser storage.
2. The component and function share `shared/contact.js` validation. The browser sends JSON to the same origin at `POST /api/contact` with name, email, optional subject, message and an empty website trap. The request start header stabilizes retries. The browser blocks concurrent submissions and times out after 20 seconds.
3. Vercel Firewall provides the deployment-level limit once published. The Node handler in `api/contact.js` checks method, origin, media type, IP limits, 24 KiB size, allowed fields, trap and field values. Each warm instance stores only temporary IP counters. The application does not log request content.
4. `server/contactEmail.js` renders escaped HTML and plain text. The server supplies the recipient, verified From mailbox, source and reference. Only Reply-To uses the visitor's email. A keyed digest of the source, normalized submission and UTC minute provides the reference and Resend idempotency key.
5. Only a Resend success with a provider ID yields HTTP 202 and clears the form. Errors preserve user input. The response exposes a status code and, where appropriate, field names or a reference. No attachments, uploaded documents or automatic replies are included.

## Responses

| HTTP | Meaning |
| --- | --- |
| 202 | Accepted by Resend |
| 400, 403, 405, 413, 415 | Invalid payload, origin, method, size or media type |
| 422 | Field validation failed |
| 429 | Rate limit |
| 502 | Provider failure or unconfirmed response |
| 503 | Incomplete or rejected mail configuration |

See [email operations](EMAIL_SERVICE.md) for DNS, deployment and troubleshooting.

## FormFit Assistant

The launcher lives inside BrowserRouter and outside the route transition so navigation keeps one conversation. The panel, local search and public index load at first open. A native dialog provides focus management. The assistant reads the normalized public route and language. It receives no file objects, form values, query strings or URL fragments.

The browser answers common requests directly. More involved tool questions can use the same-origin Node handler in `api/chat.js`. Client and function share retrieval under `shared/chatbot`. The function rebuilds evidence from the public index and never accepts a client-provided model, prompt, source list or target URL. Only the server-side adapter imports the Google SDK. Public generation has a hard zero allowance.

Responses use plain React text and separate links validated against public routes and the official exam source list. The chat has no action or email tools. A visitor may copy an answer and open Contact manually. See [service controls](CHATBOT_SERVICE.md).
