# Dadon Mukti

> **Know your debt. Find a fairer way.**

Dadon Mukti is a bilingual (English and বাংলা), Bangla-first financial-inclusion prototype. It helps people make sense of informal borrowing through a guided story, a repayment calculator, risk insights, and a borrower-to-MFI demo journey.

This project was created for the **Aethermind 2026 Innovation Challenge**. It is a frontend demonstration built with static HTML, CSS, and vanilla JavaScript. There is no backend, build process, or real financial service behind it.

## See it in action

Try the live demo: **[dadon-mukti.vercel.app](https://dadon-mukti.vercel.app)**.

## Demo accounts

Use either set of credentials on the login screen, or choose a demo login button.

| Demo role | Username | Password |
| --- | --- | --- |
| Borrower | `borrower` | `demo123` |
| MFI officer | `mfi` | `demo123` |

The role switcher lets you explore both sides of the sample borrower-to-MFI workflow in the same browser.

## Explore the experience

- **A scroll-driven story** introduces the pressure of informal debt and moves toward a clearer repayment picture. Its chapters cover the borrowing cost, cash flow, repayment paths, and a sample ledger.
- **A borrower portal** brings together a financial overview, loan calculator, risk analysis, repayment plan, partner comparisons, referrals, and the Rin Khata passbook with downloadable sample receipts.
- **An MFI officer portal** includes a portfolio dashboard, borrower directory, referral leads, loan accounts, installment tracking, payment records, risk alerts, and reports.
- **English and বাংলা** are available through the language control.
- **Motion follows accessibility preferences.** Reduced-motion settings and small screens use a simpler story presentation; motion effects respect `prefers-reduced-motion`.

## How the demo handles data

- All data stays in this browser's `localStorage`, under the key `dadonMukti.v1`.
- Demo sign-in is a local role check, not authentication. There is no server, password storage, user session, or network submission.
- Registration creates a demo borrower profile in this browser and replaces the sample borrower profile.
- Use **Reset demo data** in Settings to restore the seeded sample records. Clearing this site's browser data also removes them.
- No real money moves through this prototype.

## Project map

| File or folder | Purpose |
| --- | --- |
| [`index.html`](./index.html) | Landing experience, story, sign-in and registration, borrower portal, and MFI portal |
| [`style.css`](./style.css) | Main visual system, layouts, responsive styles, and charts |
| [`story.css`](./story.css) / [`story.js`](./story.js) | Scroll story presentation, chapter animation, and reduced-motion fallback |
| [`motion.css`](./motion.css) / [`motion.js`](./motion.js) | Interface motion effects |
| [`script.js`](./script.js) | Language strings, navigation, local demo state, calculations, rendering, and PDF receipts |
| [`assets/`](./assets) | Brand artwork and locally included animation dependencies |

## The story, chapter by chapter

The home page uses one pinned cinematic stage. As the visitor scrolls, the desk, papers, and information boards transform through seven chapters:

1. **Prologue** — introduce the shop owner and the situation.
2. **Chaos** — show the scattered details of an informal loan.
3. **Cost** — make the sample borrowing amount, repayment, cost, and duration visible.
4. **Pressure** — place income, essential spending, and installments in context.
5. **Path** — compare illustrative repayment paths.
6. **Ledger** — turn the figures into a repayment record.
7. **Clarity** — bring the story to an organised view and a next step.

GSAP and ScrollTrigger drive the pinned, scroll-scrubbed presentation. The story cleans up its ScrollTriggers when it unmounts. If reduced motion is enabled or GSAP cannot load, the same chapters remain available as a readable, unpinned sequence.

## Important note

This is a prototype for demonstration and education, **not** a loan offer, financial advice, or a regulated comparison of financial products. Names, rates, savings, and amounts are illustrative sample data. The comparisons do not model every real-world fee, savings requirement, eligibility rule, or loan term. Always verify actual terms directly with a regulated provider.
