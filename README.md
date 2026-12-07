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
opens sign-in only first.

## What is here

| Path | What |
|---|---|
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
