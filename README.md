# BIM QA Dashboard — 0.1.0

A local, zero-dependency browser workspace for reviewing JSON reports from [SiteSurveyCheck](https://github.com/aliserkurbonov377-hue/site-survey-check) and [BIM Schedule Diff](https://github.com/aliserkurbonov377-hue/bim-schedule-diff).

## Use

1. Download the complete folder and open `index.html` in a modern browser. There is no server, package install, account, or API key needed. No uploaded data leaves this page.
2. Choose **Load synthetic demo** to explore two sample reports, or import JSON reports from the supported command-line tools (schema version 1).
3. Filter by severity or search by element ID, field, or issue. Review the per-report metrics, then export the filtered findings to CSV or print/save as PDF.
4. Clear to remove loaded reports from page memory. Reloading also clears them. Files and CSV exports may contain confidential project information; review the exported data before sharing it.

Sample reports were generated from the public tools' synthetic fixtures. To generate a report with your own data, refer to each tool's README. The Dashboard displays results rather than running the underlying validation; it cannot certify survey accuracy, BIM geometry, or model correctness. Added/removed schedule rows contain keys, not full rows. One changed key may have several field-level findings. Invalid or unsupported reports are rejected or shown as error-only; the input file is never edited. The demo is not a real building.

Limits: maximum 20 files, 20 MB per file, up to 20,000 entries per list and 1,000 visible findings at a time; CSV exports all matching findings. Text values are rendered as text; formula-like CSV cells are prefixed with an apostrophe to reduce spreadsheet formula execution risk. No CDN, analytics or data API is used. The page declares a restrictive content security policy.

## Development

`node --test tests/core.test.js` (Node.js 20+). Optional Chromium browser smoke test: install Python Playwright and its Chromium (`python -m playwright install chromium`), then run `python tests/browser_smoke.py`. To use a different installed Chromium, set `BIM_QA_CHROMIUM_PATH` to its executable. Tests include real fixture files, malformed and invalid data, matching and filtering, CSV escaping and spreadsheet formulas. The included browser smoke script covers local opening, import, demo, search, filtering, download and mobile-width layout. The current environment could not download a browser binary; this browser smoke script has not yet run successfully.

## License

Released under the MIT License (see LICENSE). This is a new project; no external adoption or established ecosystem dependency is claimed.
