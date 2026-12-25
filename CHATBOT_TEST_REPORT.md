# FormFit Assistant verification

## Executed tests

Latest local audit rerun:

| Check | Observed result |
| --- | --- |
| npm test | 119 passing tests in six files, including contact, assistant and navigation |
| npm run test:chat | 77 of 77 expected answer patterns matched, 77 of 77 expected routes present, 77 of 77 source lists allowlisted, 10 of 10 refusal cases passed |
| npm run lint | 216 modules checked |
| npm run build | Passed; 2052 modules transformed, 115 pages prerendered. ChatbotPanel remained a separate lazy chunk (254.89 kB) and was not preloaded in index.html |
| node e2e/chatbot.mjs | Chromium passed at widths 320, 768 and 1280 against the built preview |
| node e2e/contact.mjs | Chromium passed at all three widths in both languages and themes with intercepted submissions |
| npm run test:review | 4 files, 16 tests passed |
| Release, static and content integrity | Passed: 115 pages, 7519 local links, 0 issues; 24 guides, 20 FAQs |
| npm audit --audit-level=high | Zero reported vulnerabilities |
| Secret and client bundle scan | No exact secret or key/token pattern in 530 tracked and build files. No Google SDK name, provider API hostname or server credential variable name in client assets |
| Initial-load browser check | No panel or knowledge index request before the chat button is opened |

Earlier live checks recorded from the prior verification, not rerun in this audit:

| Check | Observed result |
| --- | --- |
| Vercel CLI development | Chat returned 200 JSON for compression, PDF context and privacy. Contact returned 422 for empty input |
| Protected Vercel preview | Contact form present, chat returned knowledge with /jpg-to-pdf for a contextual question, empty contact POST returned 422 |

## Coverage boundaries

The benchmark in `FormFit_ui/tests/chatBenchmark.mjs` has explicit source and phrase checks. These are deterministic acceptance criteria, not a guarantee of factual accuracy on unseen questions. They include conversion direction, size targets, unknown exam years, Hindi, Hinglish, document privacy, provider-independent troubleshooting and refusal cases. Privacy checks also verify answer polarity: safety and upload questions must not start with a contradictory "No", password-protected PDF requests route to the unavailable Protect PDF tool, and large-PDF follow-ups explain the limitation directly. Automated tests mock the Google SDK and check bounded context, duplicates, quota errors, unsafe links, unsupported numeric output and missing credentials.

Browser checks exercise open, minimize, close, keyboard Escape, clear, copying, localized suggestions, navigating through an answer, offline fallback, inert markup and no automatic contact field transfer. The image compression suggestion was checked specifically for absence of a spurious service error. Browser sizing was emulated in Chromium. Physical keyboards and screen readers were not tested.

The supplied credential was used only for model discovery in earlier verification. No live Gemini answer was generated in this audit. No production AI quota or shared chat limiter was activated. No live email was sent. The earlier protected preview check did not change the production alias. The Gemini credential pasted into chat still matches the gitignored local `FormFit_ui/.env.local` file and must be treated as exposed: rotate it at the provider and remove or replace it locally. Public generation remains hard-disabled.
