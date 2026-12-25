# FormFit Assistant

- [x] Audit routes, working tools, exam evidence and localized content.
- [x] Generate the public knowledge index and implement retrieval.
- [x] Add the protected Gemini adapter and serverless endpoint.
- [ ] Keep public generation off pending provider eligibility, distributed rate limits and a project quota review.
- [x] Add the accessible widget, local fallback and privacy copy.
- [x] Run benchmark, browser checks, mocked API tests and build.
- [x] Verify the Vercel preview and document operational limits.
- [ ] Rotate the Gemini credential pasted into chat and remove or replace it in the ignored `FormFit_ui/.env.local` before any live provider use.
- [ ] Review public release separately from the pending contact sender configuration.

# Contact email rollout

- [x] Replace draft submission on the shared contact form and retain the separate direct email links.
- [x] Add server validation, the Resend SDK, templates, retry handling and bilingual privacy copy.
- [x] Run mocked API, browser, production build and protected preview checks.
- [x] Configure the production recipient, origin and sensitive API key in Vercel.
- [x] Stage the FormFit contact firewall rule.
- [ ] Approve and publish the staged Vercel rate-limit rule. Confirm a sixth request within ten minutes is blocked at the edge.
- [ ] Verify a sender domain in Resend, rotate the shared key to a sending-only secret, and set EMAIL_FROM.
- [ ] Verify one real message with the approved sender and recipient. Check Reply-To and delivery events.
- [ ] Deploy the configured source to production and confirm the live contact page.
