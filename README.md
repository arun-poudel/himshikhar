<div align="center">
  <img src="public/logo.png" alt="Himshikhar Logo" width="84" height="84" />
  <h1>Himshikhar</h1>
  <p>
    <strong>Open-Source Construction BOQ, Nepali Agreements &amp; Real Estate Toolkit</strong>
  </p>
  <p>
    An offline-first, bilingual (English / नेपाली) web app built for Nepali civil engineers, contractors, real estate professionals, and homeowners.
  </p>
  <p>
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-9fe870.svg" alt="MIT License" /></a>
    <a href="https://github.com/arun-poudel/himshikhar/pulls"><img src="https://img.shields.io/badge/PRs-Welcome-brightgreen.svg" alt="PRs Welcome" /></a>
    <a href="https://github.com/arun-poudel/himshikhar/issues"><img src="https://img.shields.io/badge/Issues-Open-blue.svg" alt="GitHub Issues" /></a>
    <img src="https://img.shields.io/badge/PWA-Offline%20First-222222.svg" alt="Offline-First PWA" />
  </p>
</div>

## Why Himshikhar?

Construction and property work in Nepal relies on regional units (*Bigha–Kattha–Dhur* in the Terai, *Ropani–Aana–Paisa–Daam* in the Hills), local market material rates, and formal Nepali A4 paperwork. Most global tools ignore these workflows, while spreadsheets break easily on mobile or offline sites.

**Himshikhar** is a free, MIT-licensed suite of zero-login, offline-capable tools designed to save time on site, in the office, and with clients—and structured so anyone can fork, customize, request updates, and build new tools together.

## Key Features & Screenshots

### 1. Construction Cost & BOQ Calculator
Estimate residential house construction costs with 8 built-in official presets (Terai Dhur & Hilly Aana) or custom land and floor inputs (with Figma-style math & Nepali unit shortcuts like `30/40 haat`, `30*50 ft`). Customize per-item **Basic / Medium / Premium** material tiers, inspect the live cost breakdown chart, copy the BOQ, print clean A4 sheets, and save estimates offline.

![Construction BOQ Calculator](public/ui/boq-calculator.png)

### 2. Nepali Building Construction Agreements (भवन निर्माण सम्झौता)
Generate ready-to-print 3-page A4 Nepali construction agreements with a live document preview, editable standard clauses, built-in **Romanized-to-Devanagari Nepali typing**, local auto-save, and one-click Print / Save PDF with unique filenames.

![Nepali Building Construction Agreement Generator](public/ui/nepali-agreement-generator.png)

### 3. Nepali Land Converter & Utility Tools
Built-in everyday utilities for field engineers, brokers, and buyers:
- **Land Unit Converter**: Instant two-way conversion between Terai (*Bigha / Kattha / Dhur*), Hilly (*Ropani / Aana / Paisa / Daam*), *Sq. Feet*, and *Sq. Meter* with inline math & unit shortcuts.
- **EMI Calculator**: Quick home and construction loan repayment planning with yearly amortization schedule.
- **Nepali A4 Docs Editor**: Draft and print clean Nepali A4 office documents with bundled Devanagari fonts and transliteration support.

![Nepali Land Unit Converter](public/ui/land-unit-converter.png)

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Tailwind CSS v4, Base UI, Lucide Icons |
| **Offline & Storage** | Progressive Web App (`vite-plugin-pwa`) + IndexedDB (`Dexie.js`) + 1-click JSON Backup/Restore |
| **Build & Tooling** | Vite+ (`vp`), `pnpm`, Vitest |
| **Deployment** | Cloudflare Workers (`@cloudflare/vite-plugin`, `cf` CLI) |
| **Typography & i18n** | Bilingual UI (EN / नेपाली), self-hosted fonts (`Inter`, `Manrope`, `Mukta`, `Noto Sans/Serif Devanagari`), Romanized Nepali transliteration |

## Getting Started (Local Development)

### Prerequisites
- **Node.js** `>= 22.23.0` (or `24.22+` / `26.12+`)
- **pnpm** (`npm install -g pnpm`)

### 1. Fork & Clone
```bash
git clone https://github.com/YOUR-USERNAME/himshikhar.git
cd himshikhar
```

### 2. Install Dependencies
```bash
pnpm install
```

### 3. Start the Dev Server
```bash
pnpm dev
```

### Available Commands

| Command | Purpose |
| :--- | :--- |
| `pnpm dev` | Start local development server (`cf dev`) |
| `pnpm build` | Build production bundle (`cf build`) |
| `pnpm check` | Run linter & project checks (`vp check`) |
| `pnpm format` | Auto-format code (`vp fmt`) |
| `pnpm typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `pnpm test` | Run unit tests (`vp test`) |
| `pnpm deploy` | Deploy to Cloudflare (`cf deploy`) |

## Project Structure

```text
himshikhar/
├── public/
│   ├── logo.png                          # Brand logo & PWA icon
│   └── ui/                               # App screenshots for documentation
│       ├── boq-calculator.png
│       ├── nepali-agreement-generator.png
│       └── land-unit-converter.png
├── src/
│   ├── data/
│   │   └── construction_presets.json     # Material rates & house BOQ presets
│   ├── db/
│   │   └── index.ts                      # Dexie IndexedDB schema & JSON backup/restore
│   ├── features/
│   │   ├── calculator/                   # Construction BOQ & cost estimator
│   │   ├── agreements/                   # Printable 3-page Nepali construction agreements
│   │   └── tools/                        # Land Converter, EMI Calculator, Nepali A4 Docs
│   └── lib/
│       ├── nepali-transliterate.ts       # Online + offline Romanized-to-Devanagari engine
│       ├── smart-input.ts                # Figma-style math & Nepali unit parser
│       ├── print.ts                      # Clean A4 printing & unique PDF filename utilities
│       └── download.ts                   # Cross-device file export helpers
└── worker/                               # Cloudflare Worker entry point
```

## Contribution Guide

Himshikhar is built with and for the community. Whether you write TypeScript or work on construction sites, real estate offices, or legal desks, your input directly improves the toolkit for everyone.

### A. For Working Professionals (No Coding Required)
You do not need to write code to contribute! Open a [GitHub Issue](https://github.com/arun-poudel/himshikhar/issues) to:
- **Request a New Tool**: Describe the daily calculation, checklist, or Nepali document you wish existed (e.g., brick/plaster estimator, bar-bending calculator, house rent agreement, Malpot tax calculator).
- **Update Market Material Rates**: Share current regional rates for cement, rod, sand, bricks, aggregates, or labor in your city (Butwal, Kathmandu, Pokhara, Chitwan, Biratnagar, Jhapa, etc.).
- **Improve Agreement Clauses**: Suggest clearer Nepali legal wording or missing protective clauses for contractors and homeowners.
- **Report Bugs or Formula Issues**: Share the input values, expected result, and a screenshot if possible.

### B. For Developers (Fork, Build & Pull Request)
1. Fork the repository on GitHub and clone your fork locally.
2. Create a descriptive branch from `main`:
   ```bash
   git checkout -b feat/brick-plaster-calculator
   # or: fix/land-converter-rounding
   # or: data/kathmandu-2026-boq-rates
   ```
3. Keep changes focused and modular:
   - **Adding a new tool?** Create a self-contained component inside `src/features/tools/` and register it in `src/features/tools/ToolsView.tsx`.
   - **Updating BOQ presets or rates?** Edit `src/data/construction_presets.json` and note your regional market source in the PR description.
   - **Adding a new agreement template?** Add defaults cleanly under `src/features/agreements/` and verify the A4 print/PDF layout.
   - Ensure new tools work offline, look clean on mobile and desktop, and support English / नेपाली where helpful.
4. Run quality checks before opening a PR:
   ```bash
   pnpm format
   pnpm check
   pnpm typecheck
   pnpm test
   ```
5. Open a Pull Request targeting `main` with:
   - A clear summary of what changed and why.
   - Screenshots (desktop & mobile) for any UI or A4 print-layout changes.
   - The linked issue number (e.g., `Closes #12`) if applicable.

### Commit Message Conventions
- `feat:` New tool, calculator, or template (e.g., `feat: add concrete mix ratio calculator`)
- `fix:` Bug fix or formula correction (e.g., `fix: correct dhur to sq ft rounding`)
- `data:` Material rate or preset updates (e.g., `data: update pokhara steel and cement rates`)
- `docs:` README, guides, or documentation updates
- `refactor:` Code cleanup without changing user behavior

## Community Roadmap (Future Tools)

Want to build a high-impact feature? Here are tools planned for upcoming community releases:
- [ ] **Material Quantity Estimators**: Concrete (M15/M20/M25), Brickwork, Plaster, Paint, and Tile calculators
- [ ] **Regional Rate Packs**: Switchable BOQ presets for Kathmandu Valley, Butwal/Rupandehi, Pokhara, Chitwan, and Eastern Nepal
- [ ] **More Nepali Templates**: House Rent Agreement (घरबहाल सम्झौता), Land Sale Baina (बैना कागज), and Contractor Payment Receipt
- [ ] **Malpot & Registration Estimator**: Stamp duty, capital gains tax, and municipal fee reference calculator
- [ ] **BS ↔ AD Date Converter** & Nepali Fiscal Year utilities
- [ ] **Export & Sharing**: Shareable BOQ summary links and Excel/CSV export

Have another idea? [Open a feature request](https://github.com/arun-poudel/himshikhar/issues/new) to discuss it with maintainers and contributors.

## Growing the Community
- **Star the repository** so more Nepali developers, civil engineers, and contractors can discover it.
- **Share with your team**—site engineers, brokers, and construction companies can install Himshikhar as an offline PWA on mobile or desktop.
- **Fork for your company**—under the MIT License, you are free to customize Himshikhar with your own branding, private rate sheets, or internal templates, and contribute general improvements back upstream.

## License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details. You are free to use, modify, distribute, and build commercial or personal tools on top of Himshikhar with attribution.
