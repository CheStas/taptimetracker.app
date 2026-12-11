# Changelog

## [0.14.0](https://github.com/CheStas/taptimetracker.app/compare/v0.13.0...v0.14.0) (2026-12-11)


### Features

* **app:** trend chart and heat map in Summary, live tab title, logo goes to Main, footer brand ([e2ce60e](https://github.com/CheStas/taptimetracker.app/commit/e2ce60ea41b48756916e1cf690f3e7986a24491d))
* **site:** focus and Pomodoro app comparisons, focus story on the home page ([0674f3c](https://github.com/CheStas/taptimetracker.app/commit/0674f3c5a822dd6d09e97b5c737843bf8043810e))
* **site:** one page per search, alternatives to aTimeLogger, Toggl and Clockify, a fixed footer ([43e86af](https://github.com/CheStas/taptimetracker.app/commit/43e86af6ff716482cabc56ab58e4cb102b3dd8d2))

## [0.13.0](https://github.com/CheStas/taptimetracker.app/compare/v0.12.0...v0.13.0) (2026-11-27)


### Features

* **app:** type or step any time back to the reset hour, linked share highlight with donut/bars, clearer categories ([7bf5f66](https://github.com/CheStas/taptimetracker.app/commit/7bf5f66fa37f6a47018fee2a3537fa15a517ed9b))

## [0.12.0](https://github.com/CheStas/taptimetracker.app/compare/v0.11.0...v0.12.0) (2026-11-10)


### Features

* **site:** sharpen search and AI answers across the site ([6ee27e1](https://github.com/CheStas/taptimetracker.app/commit/6ee27e132a346bcd9b519188757d01345410801a))


### Performance

* **site:** cache hashed assets for a year ([789666e](https://github.com/CheStas/taptimetracker.app/commit/789666e51121d5d64ce4c5dd5ba680df978e42c1))

## [0.11.0](https://github.com/CheStas/taptimetracker.app/compare/v0.10.0...v0.11.0) (2026-11-09)


### Features

* **app:** add a mini window that stays on top of other apps ([8a25b85](https://github.com/CheStas/taptimetracker.app/commit/8a25b853d9291cba9a76cd75b188aa154781a4c5))
* **site:** explain what can be tracked and the mini window on the landing page ([9d7ad46](https://github.com/CheStas/taptimetracker.app/commit/9d7ad46f56369c9f4a946a90752f9159ebf46cac))


### Bug Fixes

* **analytics:** send the daily usage event only once the day has tracked time ([049f83c](https://github.com/CheStas/taptimetracker.app/commit/049f83c5db1dbfa8333d6962a10c13d71a460d4e))

## [0.10.0](https://github.com/CheStas/taptimetracker.app/compare/v0.9.0...v0.10.0) (2026-11-04)


### Features

* **app:** keep the screen on from the footer and drop desktop-only pieces ([5f92df7](https://github.com/CheStas/taptimetracker.app/commit/5f92df7d5937bbe7fa03d938f6fce4ef24be0b70))
* **site:** rename to Tap Time Tracker and add FAQ, how-tos, structured data and llms.txt ([13385cb](https://github.com/CheStas/taptimetracker.app/commit/13385cb0a640481fdf479842e04b0ed6bc68396c))

## [0.9.0](https://github.com/CheStas/taptimetracker.app/compare/v0.8.0...v0.9.0) (2026-11-04)


### Features

* **app:** translate the app (English, Ukrainian) with a language setting shared with the site ([260acd4](https://github.com/CheStas/taptimetracker.app/commit/260acd48f298c4c4eb9cff23080ce62f556aa430))
* **i18n:** add Spanish, German, French, Japanese, Portuguese, Turkish, Italian, Persian, Dutch and Chinese with a flag language picker ([1f8b8e2](https://github.com/CheStas/taptimetracker.app/commit/1f8b8e2c48e74756b70281c50f162dfc5fea92cf))
* **site:** add a 404 page per language, served with status 404 ([93f036b](https://github.com/CheStas/taptimetracker.app/commit/93f036b56d831e1a1552e9e3f641afb87e0fb538))
* **site:** build the site pages per language with hreflang, a language switcher and banner ([1b0100f](https://github.com/CheStas/taptimetracker.app/commit/1b0100fdaed3273b73010085a380884f68c0c4fe))

## [0.8.0](https://github.com/CheStas/taptimetracker.app/compare/v0.7.0...v0.8.0) (2026-11-02)


### Features

* footer on every page, scroll room and touch margins on main, timeline labels on hover and touch, per-day guide lines, service worker for a standalone PWA ([878f4b2](https://github.com/CheStas/taptimetracker.app/commit/878f4b2d64a19a206f56419b9577a2fc790dc0dd))
* serve the site from a Cloudflare Worker with /api/feedback; deploy on push to main ([cfdfc51](https://github.com/CheStas/taptimetracker.app/commit/cfdfc5144a72dac6bd91ab83f8446023e14335d2))
* serve the site from a Cloudflare Worker with /api/feedback; deploy on push to mainFeat/cloudflare worker ([d17c276](https://github.com/CheStas/taptimetracker.app/commit/d17c2764e737f292b42286b85ff11132f969c49a))

## [0.7.0](https://github.com/CheStas/taptimetracker.app/releases/tag/v0.7.0) (2026-11-02)

First tagged release. It covers everything built so far; later entries list only what changed since the
previous release.

### Features

* **tracking:** tap an activity to switch to it, tap the active one to stop; today's total, per-activity totals and
  the current run; backdate a switch ("active since…", "stop all since…")
* **tracking:** switches shorter than a configurable minimum (default 1 min) go to the next or previous activity
* **sessions:** edit the sessions of any day from the activity popup or the Summary
* **summary:** Day, Week, Month or Custom period with a calendar picker, figure tiles, timeline or per-day rows,
  share per activity or per category, live while an activity runs
* **profiles:** separate workspaces with their own activities, days, summary, settings and backup file
* **groups:** sort activities into groups and switch groups on or off for the main screen
* **categories:** dimensions such as Focus or Company; the Summary can group time by any of them
* **themes:** 7 built-in themes, fixed or following system light/dark; import VS Code, base16, Alacritty and iTerm
  themes; 16 color slots per theme so activities recolor with the theme
* **main screen:** Tiles, Rows or Circles layout, size by today's usage, unused activities in a strip, optional
  timeline, group totals and footer; phone layout with a More menu
* **data:** stored locally in IndexedDB; export/import JSON per profile, optional auto-export on day close
* **device:** keeps the screen on (setting), full screen and kiosk modes via `scripts/start.sh`, single-file HTML build
* **site:** landing, privacy and terms pages; app under `app/` (installable), sandboxed demo at `app/?demo`;
  similar-apps page; SEO metadata and sitemap
* **site:** anonymous usage stats (Umami) with opt-out, feedback form
