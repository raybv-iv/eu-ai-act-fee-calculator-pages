# EU AI Act & European Accessibility Act Compliance Calculator v2.0.0

Production v2.0 upgrade for `https://raybv-iv.github.io/eu-ai-act-fee-calculator-pages/` built by **RBVIV Systems**.

## Architecture & Features

1. **Tab 1 — EU AI Act (Regulation (EU) 2024/1689) Annex III & Article 50 Audit**
   - Exact **Article 99(6)** SME/Startup (`min(fixed_eur, pct * turnover)`) vs. Enterprise (`max(fixed_eur, pct * turnover)`) administrative fine modeling across €35M/7% (Art. 5 Prohibited), €15M/3% (Annex III High-Risk, Chapter V GPAI, Art. 50 Transparency), and €7.5M/1% (Art. 99(5) Notified Body filings).
   - Dual conformity timeline comparison: **Aug 2, 2026** statutory baseline vs. **Dec 2, 2026** and **Dec 2, 2027** Digital Omnibus conformity milestones.
2. **Tab 2 — European Accessibility Act (Directive (EU) 2019/882) Remediation Cost Comparator**
   - Compares Manual Accessibility Agency Retainers (`$3,560–$10,000+` + manual dev remediation + annual re-audit) vs. non-compliant JS overlays vs. Automated DOM AST / GitHub PR Fixers (`wcag-eaa-storefront-auditor` pattern), including Article 4(5) microenterprise exemption screening (`<10` staff AND `<=€2M` turnover).
3. **Tab 3 — 1-Click Board-Ready Audit Memo Export & Grounded Regulatory Endpoints**
   - Instant client-side `.md` and `.csv` compliance schedule generation plus live integration links to:
     - `https://x402-edgar-fda-mcp.rbviv-x402.workers.dev`
     - `https://apify.com/rbviv-systems/sec-edgar-openfda-mcp`
     - `https://huggingface.co/datasets/RBVIV/sec-fda-grounded-eval-benchmark`

## Zero-Cost Deployment (`$0.00/month`)

- **Cloudflare Pages:** `npx wrangler pages deploy public` (configured via `wrangler.jsonc` pointing to `./public`).
- **GitHub Pages:** Push to `main` triggers `.github/workflows/pages.yml` after passing `npm test`.

## Studio Identity

- **Author:** `RBVIV Systems`
- **Git Author:** `RBVIV Systems <290066404+raybv-iv@users.noreply.github.com>`
- **Operational Contact:** `https://github.com/raybv-iv`
- **GitHub:** `https://github.com/raybv-iv`
