# FormFit contact email

## Delivery setup

1. Open [Resend Domains](https://resend.com/domains) and add a domain you control. A dedicated sending subdomain such as `mail.example.com` keeps the configuration separate from existing mail. A Vercel project hostname does not provide control of the parent domain's DNS.
2. Copy the exact DNS names, record types, priorities and values shown by Resend into your DNS provider. These normally include the DKIM TXT record, SPF TXT record and return-path MX record. Keep existing mailbox MX records intact. Wait for the domain to show **Verified**. See [Resend domain verification](https://resend.com/docs/dashboard/domains/introduction).
3. Create a sending-only API key restricted to the verified domain. Rotate keys that have been shared in chat or logs. Never add the key to Git, browser code or a variable prefixed with `VITE_`.
4. In the Vercel project settings set the following environment variables for Production. Use a separate key and test inbox for intentional nonproduction mail. Keep the key out of untrusted previews.

| Variable | Purpose |
| --- | --- |
| `RESEND_API_KEY` | Sensitive server secret from Resend |
| `EMAIL_FROM` | Bare address on the verified domain, such as `contact@mail.example.com`. Code sets the display name to FormFit. |
| `EMAIL_TO` | One bare destination address controlled by the team |
| `SITE_URL` | Exact public origin, currently `https://form-fit-blue.vercel.app` |

`VITE_SITE_URL` is a separate public SEO setting. After changing server variables, create a new deployment. A preview built with missing credentials will continue to reject requests.

## Local setup

Run `npm ci` in `FormFit_ui`. The dependency is already installed by the lockfile. To add it to a fresh checkout without the dependency, run `npm install resend`.

From the repository root run `npx vercel link` and select the existing **form-fit** project with **FormFit_ui** as Root Directory. Use Vercel's Development variables or export the four server variables in the shell before starting the CLI. Keep private local values in the ignored `FormFit_ui/.env.local`. Do not overwrite a populated file.

```powershell
if (!(Test-Path FormFit_ui/.env.local)) {
  Copy-Item FormFit_ui/.env.example FormFit_ui/.env.local
}
# Fill in only the intended development values before running this section.
Get-Content FormFit_ui/.env.local | ForEach-Object {
  if ($_ -match '^(RESEND_API_KEY|EMAIL_FROM|EMAIL_TO|SITE_URL)=(.*)$') {
    [Environment]::SetEnvironmentVariable($Matches[1], $Matches[2], 'Process')
  }
}
npx vercel dev
```

Use plain unquoted values for the PowerShell example. Stop any process already using the port, or pass `--listen 127.0.0.1:3910`. On Windows systems where the CLI builder fails to create symlinks, the tested fallback is `npx --yes vercel@48.12.1 dev --listen 127.0.0.1:3910`. Plain Vite (`npm run dev` and `npm run preview`) also mounts `/api/contact` and `/api/chat` locally and reads server variables from `FormFit_ui/.env.local`. Missing or incomplete mail settings return 503 `configuration`, which the form reports as a setup message rather than a retry error. For local-only testing before a domain is verified, Resend's test sender `onboarding@resend.dev` can deliver to the Resend account's own signup address; never use that sender in production.

## Abuse prevention

In Vercel Firewall configure a [fixed-window rate rule](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting) for paths starting with `/api/contact`. Count by IP, allow five requests per 600 seconds and use the rate-limit action. Review the diff and publish the rule before enabling mail. This uses the included Hobby rule. Counters are regional and visitors sharing an IP share the allowance. A warm function's bounded IP counter supplements this rule. It resets on cold starts.

The form includes a honeypot. The server restricts origins, JSON size, fields, header characters and recipients. Origin checks cannot distinguish all scripted clients. Repeated identical requests reuse a [Resend idempotency key](https://resend.com/docs/dashboard/emails/idempotency-keys) for the same submission minute. The client retains its start time across unedited retries for up to ten minutes of server tolerance. The provider retains each key for 24 hours. A new submission in a later minute can send again.

Cloudflare Turnstile is deferred. Start with the firewall, honeypot and single recipient. If distributed spam appears, evaluate a challenge with [server-side verification](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/) and update privacy disclosures before enabling it. Acknowledgement emails are disabled.

## Deployment and checks

Use the existing Vite project, `npm run build`, and `dist` output. Deploy the project source so Vercel includes `api/contact.js`. The SPA fallback excludes API routes, Vite internals and files with extensions. Use a protected preview first. Confirm the contact page and function share one origin.

Run `npm test`, `npm run build` and `node e2e/contact.mjs` from FormFit_ui. The browser test needs `npm ci` in e2e and its Playwright Chromium installation. Tests never send email.

Before enabling production, check that an empty JSON request with a matching Origin returns 422. A valid submission with missing settings returns 503. After verification and configuration, send one clearly marked test using non-sensitive data. Check the Resend event, inbox, spam folder, subject, both body versions and Reply-To. A 202 response means Resend accepted the email. Only a mailbox check confirms receipt. Do not put visitor content in tickets or deployment logs.
