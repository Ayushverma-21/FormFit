# FormFit Assistant operations

## Public behavior

Click the chat icon after accepting or rejecting cookie preferences. The button stays out of the consent flow and hides during navigation panels and other modal dialogs. Minimize keeps a pending turn running. Close cancels the pending turn and returns its question to the input. Clear chat cancels work and removes the draft and conversation. Reload also clears chat.

The default public experience uses the website index. The initial page does not download the panel or index. Common questions, including the image compression suggestion, are answered from public records in the browser. More involved tool questions can use the same-origin endpoint. An unavailable API or provider falls back to the local answer. A usable answer is shown without a service failure warning. If there is no evidence, the assistant offers the Contact page. Use Copy response to transfer text yourself.

## Endpoint and data boundaries

`POST /api/chat` accepts JSON with a question, optional page, language and history. For example:

```json
{"message":"How do I use this?","path":"/jpg-to-pdf","language":"en","history":[]}
```

Serve the frontend and API together. The Origin header must match the configured HTTPS origin, the specific Vercel preview hostname or a same-host development loopback URL. The handler rejects arbitrary metadata, unknown paths, non-JSON requests, invalid roles and bodies above 40 KiB. The client only submits known public paths. Text is limited to 1,000 characters per turn, with at most 10 past messages. The UI keeps up to 60 entries in memory. Neither handler nor widget writes transcripts to permanent storage or application logs.

The result contains plain text, known source links and a source indicator. React escapes text. HTML, Markdown embeds, executable links and provider-supplied URLs are not rendered. The only outbound provider call is through the official [Google Gen AI SDK](https://ai.google.dev/gemini-api/docs/libraries). There are no model tools, remote URL fetches, attachments or automated emails.

## Configuration

Use the server environment, never a VITE-prefixed credential. See `FormFit_ui/.env.example`. Do not commit local environment files. Replace any credential shared in a conversation, and revoke a credential pasted into chat at the provider; removing it from local files is not enough.

| Variable | Default or use |
| --- | --- |
| SITE_URL | Exact site origin, https://form-fit-blue.vercel.app for production |
| CHATBOT_ENABLED | true enables the endpoint. false returns 503 while browser help remains usable |
| GEMINI_API_KEY | Optional server secret, unnecessary for the public knowledge experience |
| GEMINI_MODEL | gemini-helium |
| CHATBOT_MAX_MESSAGE_LENGTH | 1000, may be lowered |
| CHATBOT_MAX_HISTORY_MESSAGES | 10, may be lowered |
| CHATBOT_ALLOW_LOCAL_GEMINI | false, a separate explicit developer opt-in |

The model was returned by ListModels with generateContent support. [Google pricing](https://ai.google.dev/gemini-api/docs/pricing#gemini-helium) lists free-tier text usage. [Rate limits](https://ai.google.dev/gemini-api/docs/rate-limits) depend on the project, model and tier. Check active RPM, TPM and daily limits in [AI Studio](https://aistudio.google.com/rate-limit). A model listing does not verify a project's remaining quota or billing status. No billing setup is part of this project.

## Provider and abuse controls

Public generation is disabled in code, including on previews. The maximum number of public Gemini requests is zero across all instances. The existing Hobby firewall rule is reserved for contact. This deployment has no separate shared chat counter. The 20-requests-per-minute IP counter and in-flight request coalescing protect individual warm instances only. Cold starts reset counters. Origin checks are a browser safeguard and cannot authenticate scripts.

The optional adapter requires development mode, a loopback host, enabled flags and a key. For private eligible testing only, use a restricted, unbilled project, synthetic input and loopback access. It permits up to 25 calls per UTC day per local process. It sends a maximum of four prior excerpts of 400 characters each, the question, a language choice and at most three evidence records. It caps output at 420 tokens, disables automatic repeated attempts and uses an eight-second abort signal. Unsafe output, unknown evidence IDs, unsupported numbers, quota errors and timeouts revert to local guidance.

[Google's API terms](https://ai.google.dev/gemini-api/terms) restrict use on sites likely to be accessed by under-18s and impose regional and use restrictions. FormFit has student-facing exam pages. Do not enable public generation unless eligibility is resolved. Before any public AI rollout, review data processing terms and configure distributed per-client enforcement plus a shared project-wide quota with a fail-closed path. Review provider retention and regional restrictions again. Unpaid prompts and answers may be reviewed or used to improve Google products. Clearing chat only clears this tab.

## Local development and deployment

1. In FormFit_ui run `npm ci` and `npm run knowledge`. The lockfile includes `@google/genai`. Use `npm run dev` for Vite plus the local chat adapter.
2. For both functions, link the existing form-fit project from the repository root and use `npx vercel dev`. The tested Windows fallback is `npx --offline vercel@48.12.1 dev --listen 127.0.0.1:3910` if cached. Drop --offline if installation is needed. Export intended server values in the launching shell or use Vercel Development environment settings.
3. Use Vite, FormFit_ui as root, npm run build and dist output. Deploy project source so api/chat.js and api/contact.js are bundled. Rebuild after content changes. The rewrite excludes API paths and asset filenames.
4. In a protected preview verify /contact, then post a synthetic question from the same origin. Check for source knowledge and the expected route. The contact endpoint should reject an empty request with 422. See [the test report](CHATBOT_TEST_REPORT.md) for the latest results.
