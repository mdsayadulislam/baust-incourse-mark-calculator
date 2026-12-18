# BAUST In-course Mark Calculation

**Live App:** https://calc.sayadulislam.me

A clean, mobile-responsive, offline-ready web calculator for computing **BAUST in-course marks out of 120** and estimating required **Final Exam marks out of 180** (300 total) under the BAUST / UGC grading scale.

Built with zero-dependency HTML, CSS, and JavaScript — no build step required.

## Features

- **Class Test (CT) Conversion (Out of 45)**
  - Individual **Obtained**, **Out of** (`10`, `15`, `20`, or `Custom`), and **Absent** toggle for each CT (`CT-1`, `CT-2`, `CT-3`).
  - Step 1: Normalizes each CT to 15 (`isAbsent ? 0 : (obtained / fullMark) × 15`) and displays `→ X.XX / 15` beside it.
  - Step 2: Picks the highest 2 normalized scores, drops the lowest 1 (present beats absent on ties, then earlier CT), and computes `(best1 + best2) × 1.5`.
  - Highlights counted CTs in emerald (**Counted**), dropped CTs in rose (**Dropped**), and absent CTs with an amber **Absent** pill badge.
- **Other In-course Marks (Out of 75)**
  - Individual color-coded cards for **Assignment** (`/ 15`), **Class Performance** (`/ 15`), and **Mid Term** (`/ 45`).
  - Supports decimals and treats empty fields as `0`.
- **Live Result Summary (Out of 120)**
  - Real-time hero summary card with total score, percentage badge, 4-pill mini breakdown (`CT`, `Assignment`, `Performance`, `Mid`), **Copy Summary**, and **Reset**.
  - Dynamic progress bar shifts color by percentage band: `>= 80%` (Emerald-Teal), `60–79%` (Sky-Indigo), `40–59%` (Amber-Orange), `< 40%` (Rose-Red).
- **Optional Final Exam Mark Estimator (Out of 300 Total)**
  - Collapsible section with color-coded BAUST/UGC letter grade badges (`A+` through `F`).
  - Displays a visual formula breakdown (`Grade Range − In-course = Est. Final`) and handles unreachable grades, exact full-marks targets, already-secured minimums, and `F` (`<120`) cleanly.
- **Validation, Theme & PWA Support**
  - Prevents negative values and caps marks above each field's maximum with inline notices.
  - Light/Dark mode toggle with `prefers-color-scheme` detection and `localStorage` persistence.
  - Editable grading scale configuration in `grading-scale.js`.
  - Includes `manifest.json`, icons, and a service worker (`sw.js`) for mobile "Add to Home Screen" and offline use.

## Project Structure

```text
├── index.html          # Semantic markup & theme bootstrap
├── styles.css          # Light/Dark color-coded UI styles
├── grading-scale.js    # Editable BAUST/UGC grading scale & mark weights
├── calculator.js       # Pure calculation, validation & estimator logic
├── app.js              # DOM state, live updates & PWA registration
├── manifest.json       # Web app manifest
├── sw.js               # Service worker (network-first for core assets)
├── icons/              # SVG, 192px, 512px, and Apple touch icons
└── tests/
    └── calculator.test.js
```

## Customization

Edit `grading-scale.js` to adjust grade boundaries, GPA values, or maximum marks — no rebuild is needed.

## Running Locally & Tests

- Open `index.html` directly in a browser, or serve the folder over HTTP/HTTPS to test the service worker and PWA install prompt.
- Run unit tests with Node.js:

```bash
node --test tests/calculator.test.js
```

## Deployment (Vercel)

Live production URL: **https://calc.sayadulislam.me**

This project is a static site deployed via GitHub integration on Vercel with zero configuration:

1. Import `mdsayadulislam/baust-incourse-mark-calculator` in Vercel.
2. Leave **Framework Preset** as `Other`, **Build Command** empty, and **Output Directory** as `./` (root).
3. Push to `main` to trigger automatic HTTPS deployments to `https://calc.sayadulislam.me`.
