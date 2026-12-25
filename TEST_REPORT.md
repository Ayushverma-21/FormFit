# Contact email verification

| Check | Outcome |
| --- | --- |
| npm test | 109 tests passed across five files, including mocked Resend and form state tests |
| npm run build | Passed, 115 prerendered routes |
| Content, static and release checks | Passed |
| npm audit --audit-level=high | Zero reported vulnerabilities |
| Chromium contact check | Passed at 320, 768 and 1280 pixels in English and Hindi, both themes |
| Local Vercel CLI | Version 48.12.1 served the page and function together. Version 69 encountered Windows symlink permissions. |
| Protected Vercel preview | Contact page contained the correct form action. Empty JSON returned 422. Valid input without sender credentials returned 503. |
| Bundle check | No Resend API key, private environment names or Resend API hostname detected in dist |
| Real sending and inbox delivery | Pending a verified sender. No real email sent. |
| Distributed throttling | Rule staged. Live enforcement pending publication. |

The unit tests exercise empty and invalid inputs, optional subject, boundary lengths, escaped content, header injection, unexpected fields, origin and size restrictions, the honeypot, repeated requests, local throttling, configuration errors and provider failures. Browser requests were intercepted for success and retry checks. The local Vercel browser test confirmed a configuration error preserves the message. The preview did not receive a production key.
