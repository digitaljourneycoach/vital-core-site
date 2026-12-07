# Setup: accounts and settings (phase 0)

Everything the service needs before code runs. Each step says who does it.
Keep secrets in Vercel, Pantheon secrets or Ansible Vault, never in this repo.

## 1. This repository (David)

- Repo `digitaljourneycoach/vital-core-site`, AGPL-3.0.
- Public before the site opens, so the AGPL source offer is met; private is
  fine while it holds no running service.

## 2. Domain (David)

| Name | Points at | Notes |
|---|---|---|
| `localgovvital.org` | Vercel (vital-core-site project) | `A` 76.76.21.21, or as Vercel shows when the domain is added |
| `www.localgovvital.org` | Vercel, redirect to the apex | `CNAME cname.vercel-dns.com` |
| `data.localgovvital.org` | R2 bucket `vital-public` (custom domain) | Needs the zone on Cloudflare, as `scorebook.djcoach.io` is |

Email records for Resend (section 5) go in the same zone.

## 3. Storage: Cloudflare R2 (David)

Two new buckets, separate from the leaderboard's `scorebook` and `subscribers`.

| Bucket | Public | Holds | Token |
|---|---|---|---|
| `vital-public` | Yes, at `data.localgovvital.org` | Public council results, council and type indexes, the open data and API files | Write token for the finisher workers only |
| `vital-private` | No | Full findings for Registered and partner councils, AI summaries, PDF results | Write token for workers; read-only token for the website |

Turn on CORS for `vital-public` for `GET` from `https://localgovvital.org`.

## 4. Sign-in: Auth0 (David)

- New application "LocalGov Vital", type Regular Web Application, DJC branding.
- Connections: Google and Microsoft (council accounts). No passwords.
- Allowed callback: `https://localgovvital.org/auth/callback`, plus
  `http://localhost:3000/auth/callback` for development.
- Allowed logout and web origins: `https://localgovvital.org`, `http://localhost:3000`.
- Copy domain, client id and secret into Vercel as `AUTH0_*` (see `.env.example`).
- Restricted launch: the site checks each signed-in email against the
  Site access list in Station, so Auth0 needs no allowlist of its own.

## 5. Email: Resend (David)

- Add `localgovvital.org` as a sending domain and add the DNS records it shows.
- Sender: `LocalGov Vital <results@localgovvital.org>`, replies to a monitored DJC inbox.
- API key into Station's secrets as `VITAL_RESEND_API_KEY` (the emails are sent by Station).

## 6. Drupal.org project names (David)

Create the three projects (sandbox or full), so the names are held:

- `localgov_insight`: framework, report and node edit integration
- `localgov_coach`: DJC reporting
- `localgov_vital`: LocalGov Vital findings

Use `public/brand/drupal-module-icon.png` as the project image.

## 7. Hosting: Vercel (David or Claude)

- New project from this repo, framework Next.js, production branch `main`.
- Add the domains from section 2 and the environment variables from `.env.example`.
- `SITE_ACCESS=signed-in` until the public opening.

## 8. Checker: vital-core job mode (Claude)

- Mission spec on vital-core branch `claude/project-thread-7gx0c8`:
  `kitty-specs/job-mode-01M98ZNH/spec.md`. Built in phase 1 and offered upstream.
