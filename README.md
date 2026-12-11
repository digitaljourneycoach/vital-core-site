# LocalGov Vital

The website for [localgovvital.org](https://localgovvital.org): monthly
automated accessibility checks of UK council websites, with the rules in
public.

LocalGov Vital runs [vital-core](https://github.com/mgifford/vital-core), the
open source checker created by Mike Gifford, for the LocalGov Drupal
community. It is run by Digital Journey Coach on behalf of the Open Digital
Cooperative, in partnership with Mike Gifford, founder of vital-core.

It is not a leaderboard. Councils are found by name and council type, never
ranked. Automated checks find roughly a third of barriers: a clean result is
a floor, not a finish line.

## Status

The site shell: public pages, the council finder, council and council-type
pages from the published results, and sign-in. It opens sign-in only first
(`SITE_ACCESS`): `private`, the default, needs sign-in for every page; with `signed-in` only the home page and the pages about
the service are open to everyone.

## Run it

```bash
npm install
cp .env.example .env.local   # fill in what you have; Auth0 is optional locally
npm run dev                  # http://localhost:3000
npm test                     # unit tests (Node's built-in runner)
npm run build
```

Without Auth0 settings nobody can sign in, and restricted pages point to
`/signed-in-only`. Set `SITE_ACCESS=public` to see every page locally.

Automated accessibility checks of the site itself can pass the launch lock
with an `x-site-check` header that matches `SITE_CHECK_TOKEN` (32 characters
or more). It shows them what a signed-out visitor will see at launch; the
account area still needs a real sign-in.

## What is here

| Path | What |
|---|---|
| `src/app/` | Pages (Next.js App Router) |
| `src/lib/model.ts` | Shapes of the published results and pure helpers (tested) |
| `src/lib/data.ts` | Reads published results, cached for an hour |
| `src/lib/api.ts` | Accounts: which councils a signed-in person looks after (server only) |
| `src/lib/private.ts` | Full findings for people allowed to see them (read-only token, server only) |
| `src/app/account/` | The council area: link your account, emails, full findings |
| `src/proxy.ts` | Sign-in and the restricted launch |
| `design/` | Design tokens and component CSS (yellow and black, after LocalGov Drupal) |
| `public/brand/` | Logo, marks and module icon |
| `public/` | Favicons and app icons |
| `.env.example` | Environment variables the site will read |

## How it fits together

This repository is the public website only. The checks are made by
[vital-core](https://github.com/mgifford/vital-core) and run on Digital
Journey Coach's own infrastructure, which is not part of this repository.
The site reads published results and shows them.

## Principles

- Accessible: WCAG 2.2 AA, tested by its own checker each month, works with
  JavaScript off and at 400% zoom ([ACCESSIBILITY.md](https://github.com/mgifford/ACCESSIBILITY.md)).
- Sustainable: system fonts, static SVG, work done at build time, small CSS
  budget ([SUSTAINABILITY.md](https://github.com/mgifford/SUSTAINABILITY.md)).
- Open: AGPL-3.0, like vital-core.

## Licence

GNU Affero General Public License v3.0. See `LICENSE`. The logo text is
outlined from Inter Display (SIL Open Font License 1.1).
