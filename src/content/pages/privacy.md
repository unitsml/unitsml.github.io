---
title: Privacy Policy
description: How unitsml.org handles data — what the site does and does not collect, and which third-party services it contacts
---

# Privacy Policy

_Last updated: 26 December 2026_

This policy describes how **unitsml.org** handles information. UnitsML is
developed in CalConnect TC UNITS, part of
[CalConnect — The Calendaring and Scheduling Consortium](https://www.calconnect.org/),
which operates this website.

unitsml.org is a static website: every page is generated ahead of time and
served as a file. There is no application server of our own, no user accounts,
no comment system, and no contact form.

## What the site does not do

- It does **not** set cookies of its own.
- It does **not** use analytics, advertising, or tracking scripts.
- It does **not** create user accounts or accept submissions.
- It does **not** sell or share personal information.

The site's source confirms this: it loads no analytics or tracking code, makes
no network requests after a page has loaded, and stores nothing beyond the
on-device preferences described below.

## Hosting and server logs

unitsml.org is published through **GitHub Pages**, a hosting service operated by
GitHub, Inc. When your browser requests a page — or a file such as a JSON
document or an image — the request is handled by GitHub's servers. GitHub
receives the information that any web server receives: your IP address, your
browser's user agent, the URL requested, and the time of the request, and it
keeps standard server logs in connection with operating the service.

CalConnect and the UnitsML project do not receive or store those logs. GitHub's
handling of this information is described in the
[GitHub Privacy Statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).

## Storage on your device

The site stores a small amount of state in your browser's `localStorage` so that
interactive parts of the site remember your choices between visits:

| Key | Purpose |
| --- | --- |
| `unitsml-theme` | Your light or dark theme choice |
| `unitsml:dims-collected` | Progress in the interactive dimension-collection element on the home page |
| `unitsml:sound-readout-open` | Whether the sound readout on the home page is expanded |
| `unitsml:easter-eggs` | Which hidden extras on the site you have already found |

These values stay in your browser. They are never transmitted to us or to
anyone else, and clearing your browser's site data removes them.

## Search

Full-text search is provided by **Pagefind**. The search index is built when
the site is published and is served as static files from this site. Searching
happens entirely in your browser: your search terms are matched against the
index on your device and are not sent to a server or logged.

## UnitsDB data files

The pages under `/unitsdb/` — the units database browser — are generated at
build time. The JSON and JSON-LD files they use are static files served from
this site like any other page. There is no query service behind them.

## Third-party requests

Most pages are fully self-contained. Two kinds of page cause your browser to
contact a third party:

- **Web fonts.** Every page loads the Unbounded typeface from Google Fonts
  (`fonts.googleapis.com` and `fonts.gstatic.com`). Google receives the request,
  including your IP address and browser details, in order to serve the font.
  See the [Google Privacy Policy](https://policies.google.com/privacy).
- **Embedded videos.** The [Resources](/resources) page and the
  [SciDataCon 2022 blog post](/blog/2022-06-20-scidatacon-units-summit) embed
  YouTube videos. On those two pages your browser loads the player from
  YouTube (Google), which receives request information and may set its own
  cookies, subject to the
  [Google Privacy Policy](https://policies.google.com/privacy).

All other links on this site lead to separate websites — for example GitHub,
CalConnect, unitsdb.org, schema.unitsml.org, and standards bodies — which are
governed by their own privacy policies.

## Changes to this policy

We may update this policy as the site changes. The date at the top of this page
is the date of the latest revision.

## Contact

This site has no contact form and no mailing list. To ask about this policy, or
to raise a privacy question, reach the project through the
[UnitsML GitHub organization](https://github.com/unitsml) or
[CalConnect TC UNITS](https://www.calconnect.org/about/technical-committees/tc-units/).
