# Mortexa

Mortexa is a browser-based US home-finance toolkit built with plain HTML, CSS and JavaScript.

## Included tools
- Fixed-rate mortgage payment calculator with principal, interest, property tax, homeowners insurance, PMI and HOA estimates
- Down payment as a percentage or dollar amount
- 10, 15, 20 and 30-year terms; zero-interest handling; yearly amortization schedule
- Home affordability calculator using income, monthly debts, down payment, rate, term and estimated housing costs
- Mortgage refinance break-even calculator
- Extra mortgage payment and early payoff calculator with monthly, annual and one-time extra principal scenarios
- Print-friendly mortgage estimate
- Four educational mortgage guides
- Responsive, static-site architecture with no account or backend requirement

## Local preview
Open `index.html` in a browser or serve the repository root with any static HTTP server.

## Deployment
The project is a static site. For Cloudflare Workers Static Assets or Cloudflare Pages, configure the root directory as the asset directory. There is no build step or package installation required. Keep the deployment configured as the existing Mortexa Workers project; do not switch providers as part of routine content updates.

## Calculation assumptions and limits
The payment calculator assumes a fixed-rate, fully amortizing loan with equal monthly payments. Annual property tax and homeowners insurance inputs are divided by 12. PMI and HOA are monthly inputs. The schedule iterates monthly interest and principal, including a final payoff adjustment for floating-point residue. Estimates exclude closing costs, utilities, maintenance, escrow changes, adjustable-rate changes, lender fees and tax deductions.
The affordability calculator uses a configurable front-end housing-cost ratio and a separate debt-to-income ceiling as planning assumptions, not underwriting rules or loan approval criteria. The refinance tool estimates simple monthly savings and break-even months; it does not model tax effects, points, prepayment penalties, escrow refunds, loan term resets or future rate changes.

## SEO and launch notes
- The current canonical host is the deployed Mortexa Workers URL. If a custom domain is attached later, update canonical URLs, Open Graph URLs, sitemap.xml and robots.txt together before submitting the new sitemap.
- Submit `/sitemap.xml` in Google Search Console and inspect key URLs after deployment.
- Add a verified owner contact and update Privacy/Terms to match the actual analytics, advertising, hosting and data practices before monetization.
- Test all calculators on mobile and compare outputs against an independent amortization calculator before relying on them.

## Disclaimer
Mortexa is an educational planning tool, not a lender, mortgage broker, mortgage originator, financial adviser, attorney or tax professional. Outputs are estimates, not offers, approvals, guarantees or individualized financial advice. Users should confirm current rates, loan terms, property taxes, insurance, fees and eligibility with qualified providers.
