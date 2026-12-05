<div align="center">
  <img src="assets/logo.jpg" alt="Dadon Mukti logo" width="180" />

  <h1>Dadon Mukti</h1>

  <p><strong>Freedom from informal debt.</strong><br />Know the real cost of your loan. Find a fairer one.</p>

  <p>
    <a href="https://dadon-mukti.vercel.app"><strong>🌐 Live Demo</strong></a>
    &nbsp;·&nbsp;
    <a href="Dadon_Mukti_Pitch_Deck_Final.pdf">Pitch Deck</a>
    &nbsp;·&nbsp;
    <a href="LICENSE">License</a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Aethermind-2026-7c3aed" alt="Aethermind 2026" />
    <img src="https://img.shields.io/badge/Challenge-Fintech%20%26%20Financial%20Inclusion-0f766e" alt="Fintech and Financial Inclusion" />
    <img src="https://img.shields.io/badge/Interface-English%20%2B%20Bangla-2563eb" alt="English and Bangla interface" />
    <img src="https://img.shields.io/badge/Prototype-Frontend%20Demo-f59e0b" alt="Frontend demo" />
    <img src="https://img.shields.io/badge/License-MIT-16a34a" alt="MIT License" />
  </p>

  <p><strong>Team QUO_RUM</strong><br />Arifin Rupom · Biprojit Saha · Protiva Datta</p>
</div>

---

## The idea

Informal loans—known locally as **mohajon** or **dadon** loans—can be difficult to evaluate. Daily payments and other conditions may hide what a borrower will repay in total. Dadon Mukti is a free, Bangla-first concept that makes those costs easier to understand and helps borrowers explore more transparent options.

The goal is simple: **help borrowers understand their current loan before deciding what to do next.**

## Try the demo

**[Open Dadon Mukti](https://dadon-mukti.vercel.app)**

| Demo role | Username | Password |
| --- | --- | --- |
| Borrower | `borrower` | `demo123` |
| MFI officer | `mfi` | `demo123` |

You can also use the demo sign-in buttons. The role switcher lets you explore both sides of the sample borrower-to-MFI journey.

## Run it locally

There is no build step and no dependency install—the prototype is plain HTML, CSS and JavaScript.

```bash
git clone https://github.com/arifinrupom22/dadon-mukti.git
cd dadon-mukti
python -m http.server 8080
# then open http://localhost:8080
```

Opening `index.html` directly also works. A local server is recommended so the `#/` routes and the vendored GSAP files behave the same way as on the deployed site.

## Hackathon requirements (Aethermind 2026, Round 1)

| Requirement | Status |
| --- | --- |
| Public code repository | This repository is public: <https://github.com/arifinrupom22/dadon-mukti> |
| Open-source license (MIT / Apache 2.0) | **MIT** — see [`LICENSE`](./LICENSE) |
| README with AI tools/APIs disclosed | This README, section **[AI tools and APIs used](#ai-tools-and-apis-used)** |
| Publicly deployed frontend mockup | <https://dadon-mukti.vercel.app> |
| Public or unlisted video pitch (≤ 3 minutes) | [Watch the pitch video on YouTube](https://youtu.be/L_Z79nGhXGU) — AI-generated, labelled as AI-generated; tool list in the disclosure below |
| Pitch deck | [`Dadon_Mukti_Pitch_Deck_Final.pdf`](./Dadon_Mukti_Pitch_Deck_Final.pdf) |

## How it works

1. **Enter loan details** — add the amount borrowed, total repayment, and loan duration.
2. **See the cost clearly** — review the total repayment, extra cost, and illustrative annualized rates.
3. **Understand repayment pressure** — see a sample assessment based on installment size and income.
4. **Explore alternatives** — compare illustrative MFI options and estimated savings.
5. **Keep a shared record** — follow installments in Rin Khata and view sample PDF receipts.
6. **Explore the MFI view** — review borrower records, referrals, installments, payments, alerts, and reports.

The home page introduces the problem through a scroll-driven story, from scattered loan details to a clearer repayment ledger. English and বাংলা are both available.

## Why it matters

The pitch focuses on street vendors, small shopkeepers, and rickshaw pullers who may rely on informal credit, alongside MFIs and NGOs that can offer formal alternatives. It describes a borrower-first service: free for borrowers, with referrals made only when a borrower chooses to share their details.

The proposed business model serves MFI and NGO branch managers through branch subscriptions and a possible referral fee for a successfully disbursed refinanced loan. The example amounts in the pitch are assumptions for discussion, not established pricing or revenue.

### Sustainable Development Goals

- **SDG 8, Target 8.10** — improve access to financial services.
- **SDG 1, Target 1.4** — support equal rights to economic resources and access to financial services, including microfinance.

The pitch proposes tracking outcomes such as borrowers moved to formal loans, estimated interest saved, referral-to-disbursement rate, and active Rin Khata branches.

## Current prototype and proposed system

The deployed demo is a **static frontend prototype** built with HTML, CSS, and vanilla JavaScript. It demonstrates the user flow with sample data; it does not connect to a backend or provide real credit decisions. The repayment and risk displays are illustrative demo logic, not an operating AI model.

The pitch deck describes a future system architecture: a React client, FastAPI backend, PostgreSQL data store, deterministic loan-cost calculations, a scikit-learn risk model, MFI matching, and a digital ledger. These are proposed product components and are not part of this current frontend demo.

| Area | In this demo |
| --- | --- |
| Interface | Static HTML, CSS, and vanilla JavaScript |
| Story animation | GSAP and ScrollTrigger, included locally |
| Sample data | Browser `localStorage` under `dadonMukti.v1` |
| Deployment | Vercel |
| Backend, database, and product AI | Not connected in this frontend prototype |

## AI tools and APIs used

Every AI tool used to produce this submission is listed here, as required by the Aethermind 2026 Round 1 guidelines.

### Runtime: no AI APIs

The deployed prototype **does not call any AI or machine-learning API**, and it needs no API key. The risk indicator, the repayment pressure meter, the loan-cost maths, and the alternative MFI comparison are deterministic demo logic written in `script.js`; the numbers are labelled illustrative throughout the interface.

The `scikit-learn` risk model and the MFI matching described in the pitch are **proposed** parts of the future product, not features of this repository.

### Development

| Production step | Tool |
| --- | --- |
| Code and interface implementation | **Freebuff** AI coding agent — used for the bulk of the HTML/CSS/JS work (pages, story animation, dashboards, charts) |
| Additional code help and review | Claude, used for a smaller part of the implementation and for second opinions |
| Copy, English/Bangla strings, and documentation drafting | Claude |
| Review, testing, and all design decisions | Team QUO_RUM |

All AI-assisted code was read, run, and accepted by the team; the published demo is the version the team tested. No demo data, borrower record, or financial figure was generated by an AI model — the sample data is hand-written placeholder data in `script.js`.

### Pitch video

| Production step | Tool |
| --- | --- |
| Video generation | Claude |
| Script writing | Claude |
| Voice generation | Google AI Studio |
| Final video editing and merging | CapCut |

The video carries a clear AI-generated label or watermark, as required by the Aethermind rulebook.

### Brand and visual assets

The logo artwork in `assets/` was supplied by the team; the transparent navigation mark (`assets/logo-mark.png`) was derived from it. Icons are inline SVG drawn in the project. No AI image generator was used for the interface.

## Third-party tools and libraries

| Tool | Used for | License / terms |
| --- | --- | --- |
| [GSAP](https://gsap.com/) + [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) 3.13 | The homepage scroll story, vendored in `assets/vendor/` | GreenSock "Standard No Charge" license (not MIT) |
| [Google Fonts](https://fonts.google.com/) (Inter, Plus Jakarta Sans, Hind Siliguri, Caveat, IBM Plex Mono) | Web fonts, loaded from the Google Fonts CDN | SIL Open Font License |
| [Vercel](https://vercel.com/) | Hosting the public demo | Vercel terms of service |
| [GitHub](https://github.com/) | Source hosting | GitHub terms of service |

The MIT license in this repository covers the Dadon Mukti code and documentation written by the team. The vendored GSAP files and the fonts keep their own licenses.

## Project structure

| File or folder | What it contains |
| --- | --- |
| [`index.html`](./index.html) | Landing page, story, sign-in and registration, borrower portal, and MFI portal |
| [`style.css`](./style.css) | Main visual system, responsive layouts, and charts |
| [`story.css`](./story.css) · [`story.js`](./story.js) | Scroll story, chapter animation, and reduced-motion fallback |
| [`motion.css`](./motion.css) · [`motion.js`](./motion.js) | Interface motion effects |
| [`script.js`](./script.js) | Language strings, navigation, demo state, calculations, rendering, and PDF receipts |
| [`assets/`](./assets) | Dadon Mukti logo, brand artwork, and local animation dependencies |
| [`Dadon_Mukti_Pitch_Deck_Final.pdf`](./Dadon_Mukti_Pitch_Deck_Final.pdf) | Aethermind pitch deck |
| [`LICENSE`](./LICENSE) | MIT license |

## Demo data and privacy

- Sign-in is a local demo role check, not real authentication.
- Demo records stay in this browser's `localStorage`; the prototype does not submit them to a server.
- Registration creates a demo borrower profile in this browser and replaces the seeded sample borrower.
- Choose **Reset demo data** in Settings to restore the sample records, or clear the site's browser data to remove them.
- No real money moves through the demo. Never enter real financial or personal information.

## Notes

All loan amounts, rates, partner names, savings estimates, and records shown in the demo are illustrative placeholders. This prototype is for demonstration only; it is not a loan offer, financial advice, or a regulated comparison of financial products. Real MFI terms can include fees, savings requirements, and eligibility checks that are not modeled here.

The Aethermind 2026 Round 1 guidelines call for a public pitch deck, a public or unlisted video pitch of up to three minutes, a public code repository, and a publicly deployed frontend mockup. They also ask teams to disclose AI and third-party tool use in the repository README. This README lists the AI tools used to build the prototype and the pitch video; the product AI described in the pitch remains a proposal, not a feature of this prototype. See the [official Aethermind rulebook](https://media.aethermind.bracucc.org/Aethermind%202026%20Official%20Rulebook.pdf) for the full requirements.

## License

This project is released under the **MIT License** — see [`LICENSE`](./LICENSE).

```
MIT License · Copyright (c) 2026 Team QUO_RUM
Arifin Rupom · Biprojit Saha · Protiva Datta
```

You may use, modify, and redistribute the code, including for commercial purposes, as long as the copyright notice and permission notice are kept. The vendored GSAP files and the web fonts are third-party works and remain under their own licenses (see above).
