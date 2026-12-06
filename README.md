# Mortexa

A lightweight, responsive US mortgage calculator built with plain HTML, CSS and JavaScript.

## Features
- Principal and interest estimate for fixed-rate loans
- Down payment in dollars or percentage
- 10, 15, 20 and 30-year loan terms
- Property tax, homeowners insurance, PMI and HOA inputs
- Monthly cost breakdown and yearly amortization schedule
- Print-friendly estimate (browser print dialog can save as PDF)
- Responsive layout, metadata and basic structured data
- No backend, account, API key or paid dependency

## Local preview
Open `index.html` directly in a browser, or run a local static server from this directory.

## Cloudflare Pages deployment
This repository is designed to deploy independently as a static site from its root directory:
- Framework preset: **None**
- Build command: leave blank
- Build output directory: `.`
- Production branch: `main`

## Before public launch
1. Connect the final custom domain and add the matching canonical URL, Open Graph URL and sitemap.
2. Replace the contact-page placeholder with a verified support contact.
3. Review and complete the starter Privacy Policy and Terms for the actual hosting, analytics, advertising and applicable legal requirements.
4. Test calculations, mobile layout, accessibility and print output.

## Calculation notes
The calculator assumes a fixed interest rate and equal monthly payments. Property taxes and homeowners insurance are entered as annual estimates and divided by 12. PMI and HOA are entered monthly. It does not estimate closing costs, utilities, maintenance, escrow changes, adjustable-rate changes or lender-specific fees. The displayed total of payments covers principal and interest only; monthly housing add-ons are shown separately.

## Disclaimer
Mortexa is an educational calculator, not a lender, mortgage broker, financial adviser or source of loan approval. Estimates are not offers or guarantees. Users should verify rates, taxes, insurance, fees and loan terms with qualified providers.
