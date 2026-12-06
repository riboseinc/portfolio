# Changelog

## 1.0.1 (2026-12-06)

- Added suites: rhoella (language), kaleidl (modelling), ceradoc (standards),
  conormis (sdo-governance), logifos + chemomer (scientific-notation),
  etassia (graphics-layout) — 46 suites.
- Curation: leptris, engyon, asciichem marked `curated: true`.
- Canonical sites: asciichem → www.asciichem.org, engyon → www.engyon.org,
  serialbench → www.serialbench.org.

## 1.0.0 (2026-10-24)


- Initial release of the registry as a consumable package (`@riboseinc/portfolio`):
  `platforms.yaml`, `domains.yaml`, `suites.yaml` compiled to a typed `index.js`.
- Curation recorded 2026-10-23: konneal, serialbench, retrace, ammitto confirmed
  (`curated: true`); arrolio marked not yet finished; cryptode retired
  (`deprecated: true`).
- `scripts/validate.mjs`: schema validation, cross-reference integrity
  (platform↔suite↔domain refs), and uncurated/deprecated reporting.
- Nightly GitHub-org and site liveness checks.
