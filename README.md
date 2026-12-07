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

Phase 0 (accounts, repos and brand). The site itself is built in phase 3 and
opens sign-in only first. See the build plan:
https://claude.ai/artifact/U1H7RNKhj6nJtMV4UT6CiN

## What is here

| Path | What |
|---|---|
| `design/` | Design tokens and component CSS (yellow and black, after LocalGov Drupal) |
| `public/brand/` | Logo, marks and module icon |
| `public/` | Favicons and app icons |
| `docs/setup.md` | Accounts and settings the service needs |
| `.env.example` | Environment variables the site will read |

## How the service fits together

| Part | Repo | Job |
|---|---|---|
| Checker | vital-core (job mode) | Checks one page with a council's settings and returns the record |
| Runner | coach-train `vital_runner` role | Runs the checker on DJC's servers |
| Orchestration | journey-station `journey_vital` | Councils, levels, page lists, results, emails, the admin section |
| Queues | coach-rabbit `workers/vital/` | Scout, pacer, scan and finish workers |
| AI summaries | coach-engine `vital-summary` step | Local model summaries of what to improve |
| Website | this repo | Public pages and the council area |
| Drupal | localgov_insight, localgov_coach, localgov_vital | Fix lists inside a council's own Drupal |

## Principles

- Accessible: WCAG 2.2 AA, tested by its own checker each month, works with
  JavaScript off and at 400% zoom ([ACCESSIBILITY.md](https://github.com/mgifford/ACCESSIBILITY.md)).
- Sustainable: system fonts, static SVG, work done at build time, small CSS
  budget ([SUSTAINABILITY.md](https://github.com/mgifford/SUSTAINABILITY.md)).
- Open: AGPL-3.0, like vital-core.

## Licence

GNU Affero General Public License v3.0. See `LICENSE`. The logo text is
outlined from Inter Display (SIL Open Font License 1.1).
