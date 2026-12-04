/* =========================================================================
   DADON MUKTI — frontend-only prototype
   Vanilla JavaScript · localStorage demo ledger · EN / বাংলা
   ========================================================================= */
'use strict';

/* ------------------------------ utilities ------------------------------ */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
const num = v => { const n = parseFloat(String(v).replace(/,/g, '')); return Number.isFinite(n) ? n : 0; };
const fmt = n => Math.round(Number(n) || 0).toLocaleString('en-US');
const money = n => fmt(n) + ' BDT';
const roundTo = (n, step) => Math.round(n / step) * step;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad2 = n => String(n).padStart(2, '0');
const todayISO = () => { const d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); };
const nowISO = () => new Date().toISOString();

function parseISO(iso) {
  if (!iso) return new Date();
  const p = String(iso).slice(0, 10).split('-').map(Number);
  return new Date(Date.UTC(p[0], (p[1] || 1) - 1, p[2] || 1));
}
function toISO(d) { return d.toISOString().slice(0, 10); }
function addDays(iso, n) { const d = parseISO(iso); d.setUTCDate(d.getUTCDate() + n); return toISO(d); }
function addMonths(iso, n) {
  const d = parseISO(iso);
  const day = d.getUTCDate();
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1));
  const dim = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate();
  t.setUTCDate(Math.min(day, dim));
  return toISO(t);
}
const MONTHS = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  bn: ['জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্ট', 'অক্টো', 'নভে', 'ডিসে']
};
function monthName(m) { return (MONTHS[state.lang] || MONTHS.en)[m]; }
function formatDate(iso) {
  if (!iso) return '—';
  const d = parseISO(iso);
  return pad2(d.getUTCDate()) + ' ' + monthName(d.getUTCMonth()) + ' ' + d.getUTCFullYear();
}
function formatDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return pad2(d.getDate()) + ' ' + monthName(d.getMonth()) + ' ' + d.getFullYear() + ', ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
}
function timeAgo(iso) {
  const diff = Math.max(0, Date.now() - new Date(iso).getTime());
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return t('time.now');
  if (mins < 60) return t('time.min', { n: mins });
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return t('time.hour', { n: hrs });
  return t('time.day', { n: Math.floor(hrs / 24) });
}
function freqMultiplier(freq) {
  return ({ daily: 30, weekly: 4.333, biweekly: 2.167, monthly: 1 })[freq] || 1;
}
function freqLabel(freq) { return t('freq.' + freq); }
function initials(name) {
  return String(name || '?').trim().split(/\s+/).slice(0, 2).map(w => w.charAt(0).toUpperCase()).join('');
}

/* -------------------------------- i18n -------------------------------- */
const I18N = {
  en: {
    'meta.title': 'Dadon Mukti — Know Your Debt. Find a Fairer Way.',
    'brand.tag': 'Know Your Debt', 'brand.tagline': 'Know Your Debt. Find a Fairer Way.',
    'nav.home': 'Home', 'nav.story': 'The Story', 'nav.how': 'How It Works', 'nav.calculator': 'Loan Calculator',
    'nav.partners': 'MFI Partners', 'nav.about': 'About', 'nav.login': 'Login / Register', 'nav.openPortal': 'Open dashboard',
    'hero.badge': 'Aethermind 2026 Innovation Challenge · Demo',
    'hero.title': 'Know Your Debt.<br /><span class="grad-text">Find a Fairer Way.</span>',
    'hero.sub': 'Understand your existing loan, discover better financial options, and manage repayments transparently.',
    'hero.cta1': 'Check My Loan', 'hero.cta2': 'Explore How It Works',
    'hero.stat1': 'Informal cost revealed', 'hero.stat2': 'Sample partners compared', 'hero.stat3': 'Bangla-first', 'hero.stat3v': 'দুই ভাষায়',
    'hero.chip1': 'illustrative flat rate / yr', 'hero.chip2': 'ledger updated live', 'hero.chip3t': 'Risk: High', 'hero.chip3': 'repayment pressure',
    'hero.preview': 'Debt Reality Check', 'hero.chart': 'Cost over time',
    /* cinematic homepage */
    'story.eyebrow': 'One informal loan · a cinematic walkthrough',
    'story.kicker': 'Aethermind 2026 · Microfinance & Financial Inclusion',
    'story.hero.line1': 'Debt Shouldn\'t',
    'story.hero.line2': 'Keep You in the <em>Dark.</em>',
    'story.hero.sub': 'Understand your debt. Discover your financial options. Take control.',
    'story.hero.cta': 'Explore Your Debt', 'story.hero.cta2': 'Open the live demo', 'story.scroll': 'Scroll to discover',
    'story.nav.prologue': 'Prologue', 'story.nav.chaos': 'The Chaos', 'story.nav.cost': 'The Real Cost',
    'story.nav.pressure': 'The Pressure', 'story.nav.path': 'A Different Path',
    'story.nav.rinkhata': 'Rin Khata', 'story.nav.clarity': 'Clarity',
    'story.badge.sample': 'Sample loan', 'story.badge.illustrative': 'Illustrative', 'story.badge.data': 'Sample data',
    'story.ch1.meta': 'Chapter 01 · The Chaos', 'story.ch1.h': 'Every Loan Has a Story.',
    'story.ch1.sub': 'But do you know what it really costs?',
    'story.ch1.p': 'Sixty daily slips. One notebook. A figure that changes every time it is spoken aloud. The papers are the only record — and nobody has added them up.',
    'story.ch1.s1': 'Collected daily', 'story.ch1.s2': 'Written record', 'story.ch1.s2v': 'None',
    'story.ch2.meta': 'Chapter 02 · The Real Cost', 'story.ch2.h': 'See Beyond the Amount You Borrow.',
    'story.ch2.p': 'When the papers line up, the extra cost stops hiding. A ৳10,000 loan becomes ৳12,000 — and the ৳2,000 in between is the part nobody wrote down.',
    'story.ch2.s1': 'Amount borrowed', 'story.ch2.s2': 'Total repayment', 'story.ch2.s3': 'Additional cost', 'story.ch2.s4': 'Duration',
    'story.ch2.note': 'All figures are illustrative sample data for one sample loan.',
    'story.ch3.meta': 'Chapter 03 · The Pressure', 'story.ch3.h': 'Can Your Income Carry the Weight?',
    'story.ch3.p': 'Income arrives once a month. Essentials take their share first. The installment takes most of what is left — and the family is left with ৳500.',
    'story.ch3.s1': 'Monthly income', 'story.ch3.s2': 'Essentials', 'story.ch3.s3': 'Installments', 'story.ch3.s4': 'Remaining',
    'story.ch3.note': 'A transparent, rule-based illustration of repayment pressure — not a guaranteed prediction or a credit approval decision.',
    'story.ch4.meta': 'Chapter 04 · A Different Path', 'story.ch4.h': 'What If There Was a Clearer Way?',
    'story.ch4.p': 'Same principal, two different terms. One path is verbal and daily; the other is written, scheduled, and estimated to cost ৳1,300 less over the same 60 days.',
    'story.ch4.s1': 'Current repayment', 'story.ch4.s2': 'Illustrative alternative', 'story.ch4.s3': 'Estimated difference',
    'story.ch4.s4': 'Approval', 'story.ch4.s4v': 'Not guaranteed',
    'story.ch4.note': 'Illustrative comparison only — not a loan offer, quote or guaranteed saving. Real terms include fees and eligibility checks.',
    'story.ch5.meta': 'Chapter 05 · Rin Khata', 'story.ch5.h': 'Every Payment Has a Place.',
    'story.ch5.p': 'The scattered slips return — but this time they align. Each payment gets a row, each row gets a date, and the remaining balance finally stops being a guess.',
    'story.ch5.s1': 'Loan amount', 'story.ch5.s2': 'Paid so far', 'story.ch5.s3': 'Remaining',
    'story.ch5.s4': 'Next due', 'story.ch5.s4v': '12 Dec · ৳2,000',
    'story.ch6.meta': 'Chapter 06 · Financial Clarity', 'story.ch6.h': 'Your Debt Doesn\'t Define Your Future.',
    'story.ch6.p': 'Take the first step toward understanding your debt and making more informed financial decisions. The desk is clear. The numbers are yours.',
    'story.ch6.cta': 'Start Your Debt Reality Check',
    'story.ch6.note': 'Frontend-only demo · illustrative sample data · no real money moves.',
    'story.calc.eyebrow': 'Debt reality check', 'story.calc.title': 'What the loan actually costs',
    'story.calc.borrowed': 'Amount borrowed', 'story.calc.borrowedNote': 'Principal received in cash',
    'story.calc.repay': 'Total repayment', 'story.calc.repayNote': '6 installments × ৳2,000',
    'story.calc.extra': 'Additional cost', 'story.calc.extraNote': '20% of principal, in 60 days',
    'story.calc.duration': 'Loan duration', 'story.calc.durationNote': 'Collected daily, in cash',
    'story.calc.flat': 'Flat cost over 60 days',
    'story.calc.foot': 'Annualised flat equivalent ≈ 122% — simple scaling, not an APR.',
    'story.risk.eyebrow': 'Risk analysis', 'story.risk.title': 'Monthly cash flow', 'story.risk.badge': 'Rule-based',
    'story.risk.income': 'Monthly income', 'story.risk.essentials': 'Essential expenses',
    'story.risk.installments': 'Loan installments', 'story.risk.remaining': 'Remaining balance',
    'story.risk.pressure': 'Repayment pressure', 'story.risk.high': 'High',
    'story.risk.note': 'Illustrative rule-based assessment — not a prediction, credit score or approval decision.',
    'story.compare.eyebrow': 'Escape plan', 'story.compare.title': 'Same principal, two terms',
    'story.compare.a': 'Path A · Current informal loan', 'story.compare.a1': 'Additional cost',
    'story.compare.a2': 'Duration', 'story.compare.a3': 'Schedule', 'story.compare.a4': 'Paper trail',
    'story.compare.b': 'Path B · Illustrative MFI / NGO', 'story.compare.b1': 'Estimated cost',
    'story.compare.b3': 'Schedule', 'story.compare.b4': 'Conditions',
    'story.compare.saveLabel': 'Illustrative difference over the same term',
    'story.compare.foot': 'Est. repayment = 10,000 + (10,000 × 42.5% × 60 ÷ 365). Not an offer or an approval.',
    'story.compare.days60': '60 days', 'story.compare.daily': 'Daily ৳200', 'story.compare.none': 'None',
    'story.compare.weekly': 'Weekly, written', 'story.compare.fee': '1% fee · eligibility',
    'story.pass.title': 'Loan DM-LN-0001 · Rahim Ahmed', 'story.pass.badge': 'Live ledger',
    'story.pass.loan': 'Loan amount', 'story.pass.paid': 'Amount paid', 'story.pass.remaining': 'Remaining',
    'story.pass.colNo': 'Installment', 'story.pass.colDate': 'Date', 'story.pass.colAmount': 'Amount', 'story.pass.colStatus': 'Status',
    'story.pass.paidWord': 'Paid', 'story.pass.upcoming': 'Upcoming', 'story.pass.progress': '3 of 6 installments paid',
    'story.clarity.eyebrow': 'Financial clarity', 'story.clarity.title': 'Everything in its place', 'story.clarity.badge': 'Organised',
    'story.clarity.c1': 'Real cost known', 'story.clarity.c2': 'Fairer path', 'story.clarity.c3': 'Installments paid',
    'story.clarity.f1': 'Debt understood', 'story.clarity.f2': 'Schedule visible', 'story.clarity.f3': 'Next step ready',
    'story.clarity.foot': 'Same person. Same loan. A different view.',
    'story.end.eyebrow': 'The story is a demo. The tools are real.', 'story.end.title': 'That was one loan. Yours is next.',
    'story.end.sub': 'The same four figures, the same arithmetic and the same ledger power the live prototype behind this story.',
    'story.end.cta': 'Enter the live demo', 'story.end.cta2': 'Open the calculator',
    'common.demo': 'Demo', 'common.demoData': 'Demo data', 'common.sample': 'Sample', 'common.illustrative': 'Illustrative',
    'common.bdt': 'BDT', 'common.days': 'days', 'common.viewAll': 'View all', 'common.tryNow': 'Try it now',
    'common.manage': 'Manage', 'common.search': 'Search', 'common.refresh': 'Refresh', 'common.all': 'All',
    'common.cancel': 'Cancel', 'common.confirm': 'Confirm', 'common.close': 'Close', 'common.download': 'Download',
    'common.view': 'View', 'common.details': 'Details', 'common.receipt': 'Receipt', 'common.viewReceipt': 'View receipt',
    'common.markPaid': 'Mark as Paid', 'common.amount': 'Amount', 'common.date': 'Date', 'common.status': 'Status',
    'common.action': 'Action', 'common.borrower': 'Borrower', 'common.loan': 'Loan', 'common.installment': 'Installment',
    'common.dueDate': 'Due date', 'common.total': 'Total', 'common.id': 'ID', 'common.name': 'Name',
    'common.income': 'Monthly income', 'common.occupation': 'Occupation', 'common.risk': 'Risk', 'common.progress': 'Progress',
    'common.none': 'None', 'common.savings': 'Savings', 'common.rate': 'Annual rate', 'common.partner': 'Partner',
    'common.phone': 'Phone', 'common.back': 'Back', 'common.note': 'Note', 'common.months': 'months', 'common.month': 'Month',
    'common.loansUnit': 'loans', 'common.newLoan': 'New loan', 'common.na': 'Not available', 'common.of': 'of',
    'calc.borrowed': 'Amount Borrowed', 'calc.repayment': 'Total Repayment', 'calc.extra': 'Extra Cost',
    'calc.occupation': 'Occupation', 'calc.income': 'Monthly Income (BDT)', 'calc.duration': 'Loan Duration (days)',
    'calc.installment': 'Installment Amount (BDT)', 'calc.frequency': 'Installment Frequency',
    'calc.conditions': 'Additional Conditions / Hidden Charges', 'calc.conditionsPh': "e.g. 100 BDT weekly 'collection fee', 500 BDT deducted at handover, ID card kept with lender",
    'calc.freqHint': 'Monthly equivalent', 'calc.submit': 'Calculate Real Cost',
    'calc.note': 'Rates shown are illustrative for the sample loan and are not a regulated APR quote.',
    'calc.title': 'What does your loan really cost?', 'calc.sub': 'Enter the loan exactly as it was agreed with the lender. Nothing is shared anywhere.',
    'calc.sample': 'Load sample loan', 'calc.formTitle': 'Loan details',
    'calc.emptyTitle': 'Your breakdown appears here', 'calc.emptySub': 'Fill in the form and press "Calculate Real Cost" to see the extra cost, income ratio and risk summary.',
    'calc.edit': 'Edit loan details', 'calc.resTitle': 'Your real cost', 'calc.resSub': 'Sample loan · illustrative calculation',
    'calc.extraCost': 'Extra cost above the amount borrowed', 'calc.breakdown': 'Cost breakdown', 'calc.principal': 'Principal',
    'calc.ratesTitle': 'Illustrative annualised cost', 'calc.flatRate': 'Flat rate', 'calc.reducingRate': 'Reducing balance',
    'calc.flatDef': 'Extra cost ÷ principal, scaled to a year', 'calc.reducingDef': 'Approximate equivalent shown for the sample loan',
    'calc.sampleRate': '≈ 226% / year', 'calc.rateDisclaimer': 'Illustrative sample values only. A flat rate is not the same as an effective reducing-balance rate; this prototype does not compute a regulated APR.',
    'calc.noReducing': 'Your inputs differ from the project sample, so only the flat-rate figure is shown. An accurate reducing-balance (APR) figure needs a regulated calculation and the full cash-flow schedule.',
    'calc.ratioTitle': 'Repayment load', 'calc.ofIncome': 'of monthly income', 'calc.monthlyEq': 'Monthly equivalent',
    'calc.installmentShare': 'Installment share', 'calc.riskTitle': 'Risk summary', 'calc.riskPressure': 'Repayment pressure',
    'calc.consistencyTitle': 'Consistency check', 'calc.consistencyMismatch': 'Installments total about {sum} BDT, but the agreed repayment is {total} BDT. Ask the lender to explain the difference.',
    'calc.consistencyMatch': 'The installment plan adds up to the agreed total repayment.',
    'calc.seeRisk': 'See full risk analysis', 'calc.seeEscape': 'Compare fairer options', 'calc.calculating': 'Calculating…',
    'calc.done': 'Real cost calculated', 'calc.doneBody': 'Extra cost: {amount}. Risk level: {risk}.',
    'calc.fixErrors': 'Please correct the highlighted fields.',
    'calc.err.required': 'This field is required.', 'calc.err.positive': 'Enter a number greater than zero.',
    'calc.err.total': 'Total repayment cannot be less than the amount borrowed.',
    'calc.err.days': 'Duration must be between 1 and 3,650 days.',
    'calc.err.installment': 'Installment must be greater than zero.',
    'risk.pressure': 'Repayment Pressure', 'risk.high': 'HIGH', 'risk.title': 'How heavy is this repayment?',
    'risk.sub': 'A transparent, rule-based simulation of repayment pressure.',
    'risk.demo': 'Demo Risk Assessment — Illustrative Sample Data', 'risk.pressureLabel': 'Repayment Pressure',
    'risk.note': 'Not a credit decision, credit score or financial advice.', 'risk.indicators': 'Risk indicators',
    'risk.observations': 'What we observed', 'risk.next': 'Suggested next steps', 'risk.cta': 'Compare fairer options',
    'risk.cat.severe': 'Severe', 'risk.cat.high': 'High', 'risk.cat.moderate': 'Moderate', 'risk.cat.low': 'Low',
    'risk.basisSample': 'Rule-based · sample loan', 'risk.basisCustom': 'Rule-based · your inputs', 'risk.scoreWord': 'Pressure score',
    'risk.ind.income': 'Installment vs income', 'risk.ind.extra': 'Extra cost vs principal', 'risk.ind.term': 'Term length', 'risk.ind.flex': 'Repayment flexibility',
    'risk.sev.low': 'Low', 'risk.sev.mid': 'Watch', 'risk.sev.high': 'High',
    'risk.obs.ratio': 'Installments are approximately {pct}% of your monthly income ({amount} BDT per month).',
    'risk.obs.short': 'Repayment duration is very short ({days} days), leaving little room for illness, weather or market shocks.',
    'risk.obs.daily': 'Daily collection means cash must be available every single day — one missed day can quickly become a penalty.',
    'risk.obs.extra': 'You repay {extra} BDT more than you borrowed — {pct}% of the principal.',
    'risk.obs.conditions': 'Your note mentions additional conditions or charges. Get every charge written into the repayment schedule before you agree.',
    'risk.obs.consistency': 'The installment plan does not add up to the agreed total repayment. Ask the lender to reconcile it in writing.',
    'risk.obs.income': 'No reliable income figure was provided, so the income-pressure indicator is not calculated.',
    'risk.obs.low': 'This plan looks comparatively manageable, but keep a written record of every payment.',
    'risk.step.1': 'Compare the two or three MFI/NGO plans in Escape Plan before taking new credit.',
    'risk.step.2': 'Ask your current lender for a written schedule showing principal, charges and each due date.',
    'risk.step.3': 'Avoid borrowing from a second lender to pay this installment — it usually deepens the trap.',
    'risk.step.4': 'Keep every payment in Rin Khata and ask the officer to record it on the shared ledger.',
    'risk.flag': 'Needs attention', 'risk.flagLow': 'Manageable', 'risk.flagMid': 'Watch closely',
    'esc.title': 'Find a Fairer Loan.', 'esc.sub': 'Illustrative MFI/NGO plans compared against your informal loan. Sample data — not a real offer.',
    'esc.demo': 'All partner names, rates and savings are illustrative', 'esc.compare': 'Side-by-side comparison',
    'esc.graphTitle': 'Cost of borrowing at each rate', 'esc.graphSub': 'Extra cost added day by day at each annual rate. Every rate has its own colour — tap a rate to isolate its line.',
    'esc.graphBadge': 'Illustrative', 'esc.graphTotal': 'Total',
    'esc.tipDay': 'Day {day}', 'esc.tipCols': 'extra · total',
    'esc.term': 'Based on your {days}-day loan', 'esc.howCalc': 'How these savings are estimated',
    'esc.howCalcBody': 'Estimated repayment = principal + (principal × annual rate × loan days ÷ 365), rounded to the nearest 10 BDT. Savings = your informal total repayment − estimated repayment. Real MFI terms include processing fees, service charges, savings components and eligibility checks that this prototype does not model.',
    'esc.best': 'BEST SAVINGS', 'esc.referMe': 'Refer Me', 'esc.viewDetails': 'View Details',
    'esc.estimated': 'Estimated', 'esc.estRepay': 'Estimated repayment', 'esc.estSavings': 'Estimated savings', 'esc.termDays': 'Term',
    'esc.loanInfo': 'Loan information', 'esc.partner': 'Partner', 'esc.type': 'Type', 'esc.rate': 'Annual rate',
    'esc.repay': 'Est. repayment', 'esc.savings': 'Est. savings', 'esc.action': 'Action', 'esc.informalRow': 'Your informal loan (current)',
    'esc.consentTitle': 'Confirm referral', 'esc.consentQ': 'Do you agree to share your loan information with this selected MFI partner?',
    'esc.consentNote': 'This is a demo. Nothing is transmitted anywhere — the referral is saved in this browser only and appears in the MFI demo portal.',
    'esc.consentShare': 'What will be shared', 'esc.consentConfirm': 'Confirm Referral', 'esc.consentCancel': 'Cancel',
    'esc.consentCheck': 'I agree to share this loan summary with the selected partner for a follow-up call.',
    'esc.consentRequired': 'Please tick the consent box to continue.',
    'esc.referralBody': 'Referral {id} was created locally and is visible in the MFI demo portal.',
    'esc.detailsNote': 'Illustrative partner plan. Not a loan offer, quote or approval.',
    'esc.borrower': 'Borrower', 'esc.informalTotal': 'Informal total repayment', 'esc.notOffer': 'Sample partner data',
    'esc.why': 'Why this is fairer', 'esc.whyBody': 'Lower annual cost over the same {days}-day term would reduce your repayment by about {save} BDT compared with the informal loan.',
    'ref.title': 'Your referral history', 'ref.sub': 'Every referral is a local demo record. Nothing is sent to any partner.',
    'ref.new': 'Compare & refer', 'ref.empty': 'No referrals yet', 'ref.emptySub': 'Compare partner plans and send your first consent-based referral.',
    'ref.count': 'referrals on this device', 'ref.consentOn': 'Consent given', 'ref.view': 'View',
    'rk.title': 'Digital loan passbook', 'rk.sub': 'Shared with the MFI portal. When an officer records a payment, it appears here.',
    'rk.statement': 'Monthly statement', 'rk.loanAmount': 'Loan Amount', 'rk.totalPayable': 'Total Payable', 'rk.paid': 'Total Paid',
    'rk.remaining': 'Remaining Balance', 'rk.progress': 'Repayment progress', 'rk.schedule': 'Installment schedule', 'rk.demo': 'Demo ledger',
    'rk.totalInstallments': 'Total installments', 'rk.paidCount': 'Paid', 'rk.dueCount': 'Due', 'rk.upcomingCount': 'Upcoming', 'rk.overdueCount': 'Overdue',
    'rk.progressLabel': '{paid} of {total} installments paid · {pct}%', 'rk.paidOn': 'Paid on', 'rk.action': 'Action',
    'rk.details': 'Payment details', 'rk.receipt': 'Receipt', 'rk.noLoans': 'No loan account yet',
    'rk.noLoansSub': 'Your MFI officer can create a loan account in the MFI demo portal — it will appear here instantly.',
    'rk.statementTitle': 'Monthly statement', 'rk.installments': 'Installments', 'rk.dueAmt': 'Due', 'rk.paidAmt': 'Paid',
    'rk.statementNote': 'Demo statement generated from your local Rin Khata. Not a bank or MFI statement.',
    'rk.onlyMfi': 'Only the MFI demo role can mark an installment as paid. Switch roles in the top bar to try it.',
    'rk.downloadReceipt': 'Download PDF receipt', 'rk.paymentDetails': 'Payment details', 'rk.method': 'Method',
    'rk.notice': 'Borrower view is read-only. Payments are recorded by the MFI officer.', 'rk.status': 'Status',
    'rk.selectLoan': 'Select loan account', 'rk.loanId': 'Loan ID', 'rk.borrowerId': 'Borrower ID',
    'auth.hero': 'One ledger.<br />Two ways in.', 'auth.herosub': 'Sign in with a demo account, or continue as either role to explore the full borrower-to-MFI journey.',
    'auth.list1': 'Sample borrower profile pre-loaded', 'auth.list2': 'One ledger shared by both portals', 'auth.list3': 'No real credentials, no backend',
    'auth.quote': '"I knew I paid 12,000 for a 10,000 loan. I did not know what that meant per year."', 'auth.quoteBy': '— Sample borrower profile, Dhaka',
    'auth.signin': 'Sign in', 'auth.register': 'Register', 'auth.welcome': 'Welcome back', 'auth.welcomesub': 'Sign in to your account, or use a demo login below.',
    'auth.errRate': 'Too many attempts. Wait a few minutes and try again.',
    'auth.errServer': 'The server did not respond. Check that it is running and try again.',
    'auth.errSession': 'Your session expired. Please sign in again.',
    'auth.errSync': 'That change is not allowed for this role.',
    'auth.roleFixed': 'This account is fixed to the role it registered with.',
    'auth.errUser': 'Use 3–24 letters, numbers, dots, dashes or underscores.',
    'auth.errPass8': 'Use at least 8 characters.',
    'auth.errTaken': 'That username is already taken.',
    'auth.accountType': 'Account type',
    'auth.creating': 'Creating account…',
    'auth.username': 'Username', 'auth.password': 'Password', 'auth.submit': 'Sign in', 'auth.tryDemo': 'Or jump straight in:',
    'auth.bdemo': 'Borrower demo', 'auth.mdemo': 'MFI demo',
    'auth.note': 'Demo credentials: borrower / demo123 · mfi / demo123. Demonstration only — not real authentication.',
    'auth.regTitle': 'Create a demo borrower', 'auth.regSub': 'Stored in this browser only. No email or password is sent anywhere.',
    'auth.name': 'Full name', 'auth.phone': 'Phone (optional)', 'auth.createAccount': 'Create demo account',
    'auth.regNote': 'Registration replaces the demo borrower profile on this device.', 'auth.back': 'Back to homepage',
    'side.borrowerPortal': 'Borrower portal', 'side.menu': 'Menu', 'side.overview': 'Overview', 'side.checkLoan': 'Check My Loan',
    'side.reality': 'Debt Reality Check', 'side.risk': 'Risk Analysis', 'side.escape': 'Escape Plan', 'side.records': 'Records',
    'side.referrals': 'My Referrals', 'side.rinkhata': 'Rin Khata', 'side.settings': 'Settings', 'side.logout': 'Logout',
    'side.mfiPortal': 'MFI / NGO portal', 'side.borrowers': 'Borrowers', 'side.leads': 'Referral Leads', 'side.accounts': 'Accounts',
    'side.loans': 'Loan Accounts', 'side.installments': 'Installment Management', 'side.payments': 'Payment Records',
    'side.supervision': 'Supervision', 'side.alerts': 'Risk Alerts', 'side.reports': 'Reports',
    'role.borrower': 'Borrower', 'role.mfi': 'MFI',
    'mfi.sample': 'Sample', 'mfi.officer': 'Bikash Microfinance', 'mfi.officerRole': 'Field Officer · Demo',
    'auth.err': 'Those demo credentials do not match. Use borrower / demo123 or mfi / demo123.',
    'auth.errEmpty': 'Enter the demo username and password.', 'auth.errPass': 'Check the demo password.',
    'bdash.hi': 'Hello', 'bdash.sub': 'Here is the honest picture of your current loan.', 'bdash.check': 'Check my loan',
    'bdash.informalLoan': 'Informal loan (sample)', 'bdash.over60': 'Over {days} days, {freq} collection',
    'bdash.extraFoot': '{pct}% of the amount borrowed', 'bdash.riskCard': 'Repayment Risk', 'bdash.score': 'Pressure score',
    'bdash.chartTitle': 'Loan summary', 'bdash.chartSub': 'Borrowed vs total repayment vs paid so far',
    'bdash.health': 'Financial health', 'bdash.healthSub': 'Simulated from repayment load, term length and extra cost.',
    'bdash.upcoming': 'Upcoming installments', 'bdash.upcomingSub': 'From your Rin Khata loan account',
    'bdash.referral': 'Referral status', 'bdash.activity': 'Recent activity',
    'bdash.borrowedLabel': 'Borrowed', 'bdash.repayLabel': 'Repayable', 'bdash.paidLabel': 'Paid', 'bdash.remainingLabel': 'Outstanding',
    'bdash.healthRatio': 'Installment load', 'bdash.healthExtra': 'Extra cost', 'bdash.healthTerm': 'Term',
    'bdash.noReferral': 'No referral sent yet. Compare MFI partners and send one when you are ready.',
    'bdash.sendReferral': 'Find a fairer loan', 'bdash.noUpcoming': 'No installments recorded yet.',
    'bdash.viewLoan': 'Open Rin Khata', 'bdash.healthBadge': 'Health score',
    'mdash.title': 'Portfolio overview', 'mdash.sub': 'Sample portfolio of 120 borrowers, plus the local demo ledger on this device.',
    'mdash.badge': 'Sample data · Demo', 'mdash.newLoan': 'New loan account', 'mdash.borrowers': 'Total Borrowers',
    'mdash.borrowersFoot': '8 in the demo ledger', 'mdash.activeLoans': 'Active Loans', 'mdash.loansFoot': '{n} in the demo ledger',
    'mdash.pendingRefs': 'Pending Referrals', 'mdash.pendingFoot': 'Includes your demo leads', 'mdash.overdue': 'Overdue Installments',
    'mdash.overdueFoot': 'Needs field follow-up', 'mdash.collection': 'Monthly collection', 'mdash.collectionSub': 'Sample collection in thousand BDT, 2026',
    'mdash.kbdt': "'000 BDT", 'mdash.collected': 'Collected', 'mdash.target': 'Target', 'mdash.distribution': 'Loan distribution',
    'mdash.recentLeads': 'Recent referral leads', 'mdash.upcoming': 'Upcoming repayments', 'mdash.alerts': 'Overdue alerts',
    'mdash.loansUnit': 'loans',
    'mb.title': 'Borrower directory', 'mb.sub': 'Demo ledger members, including the borrower profile you can edit from the borrower portal.',
    'mb.note': 'The portfolio total of 120 borrowers is sample data; the rows above are the local demo ledger.',
    'ml.title': 'Consent-based referral leads', 'ml.sub': 'Created when a borrower confirms sharing from the Escape Plan page.',
    'ml.empty': 'No leads yet', 'ml.emptySub': 'Sign in as the borrower, open Escape Plan and send a referral. It will appear here instantly.',
    'ml.switch': 'Switch to borrower demo', 'ml.contact': 'Mark contacted', 'ml.createLoan': 'Create loan',
    'ml.leadTitle': 'Referral lead', 'ml.consent': 'Consent recorded on {date}', 'ml.prefill': 'Borrower details pre-filled in the loan form.',
    'mln.title': 'Create & manage loan accounts', 'mln.sub': "A new loan account appears immediately in the borrower's Rin Khata.",
    'mln.formTitle': 'New loan account', 'mln.borrowerId': 'Borrower ID', 'mln.amount': 'Loan Amount (BDT)',
    'mln.total': 'Total Repayment (BDT)', 'mln.count': 'Number of Installments', 'mln.installment': 'Installment Amount (BDT)',
    'mln.frequency': 'Installment Frequency', 'mln.firstDue': 'First Due Date', 'mln.submit': 'Create Loan Account',
    'mln.note': 'Installment amounts are generated automatically, with any rounding remainder added to the final installment.',
    'mln.list': 'Demo loan accounts', 'mln.err.borrower': 'Choose a borrower.', 'mln.err.amount': 'Loan amount must be at least 500 BDT.',
    'mln.err.total': 'Total repayment must be at least the loan amount.', 'mln.err.count': 'Use between 1 and 60 installments.',
    'mln.err.date': 'Choose a valid first due date.', 'mln.err.installment': 'Installment amount must be greater than zero.',
    'mln.schedule': 'Schedule', 'mln.created': 'Loan account created', 'mln.createdBody': 'Loan {id} for {name} is now visible in Rin Khata.',
    'mln.viewSchedule': 'View schedule', 'mln.scheduleTitle': 'Repayment schedule', 'mln.empty': 'No loan accounts in the demo ledger.',
    'mi.title': 'Live collection demo', 'mi.sub': "Mark an installment paid and watch it update in the borrower's Rin Khata.",
    'mi.demo': 'MFI officers only · Demo ledger', 'mi.search': 'Search borrower or loan ID',
    'mi.note': 'Payments recorded here generate a demo reference and can be downloaded as a PDF receipt. No real money moves.',
    'mi.count': '{n} installments in the demo ledger', 'mi.noMatch': 'No installments match this filter.',
    'mp.title': 'Collection records', 'mp.sub': 'Every simulated payment with its demo reference and downloadable receipt.',
    'mp.empty': 'No payments recorded yet.',
    'ma.title': 'Field follow-up queue', 'ma.sub': 'Simulated alerts from the sample portfolio and the demo ledger.',
    'ma.demo': 'Demo Risk Assessment — Illustrative Sample Data', 'ma.empty': 'No overdue installments in the demo ledger.',
    'ma.samplePortfolio': 'Sample portfolio', 'ma.demoLedger': 'Demo ledger',
    'mr.title': 'Portfolio reports', 'mr.sub': 'Sample portfolio metrics with the local demo ledger figures included.',
    'mr.print': 'Print / save report', 'mr.disbursed': 'Disbursed (sample)', 'mr.disbursedFoot': '85 active loans',
    'mr.collected': 'Collected (sample)', 'mr.collectedFoot': '81% of expected', 'mr.par': 'Portfolio at risk',
    'mr.parFoot': '30+ days overdue', 'mr.recovery': 'Recovery rate', 'mr.recoveryFoot': 'Trailing 6 months',
    'mr.trend': 'Collection trend', 'mr.local': 'Local demo ledger', 'mr.breakdown': 'Product breakdown',
    'mr.empty': 'No local loan accounts yet.',
    'ms.title': 'Officer settings', 'ms.sub': 'Branch profile is sample data. Preferences apply to this browser.',
    'ms.branch': 'Branch profile', 'ms.org': 'Organisation', 'ms.officer': 'Field officer', 'ms.branchName': 'Branch',
    'ms.code': 'Partner code', 'ms.note': 'Partner A of three illustrative partners used in the borrower Escape Plan.',
    'ms.dataSub': 'Reset clears payments, referrals and loan accounts created during the demo.',
    'set.title': 'Profile & preferences', 'set.sub': 'Stored locally in this browser. Changing your profile updates the MFI borrower list too.',
    'set.profile': 'Borrower profile', 'set.save': 'Save profile', 'set.prefs': 'Preferences', 'set.language': 'Language',
    'set.languageSub': 'Applies to both portals.', 'set.role': 'Active demo role', 'set.roleSub': 'Switch without logging out.',
    'set.data': 'Demo data', 'set.dataSub': 'Reset returns every record — loans, payments, referrals and profile — to the original sample state.',
    'set.reset': 'Reset demo data', 'set.resetTitle': 'Reset demo data?', 'set.resetBody': 'This clears every loan, payment, referral and profile change made on this device and restores the original sample data. This cannot be undone.',
    'set.saved': 'Profile saved', 'set.savedBody': 'Your borrower details are updated across both portals.',
    'feat.eyebrow': 'Built for borrowers', 'feat.title': 'Four tools. One clearer financial picture.',
    'feat.sub': 'Every figure is illustrative sample data — but every interaction is real, and runs entirely in your browser.',
    'feat.1t': 'Debt Reality Check', 'feat.1d': 'Understand the real cost of your existing informal loan.',
    'feat.2t': 'Risk Analysis', 'feat.2d': 'Identify repayment pressure and financial risks.',
    'feat.3t': 'Escape Plan', 'feat.3d': 'Compare fairer MFI/NGO alternatives.',
    'feat.4t': 'Rin Khata', 'feat.4d': 'Track every installment through a digital loan passbook.',
    'how.eyebrow': 'The journey', 'how.title': 'From an unclear loan to a fair plan',
    'how.sub': 'Six steps, no paperwork, no branch visit. The whole flow works in this demo.',
    'how.1t': 'Enter Loan Details', 'how.1d': 'Add what you borrowed, what you repay, and how often.',
    'how.2t': 'Calculate Real Cost', 'how.2d': 'See the extra cost, the ratio to income and illustrative annual rates.',
    'how.3t': 'Analyze Repayment Risk', 'how.3d': 'A transparent, rule-based pressure score — not a credit decision.',
    'how.4t': 'Compare MFI Options', 'how.4d': 'Illustrative MFI/NGO plans side by side with estimated savings.',
    'how.5t': 'Submit Referral', 'how.5d': 'Share your loan summary with one partner, with explicit consent.',
    'how.6t': 'Track Repayments', 'how.6d': 'Officer marks an installment paid; your Rin Khata updates instantly.',
    'lp.eyebrow': 'MFI / NGO partners', 'lp.title': 'Illustrative plans, not loan offers',
    'lp.sub': 'Sample partners used for comparison inside this prototype. Names, rates and savings are illustrative only.',
    'lp.view': 'See the comparison', 'lp.usd': 'Illustrative annual rate',
    'portals.eyebrow': 'Two portals · one ledger', 'portals.title': 'Judge both sides of the journey',
    'portals.sub': 'Switch roles at any time. The borrower portal and the MFI portal read and write the same browser storage.',
    'portals.bt': 'Borrower portal', 'portals.bd': 'Check the real cost, read your risk, compare partners, send a referral and follow every installment in Rin Khata.',
    'portals.bcta': 'Enter borrower demo', 'portals.mt': 'MFI / NGO portal',
    'portals.md': 'Review referral leads, create loan accounts, mark installments paid and watch the shared ledger update.',
    'portals.mcta': 'Enter MFI demo',
    'about.eyebrow': 'About Dadon Mukti', 'about.title': 'A free, Bangla-first way out of the debt trap',
    'about.p1': 'Dadon Mukti (দাদন মুক্তি) is a prototype financial-inclusion platform for borrowers who take informal loans — often daily-installment "dadon" credit — without knowing the true price. It turns a confusing repayment plan into a clear, comparable picture.',
    'about.p2': 'The prototype pairs a borrower app with a shared MFI/NGO ledger, so a referral, a loan account and a payment are visible on both sides. Everything runs in the browser with sample data.',
    'about.point1': 'Bangla and English interface', 'about.point2': 'Transparent, rule-based calculations', 'about.point3': 'Consent-first referral sharing',
    'about.dt': 'Demo disclaimer',
    'about.d1': 'This is a frontend-only prototype built for the Aethermind 2026 Innovation Challenge. It has no backend, no real accounts and no real money movement.',
    'about.d2': 'Loan figures, risk scores, MFI partners, savings and receipts are illustrative sample data. The risk score is a transparent rule-based simulation, not an AI credit decision or financial advice.',
    'about.d3': 'Records are stored in this browser only. Nothing leaves your device and no account exists anywhere.',
    'footer.tag': 'Know Your Debt. Find a Fairer Way.', 'footer.note': 'Frontend-only prototype · Sample data · No real transactions',
    'status.paid': 'Paid', 'status.due': 'Due', 'status.upcoming': 'Upcoming', 'status.overdue': 'Overdue',
    'status.pending': 'Pending', 'status.contacted': 'Contacted', 'status.approved': 'Approved',
    'freq.daily': 'Daily', 'freq.weekly': 'Weekly', 'freq.biweekly': 'Every 15 days', 'freq.monthly': 'Monthly',
    'risk.level.low': 'Low', 'risk.level.medium': 'Moderate', 'risk.level.high': 'High',
    'pd.A': 'Weekly or monthly collection with a group guarantee. Sample terms for comparison.',
    'pd.B': 'Individual loan with a field officer visit and a savings component. Sample terms.',
    'pd.C': 'Community-based NGO lending with financial-literacy support. Sample terms.',
    'pf.A': '1% processing fee (illustrative)', 'pf.B': '1.5% processing fee (illustrative)', 'pf.C': '2% processing fee (illustrative)',
    'pt.A': 'MFI', 'pt.B': 'NGO-MFI', 'pt.C': 'NGO',
    'time.now': 'just now', 'time.min': '{n}m ago', 'time.hour': '{n}h ago', 'time.day': '{n}d ago',
    'act.calc': 'Completed a debt reality check', 'act.referral': 'Sent a referral to {partner}', 'act.payment': 'Payment recorded for installment {n} of {loan}',
    'act.loan': 'New loan account {id} created', 'act.profile': 'Borrower profile updated', 'act.receipt': 'Downloaded a demo receipt {ref}',
    'act.signedIn': 'Signed in to the {role} demo',
    'toast.welcome': 'Welcome, {name}', 'toast.welcomeBody': 'You are in the {role} demo portal.',
    'toast.loggedOut': 'Signed out', 'toast.loggedOutBody': 'Demo data stays saved in this browser.',
    'toast.referralTitle': 'Referral sent', 'toast.referralBody': 'Referral {id} was saved locally and is visible in the MFI portal.',
    'toast.paidTitle': 'Payment recorded', 'toast.paidBody': 'Reference {ref}. The borrower Rin Khata is updated.',
    'toast.loanTitle': 'Loan account created', 'toast.loanBody': '{id} · {amount} for {name}. Visible in both portals.',
    'toast.profileTitle': 'Profile saved', 'toast.profileBody': 'Updates are visible in the MFI borrower directory.',
    'toast.errorTitle': 'Something needs attention', 'toast.errorBody': 'Please review the highlighted fields.',
    'toast.resetTitle': 'Demo data reset', 'toast.resetBody': 'All sample records are restored.',
    'toast.receiptTitle': 'Demo receipt ready', 'toast.receiptBody': 'The PDF was generated in your browser.',
    'toast.leadTitle': 'Lead updated', 'toast.leadBody': '{id} marked as {status}.',
    'toast.roleTitle': 'Switched portal', 'toast.roleBody': 'You are now viewing the {role} demo.',
    'toast.missing': 'That record is no longer available in the demo ledger.',
    'pay.title': 'Confirm payment', 'pay.body': 'This records a simulated cash collection. It cannot be undone in this demo.',
    'pay.borrower': 'Borrower', 'pay.loan': 'Loan', 'pay.installment': 'Installment', 'pay.amount': 'Amount', 'pay.due': 'Due date',
    'pay.confirm': 'Confirm payment', 'pay.receipt': 'Payment recorded', 'pay.receiptTitle': 'Demo payment receipt',
    'pay.download': 'Download PDF receipt', 'pay.ref': 'Payment reference',
    'alert.overdueTitle': 'Overdue installment · {loan}', 'alert.overdueBody': 'Installment {n} of {name} is {days} days past due. Field follow-up recommended.',
    'alert.a1t': 'Three borrowers in the sample portfolio missed two consecutive installments.',
    'alert.a1d': 'Mirpur branch · suggested action: household visit and revised repayment plan.',
    'alert.a2t': 'Seasonal income drop flagged for vegetable vendors.',
    'alert.a2d': 'Sample portfolio signal — offer weekly instead of daily collection.',
    'alert.a3t': 'Referral follow-up pending for more than 7 days.',
    'alert.a3d': 'Sample SLA alert — contact the borrower before the lead expires.',
    'report.local': 'Local demo ledger', 'report.col.borrower': 'Borrower', 'report.col.loan': 'Loan',
    'report.col.amount': 'Amount', 'report.col.paid': 'Paid', 'report.col.outstanding': 'Outstanding', 'report.col.progress': 'Progress',
    'product.agri': 'Agriculture', 'product.trade': 'Small trade', 'product.services': 'Services',
    'product.col.product': 'Product', 'product.col.borrowers': 'Borrowers', 'product.col.portfolio': 'Portfolio share',
    'product.col.par': 'At risk'
  },
  bn: {
    'meta.title': 'দাদন মুক্তি — আপনার ঋণ জানুন, ন্যায্য পথ খুঁজুন।',
    'brand.tag': 'ঋণ জানুন', 'brand.tagline': 'ঋণ জানুন। ন্যায্য পথ খুঁজুন।',
    'nav.home': 'হোম', 'nav.story': 'গল্পটি', 'nav.how': 'কীভাবে কাজ করে', 'nav.calculator': 'ঋণ ক্যালকুলেটর',
    'nav.partners': 'এমএফআই পার্টনার', 'nav.about': 'আমাদের সম্পর্কে',     'nav.login': 'লগইন / নিবন্ধন', 'nav.openPortal': 'ড্যাশবোর্ড খুলুন',
    'hero.badge': 'এথারমাইন্ড ২০২৬ ইনোভেশন চ্যালেঞ্জ · ডেমো',
    'hero.title': 'আপনার ঋণ জানুন।<br /><span class="grad-text">ন্যায্য পথ খুঁজুন।</span>',
    'hero.sub': 'আপনার চলমান ঋণ বুঝুন, ভালো আর্থিক সুযোগ খুঁজে নিন এবং স্বচ্ছভাবে কিস্তি পরিশোধ পরিচালনা করুন।',
    'hero.cta1': 'আমার ঋণ দেখুন', 'hero.cta2': 'কীভাবে কাজ করে দেখুন',
    'hero.stat1': 'প্রকাশিত অতিরিক্ত খরচ', 'hero.stat2': 'তুলনাকৃত নমুনা পার্টনার', 'hero.stat3': 'বাংলা-প্রথম', 'hero.stat3v': 'দুই ভাষায়',
    'hero.chip1': 'নমুনা বার্ষিক ফ্ল্যাট হার', 'hero.chip2': 'খাতা লাইভ আপডেট', 'hero.chip3t': 'ঝুঁকি: উচ্চ', 'hero.chip3': 'পরিশোধের চাপ',
    'hero.preview': 'ঋণের প্রকৃত হিসাব', 'hero.chart': 'সময়ের সাথে খরচ',
    /* cinematic homepage */
    'story.eyebrow': 'একটি অনানুষ্ঠানিক ঋণ · সিনেম্যাটিক যাত্রা',
    'story.kicker': 'এথারমাইন্ড ২০২৬ · ক্ষুদ্রঋণ ও আর্থিক অন্তর্ভুক্তি',
    'story.hero.line1': 'ঋণ আপনাকে',
    'story.hero.line2': 'অন্ধকারে রাখবে না।',
    'story.hero.sub': 'আপনার ঋণ বুঝুন। আর্থিক সুযোগগুলো জানুন। নিয়ন্ত্রণ নিন।',
    'story.hero.cta': 'আপনার ঋণ দেখুন', 'story.hero.cta2': 'লাইভ ডেমো খুলুন', 'story.scroll': 'স্ক্রল করে দেখুন',
    'story.nav.prologue': 'প্রস্তাবনা', 'story.nav.chaos': 'অগোছালো হিসাব', 'story.nav.cost': 'প্রকৃত খরচ',
    'story.nav.pressure': 'চাপ', 'story.nav.path': 'ভিন্ন পথ', 'story.nav.rinkhata': 'ঋণ খাতা', 'story.nav.clarity': 'স্বচ্ছতা',
    'story.badge.sample': 'নমুনা ঋণ', 'story.badge.illustrative': 'উদাহরণমূলক', 'story.badge.data': 'নমুনা তথ্য',
    'story.ch1.meta': 'অধ্যায় ০১ · অগোছালো হিসাব', 'story.ch1.h': 'প্রতিটি ঋণের একটি গল্প আছে।',
    'story.ch1.sub': 'কিন্তু এর আসল দামটা কি আপনি জানেন?',
    'story.ch1.p': 'ষাটটি দৈনিক স্লিপ। একটি খাতা। একটি সংখ্যা, যা বলার সময় বদলে যায়। কাগজগুলোই একমাত্র হিসাব — অথচ কেউ সেটি যোগ করেনি।',
    'story.ch1.s1': 'প্রতিদিন আদায়', 'story.ch1.s2': 'লিখিত হিসাব', 'story.ch1.s2v': 'নেই',
    'story.ch2.meta': 'অধ্যায় ০২ · প্রকৃত খরচ', 'story.ch2.h': 'যতটা নিয়েছেন, তার বাইরেও দেখুন।',
    'story.ch2.p': 'কাগজগুলো সারিবদ্ধ হলে অতিরিক্ত খরচ আর লুকিয়ে থাকে না। ১০,০০০ টাকার ঋণ হয়ে যায় ১২,০০০ — মাঝের ২,০০০ টাকাই যা কেউ লিখে রাখেনি।',
    'story.ch2.s1': 'ঋণের পরিমাণ', 'story.ch2.s2': 'মোট পরিশোধ', 'story.ch2.s3': 'অতিরিক্ত খরচ', 'story.ch2.s4': 'মেয়াদ',
    'story.ch2.note': 'সব সংখ্যাই একটি নমুনা ঋণের উদাহরণমাত্র।',
    'story.ch3.meta': 'অধ্যায় ০৩ · চাপ', 'story.ch3.h': 'আপনার আয় এই ভার বইতে পারবে?',
    'story.ch3.p': 'আয় আসে মাসে একবার। সংসারের প্রয়োজনীয় খরচ আগে ভাগ নেয়। কিস্তি বাকিটা নিয়ে যায় — পরিবারের জন্য থাকে মাত্র ৫০০ টাকা।',
    'story.ch3.s1': 'মাসিক আয়', 'story.ch3.s2': 'প্রয়োজনীয় খরচ', 'story.ch3.s3': 'কিস্তি', 'story.ch3.s4': 'বাকি',
    'story.ch3.note': 'পরিশোধের চাপের একটি স্বচ্ছ, নিয়মভিত্তিক উদাহরণ — এটি নিশ্চিত পূর্বাভাস বা ঋণ অনুমোদনের সিদ্ধান্ত নয়।',
    'story.ch4.meta': 'অধ্যায় ০৪ · ভিন্ন পথ', 'story.ch4.h': 'যদি আরও পরিষ্কার একটি পথ থাকত?',
    'story.ch4.p': 'একই মূলধন, দুটি ভিন্ন শর্ত। এক পথ মৌখিক ও দৈনিক; অন্যটি লিখিত ও নির্ধারিত কিস্তির — একই ৬০ দিনে আনুমানিক ১,৩০০ টাকা কম খরচ।',
    'story.ch4.s1': 'বর্তমান পরিশোধ', 'story.ch4.s2': 'উদাহরণমূলক বিকল্প', 'story.ch4.s3': 'আনুমানিক পার্থক্য',
    'story.ch4.s4': 'অনুমোদন', 'story.ch4.s4v': 'নিশ্চিত নয়',
    'story.ch4.note': 'শুধু উদাহরণমূলক তুলনা — এটি ঋণের প্রস্তাব, কোট বা নিশ্চিত সঞ্চয় নয়। বাস্তব শর্তে ফি ও যোগ্যতা যাচাই থাকে।',
    'story.ch5.meta': 'অধ্যায় ০৫ · ঋণ খাতা', 'story.ch5.h': 'প্রতিটি পরিশোধের একটি জায়গা আছে।',
    'story.ch5.p': 'ছড়ানো স্লিপগুলো ফিরে আসে — এবার সারিবদ্ধ হয়ে। প্রতিটি পেমেন্টের একটি সারি, প্রতিটি সারির একটি তারিখ, আর বাকি টাকা আর অনুমান নয়।',
    'story.ch5.s1': 'ঋণের পরিমাণ', 'story.ch5.s2': 'এখন পর্যন্ত পরিশোধ', 'story.ch5.s3': 'বাকি',
    'story.ch5.s4': 'পরবর্তী কিস্তি', 'story.ch5.s4v': '১২ ডিসে · ৳২,০০০',
    'story.ch6.meta': 'অধ্যায় ০৬ · আর্থিক স্বচ্ছতা', 'story.ch6.h': 'ঋণ আপনার ভবিষ্যৎ নির্ধারণ করে না।',
    'story.ch6.p': 'আপনার ঋণ বুঝে নেওয়ার এবং আরও সচেতন আর্থিক সিদ্ধান্ত নেওয়ার প্রথম পদক্ষেপ নিন। ডেস্ক এখন পরিষ্কার। সংখ্যাগুলো এখন আপনার।',
    'story.ch6.cta': 'ঋণের প্রকৃত হিসাব শুরু করুন',
    'story.ch6.note': 'শুধু ফ্রন্টএন্ড ডেমো · উদাহরণমূলক নমুনা তথ্য · কোনো আসল লেনদেন নেই।',
    'story.calc.eyebrow': 'ঋণের প্রকৃত হিসাব', 'story.calc.title': 'ঋণটি আসলে কত খরচ করায়',
    'story.calc.borrowed': 'ঋণের পরিমাণ', 'story.calc.borrowedNote': 'হাতে নগদ যে টাকা পেয়েছেন',
    'story.calc.repay': 'মোট পরিশোধ', 'story.calc.repayNote': '৬ কিস্তি × ৳২,০০০',
    'story.calc.extra': 'অতিরিক্ত খরচ', 'story.calc.extraNote': 'মূলধনের ২০%, ৬০ দিনে',
    'story.calc.duration': 'ঋণের মেয়াদ', 'story.calc.durationNote': 'প্রতিদিন নগদ আদায়',
    'story.calc.flat': '৬০ দিনের ফ্ল্যাট খরচ',
    'story.calc.foot': 'বার্ষিক ফ্ল্যাট সমতুল্য ≈ ১২২% — সরল হিসাব, এটি APR নয়।',
    'story.risk.eyebrow': 'ঝুঁকি বিশ্লেষণ', 'story.risk.title': 'মাসিক নগদ প্রবাহ', 'story.risk.badge': 'নিয়মভিত্তিক',
    'story.risk.income': 'মাসিক আয়', 'story.risk.essentials': 'প্রয়োজনীয় খরচ',
    'story.risk.installments': 'ঋণের কিস্তি', 'story.risk.remaining': 'অবশিষ্ট ব্যালেন্স',
    'story.risk.pressure': 'পরিশোধের চাপ', 'story.risk.high': 'উচ্চ',
    'story.risk.note': 'উদাহরণমূলক নিয়মভিত্তিক মূল্যায়ন — এটি পূর্বাভাস, ক্রেডিট স্কোর বা অনুমোদনের সিদ্ধান্ত নয়।',
    'story.compare.eyebrow': 'মুক্তির পরিকল্পনা', 'story.compare.title': 'একই মূলধন, দুটি শর্ত',
    'story.compare.a': 'পথ A · বর্তমান অনানুষ্ঠানিক ঋণ', 'story.compare.a1': 'অতিরিক্ত খরচ',
    'story.compare.a2': 'মেয়াদ', 'story.compare.a3': 'কিস্তির ধরন', 'story.compare.a4': 'লিখিত প্রমাণ',
    'story.compare.b': 'পথ B · উদাহরণমূলক MFI / NGO', 'story.compare.b1': 'আনুমানিক খরচ',
    'story.compare.b3': 'কিস্তির ধরন', 'story.compare.b4': 'শর্ত',
    'story.compare.saveLabel': 'একই মেয়াদে উদাহরণমূলক পার্থক্য',
    'story.compare.foot': 'আনুমানিক পরিশোধ = ১০,০০০ + (১০,০০০ × ৪২.৫% × ৬০ ÷ ৩৬৫)। এটি প্রস্তাব বা অনুমোদন নয়।',
    'story.compare.days60': '৬০ দিন', 'story.compare.daily': 'দৈনিক ৳২০০', 'story.compare.none': 'নেই',
    'story.compare.weekly': 'সাপ্তাহিক, লিখিত', 'story.compare.fee': '১% ফি · যোগ্যতা যাচাই',
    'story.pass.title': 'ঋণ DM-LN-0001 · রহিম আহমেদ', 'story.pass.badge': 'লাইভ খাতা',
    'story.pass.loan': 'ঋণের পরিমাণ', 'story.pass.paid': 'পরিশোধিত', 'story.pass.remaining': 'বাকি',
    'story.pass.colNo': 'কিস্তি', 'story.pass.colDate': 'তারিখ', 'story.pass.colAmount': 'পরিমাণ', 'story.pass.colStatus': 'অবস্থা',
    'story.pass.paidWord': 'পরিশোধিত', 'story.pass.upcoming': 'আসন্ন', 'story.pass.progress': '৬টির মধ্যে ৩টি কিস্তি পরিশোধিত',
    'story.clarity.eyebrow': 'আর্থিক স্বচ্ছতা', 'story.clarity.title': 'সবকিছু নিজের জায়গায়', 'story.clarity.badge': 'গোছানো',
    'story.clarity.c1': 'প্রকৃত খরচ জানা', 'story.clarity.c2': 'ন্যায্য পথ', 'story.clarity.c3': 'পরিশোধিত কিস্তি',
    'story.clarity.f1': 'ঋণ বোঝা হয়েছে', 'story.clarity.f2': 'সময়সূচি দৃশ্যমান', 'story.clarity.f3': 'পরবর্তী পদক্ষেপ প্রস্তুত',
    'story.clarity.foot': 'একই মানুষ। একই ঋণ। ভিন্ন দৃষ্টি।',
    'story.end.eyebrow': 'গল্পটি ডেমো। টুলগুলো বাস্তব।', 'story.end.title': 'এটি ছিল একটি ঋণ। পরেরটি আপনার।',
    'story.end.sub': 'একই চারটি সংখ্যা, একই হিসাব আর একই খাতা এই গল্পের পেছনের লাইভ প্রোটোটাইপ চালায়।',
    'story.end.cta': 'লাইভ ডেমোতে ঢুকুন', 'story.end.cta2': 'ক্যালকুলেটর খুলুন',
    'common.demo': 'ডেমো', 'common.demoData': 'ডেমো ডেটা', 'common.sample': 'নমুনা', 'common.illustrative': 'উদাহরণস্বরূপ',
    'common.bdt': 'বিডিটি', 'common.days': 'দিন', 'common.viewAll': 'সব দেখুন', 'common.tryNow': 'এখনই দেখুন',
    'common.manage': 'পরিচালনা', 'common.search': 'খুঁজুন', 'common.refresh': 'রিফ্রেশ', 'common.all': 'সব',
    'common.cancel': 'বাতিল', 'common.confirm': 'নিশ্চিত করুন', 'common.close': 'বন্ধ', 'common.download': 'ডাউনলোড',
    'common.view': 'দেখুন', 'common.details': 'বিস্তারিত', 'common.receipt': 'রসিদ', 'common.viewReceipt': 'রসিদ দেখুন',
    'common.markPaid': 'পরিশোধিত করুন', 'common.amount': 'পরিমাণ', 'common.date': 'তারিখ', 'common.status': 'অবস্থা',
    'common.action': 'পদক্ষেপ', 'common.borrower': 'ঋণগ্রহীতা', 'common.loan': 'ঋণ', 'common.installment': 'কিস্তি',
    'common.dueDate': 'পরিশোধের তারিখ', 'common.total': 'মোট', 'common.id': 'আইডি', 'common.name': 'নাম',
    'common.income': 'মাসিক আয়', 'common.occupation': 'পেশা', 'common.risk': 'ঝুঁকি', 'common.progress': 'অগ্রগতি',
    'common.none': 'নেই', 'common.savings': 'সঞ্চয়', 'common.rate': 'বার্ষিক হার', 'common.partner': 'পার্টনার',
    'common.phone': 'ফোন', 'common.back': 'ফিরে যান', 'common.note': 'নোট', 'common.months': 'মাস', 'common.month': 'মাস',
    'common.loansUnit': 'ঋণ', 'common.newLoan': 'নতুন ঋণ', 'common.na': 'প্রযোজ্য নয়', 'common.of': 'এর মধ্যে',
    'calc.borrowed': 'ঋণের পরিমাণ', 'calc.repayment': 'মোট পরিশোধ', 'calc.extra': 'অতিরিক্ত খরচ',
    'calc.occupation': 'পেশা', 'calc.income': 'মাসিক আয় (টাকা)', 'calc.duration': 'ঋণের সময়কাল (দিন)',
    'calc.installment': 'কিস্তির পরিমাণ (টাকা)', 'calc.frequency': 'কিস্তির ধরন',
    'calc.conditions': 'অতিরিক্ত শর্ত / লুকানো চার্জ', 'calc.conditionsPh': 'যেমন: সাপ্তাহিক ১০০ টাকা কালেকশন ফি, হাতে দেওয়ার সময় ৫০০ টাকা কাটা, এনআইডি জমা রাখা',
    'calc.freqHint': 'মাসিক সমতুল্য', 'calc.submit': 'প্রকৃত খরচ হিসাব করুন',
    'calc.note': 'প্রদর্শিত হার নমুনা ঋণের জন্য উদাহরণস্বরূপ, নিয়ন্ত্রিত এপিআর নয়।',
    'calc.title': 'আপনার ঋণ আসলে কত খরচ করছে?', 'calc.sub': 'ঋণগ্রহণের সময় যে শর্তে ঋণ নিয়েছেন ঠিক সেভাবেই লিখুন। কোথাও কিছু পাঠানো হয় না।',
    'calc.sample': 'নমুনা ঋণ লোড করুন', 'calc.formTitle': 'ঋণের বিস্তারিত',
    'calc.emptyTitle': 'আপনার হিসাব এখানে দেখা যাবে', 'calc.emptySub': 'ফর্মটি পূরণ করে “প্রকৃত খরচ হিসাব করুন” চাপুন — অতিরিক্ত খরচ, আয়ের অনুপাত ও ঝুঁকি দেখুন।',
    'calc.edit': 'ঋণের তথ্য সম্পাদনা', 'calc.resTitle': 'আপনার প্রকৃত খরচ', 'calc.resSub': 'নমুনা ঋণ · উদাহরণস্বরূপ হিসাব',
    'calc.extraCost': 'ঋণগ্রহণের চেয়ে বেশি পরিশোধ', 'calc.breakdown': 'খরচের বিশ্লেষণ', 'calc.principal': 'মূল ঋণ',
    'calc.ratesTitle': 'উদাহরণস্বরূপ বার্ষিক খরচ', 'calc.flatRate': 'ফ্ল্যাট হার', 'calc.reducingRate': 'রিডিউসিং ব্যালেন্স',
    'calc.flatDef': 'অতিরিক্ত খরচ ÷ মূল ঋণ, বছরে রূপান্তরিত', 'calc.reducingDef': 'নমুনা ঋণের আনুমানিক সমতুল্য',
    'calc.sampleRate': '≈ ২২৬% / বছর', 'calc.rateDisclaimer': 'শুধু উদাহরণস্বরূপ। ফ্ল্যাট হার আর কার্যকর রিডিউসিং-ব্যালেন্স হার এক নয়; এই প্রোটোটাইপ নিয়ন্ত্রিত এপিআর হিসাব করে না।',
    'calc.noReducing': 'আপনার তথ্য নমুনা ঋণের সাথে মিলছে না, তাই শুধু ফ্ল্যাট হার দেখানো হচ্ছে। সঠিক রিডিউসিং-ব্যালেন্স (এপিআর) হিসাবের জন্য নিয়ন্ত্রিত গণনা ও পূর্ণ কিস্তি-সময়সূচি দরকার।',
    'calc.ratioTitle': 'পরিশোধের ভার', 'calc.ofIncome': 'মাসিক আয়ের', 'calc.monthlyEq': 'মাসিক সমতুল্য',
    'calc.installmentShare': 'কিস্তির অনুপাত', 'calc.riskTitle': 'ঝুঁকির সারসংক্ষেপ', 'calc.riskPressure': 'পরিশোধের চাপ',
    'calc.consistencyTitle': 'সামঞ্জস্য যাচাই', 'calc.consistencyMismatch': 'কিস্তিগুলোর মোট প্রায় {sum} টাকা, কিন্তু নির্ধারিত পরিশোধ {total} টাকা। পার্থক্যের ব্যাখ্যা লিখিতভাবে নিন।',
    'calc.consistencyMatch': 'কিস্তির হিসাব নির্ধারিত মোট পরিশোধের সাথে মিলছে।',
    'calc.seeRisk': 'পূর্ণ ঝুঁকি বিশ্লেষণ', 'calc.seeEscape': 'ন্যায্য বিকল্প তুলনা করুন', 'calc.calculating': 'হিসাব চলছে…',
    'calc.done': 'প্রকৃত খরচ হিসাব হয়েছে', 'calc.doneBody': 'অতিরিক্ত খরচ: {amount}। ঝুঁকি: {risk}।',
    'calc.fixErrors': 'চিহ্নিত ঘরগুলো ঠিক করুন।',
    'calc.err.required': 'এই ঘরটি পূরণ করুন।', 'calc.err.positive': 'শূন্যের চেয়ে বড় সংখ্যা দিন।',
    'calc.err.total': 'মোট পরিশোধ ঋণের চেয়ে কম হতে পারে না।',
    'calc.err.days': 'সময়কাল ১ থেকে ৩,৬৫০ দিনের মধ্যে হতে হবে।',
    'calc.err.installment': 'কিস্তির পরিমাণ শূন্যের চেয়ে বেশি হতে হবে।',
    'risk.pressure': 'পরিশোধের চাপ', 'risk.high': 'উচ্চ', 'risk.title': 'এই পরিশোধ কতটা ভারী?',
    'risk.sub': 'স্বচ্ছ, নিয়মভিত্তিক পরিশোধ-চাপের অনুকরণ।',
    'risk.demo': 'ডেমো ঝুঁকি মূল্যায়ন — নমুনা তথ্য', 'risk.pressureLabel': 'পরিশোধের চাপ',
    'risk.note': 'এটি ঋণ সিদ্ধান্ত, ক্রেডিট স্কোর বা আর্থিক পরামর্শ নয়।', 'risk.indicators': 'ঝুঁকির সূচক',
    'risk.observations': 'যা দেখা গেল', 'risk.next': 'পরবর্তী পদক্ষেপ', 'risk.cta': 'ন্যায্য বিকল্প তুলনা করুন',
    'risk.cat.severe': 'তীব্র', 'risk.cat.high': 'উচ্চ', 'risk.cat.moderate': 'মধ্যম', 'risk.cat.low': 'নিম্ন',
    'risk.basisSample': 'নিয়মভিত্তিক · নমুনা ঋণ', 'risk.basisCustom': 'নিয়মভিত্তিক · আপনার তথ্য', 'risk.scoreWord': 'চাপের স্কোর',
    'risk.ind.income': 'আয়ের সাথে কিস্তি', 'risk.ind.extra': 'মূল ঋণের সাথে অতিরিক্ত', 'risk.ind.term': 'সময়কাল', 'risk.ind.flex': 'পরিশোধের নমনীয়তা',
    'risk.sev.low': 'কম', 'risk.sev.mid': 'লক্ষ্য রাখুন', 'risk.sev.high': 'উচ্চ',
    'risk.obs.ratio': 'কিস্তি আপনার মাসিক আয়ের প্রায় {pct}% ({amount} টাকা প্রতি মাসে)।',
    'risk.obs.short': 'পরিশোধের সময়কাল খুবই কম ({days} দিন) — অসুস্থতা, আবহাওয়া বা বাজারের ধাক্কায় সুযোগ কম।',
    'risk.obs.daily': 'প্রতিদিন কালেকশন মানে প্রতিদিন নগদ হাতে থাকতে হবে — একদিন বাদ পড়লে জরিমানা দ্রুত বাড়ে।',
    'risk.obs.extra': 'আপনি ঋণের চেয়ে {extra} টাকা বেশি পরিশোধ করছেন — মূল ঋণের {pct}%।',
    'risk.obs.conditions': 'আপনার নোটে অতিরিক্ত শর্ত বা চার্জের কথা আছে। চুক্তির আগে প্রতিটি চার্জ লিখিত কিস্তি-সময়সূচিতে নিন।',
    'risk.obs.consistency': 'কিস্তির হিসাব নির্ধারিত মোট পরিশোধের সাথে মিলছে না। লিখিতভাবে মিলিয়ে নিতে বলুন।',
    'risk.obs.income': 'নির্ভরযোগ্য আয়ের তথ্য না থাকায় আয়-চাপের সূচক হিসাব করা হয়নি।',
    'risk.obs.low': 'এই পরিকল্পনা তুলনামূলক সহনীয়, তবু প্রতিটি পেমেন্টের লিখিত রেকর্ড রাখুন।',
    'risk.step.1': 'নতুন ঋণ নেওয়ার আগে উত্তরণ পরিকল্পনায় দুই-তিনটি এমএফআই/এনজিও পরিকল্পনা তুলনা করুন।',
    'risk.step.2': 'বর্তমান ঋণদাতার কাছে মূল ঋণ, চার্জ ও প্রতিটি তারিখসহ লিখিত সময়সূচি চান।',
    'risk.step.3': 'এই কিস্তি দিতে অন্য ঋণদাতার কাছে ঋণ নেওয়া এড়িয়ে চলুন — এতে ফাঁদ গভীর হয়।',
    'risk.step.4': 'প্রতিটি পেমেন্ট ঋণ খাতায় রাখুন এবং অফিসারকে শেয়ার্ড খাতায় লিখতে বলুন।',
    'risk.flag': 'মনোযোগ প্রয়োজন', 'risk.flagLow': 'সহনীয়', 'risk.flagMid': 'সতর্ক থাকুন',
    'esc.title': 'ন্যায্য ঋণ খুঁজুন।', 'esc.sub': 'আপনার দাদন ঋণের সাথে নমুনা এমএফআই/এনজিও পরিকল্পনার তুলনা। নমুনা তথ্য — প্রকৃত প্রস্তাব নয়।',
    'esc.demo': 'সব পার্টনারের নাম, হার ও সঞ্চয় উদাহরণস্বরূপ', 'esc.compare': 'পাশাপাশি তুলনা',
    'esc.graphTitle': 'প্রতিটি হারে ঋণের বাড়তি খরচ', 'esc.graphSub': 'প্রতিটি বার্ষিক হারে দিনে দিনে যে বাড়তি খরচ যোগ হয়। প্রতিটি হারের নিজস্ব রং — লাইনটি আলাদা করতে হারে ট্যাপ করুন।',
    'esc.graphBadge': 'উদাহরণস্বরূপ', 'esc.graphTotal': 'মোট',
    'esc.tipDay': 'দিন {day}', 'esc.tipCols': 'অতিরিক্ত · মোট',
    'esc.term': 'আপনার {days} দিনের ঋণের ভিত্তিতে', 'esc.howCalc': 'এই সঞ্চয় কীভাবে হিসাব করা হয়',
    'esc.howCalcBody': 'আনুমানিক পরিশোধ = মূল ঋণ + (মূল ঋণ × বার্ষিক হার × দিন ÷ ৩৬৫), নিকটতম ১০ টাকায়। সঞ্চয় = আপনার দাদনের মোট পরিশোধ − আনুমানিক পরিশোধ। বাস্তব এমএফআই শর্তে প্রসেসিং ফি, সার্ভিস চার্জ, সঞ্চয় ও যোগ্যতা যাচাই থাকে যা এখানে নেই।',
    'esc.best': 'সর্বোচ্চ সঞ্চয়', 'esc.referMe': 'রেফার করুন', 'esc.viewDetails': 'বিস্তারিত দেখুন',
    'esc.estimated': 'আনুমানিক', 'esc.estRepay': 'আনুমানিক পরিশোধ', 'esc.estSavings': 'আনুমানিক সঞ্চয়', 'esc.termDays': 'সময়কাল',
    'esc.loanInfo': 'ঋণের তথ্য', 'esc.partner': 'পার্টনার', 'esc.type': 'ধরন', 'esc.rate': 'বার্ষিক হার',
    'esc.repay': 'আনুমানিক পরিশোধ', 'esc.savings': 'আনুমানিক সঞ্চয়', 'esc.action': 'পদক্ষেপ', 'esc.informalRow': 'আপনার দাদন ঋণ (বর্তমান)',
    'esc.consentTitle': 'রেফারেল নিশ্চিত করুন', 'esc.consentQ': 'এই নির্বাচিত এমএফআই পার্টনারের সাথে আপনার ঋণের তথ্য শেয়ার করতে সম্মত আছেন?',
    'esc.consentNote': 'এটি ডেমো। কোথাও কিছু পাঠানো হয় না — রেফারেল শুধু এই ব্রাউজারে জমা হয় এবং এমএফআই ডেমো পোর্টালে দেখা যায়।',
    'esc.consentShare': 'যা শেয়ার হবে', 'esc.consentConfirm': 'রেফারেল নিশ্চিত করুন', 'esc.consentCancel': 'বাতিল',
    'esc.consentCheck': 'ফলোআপ কলের জন্য এই ঋণ সারসংক্ষেপ শেয়ার করতে সম্মত আছি।',
    'esc.consentRequired': 'চালিয়ে যেতে সম্মতির ঘরে টিক দিন।',
    'esc.referralBody': 'রেফারেল {id} স্থানীয়ভাবে তৈরি হয়েছে এবং এমএফআই ডেমো পোর্টালে দেখা যাচ্ছে।',
    'esc.detailsNote': 'উদাহরণস্বরূপ পার্টনার পরিকল্পনা। এটি ঋণ প্রস্তাব, কোট বা অনুমোদন নয়।',
    'esc.borrower': 'ঋণগ্রহীতা', 'esc.informalTotal': 'দাদনের মোট পরিশোধ', 'esc.notOffer': 'নমুনা পার্টনার তথ্য',
    'esc.why': 'কেন এটি ন্যায্য', 'esc.whyBody': 'একই {days} দিনের মেয়াদে কম বার্ষিক খরচে আপনার পরিশোধ প্রায় {save} টাকা কমতে পারে।',
    'ref.title': 'আপনার রেফারেল ইতিহাস', 'ref.sub': 'প্রতিটি রেফারেল স্থানীয় ডেমো রেকর্ড। কোনো পার্টনারের কাছে কিছু পাঠানো হয় না।',
    'ref.new': 'তুলনা ও রেফার', 'ref.empty': 'এখনো কোনো রেফারেল নেই', 'ref.emptySub': 'পার্টনার পরিকল্পনা তুলনা করে প্রথম সম্মতিভিত্তিক রেফারেল পাঠান।',
    'ref.count': 'এই ডিভাইসে রেফারেল', 'ref.consentOn': 'সম্মতি দেওয়া হয়েছে', 'ref.view': 'দেখুন',
    'rk.title': 'ডিজিটাল ঋণ খাতা', 'rk.sub': 'এমএফআই পোর্টালের সাথে শেয়ার করা। অফিসার পেমেন্ট লিখলে এখানে দেখা যায়।',
    'rk.statement': 'মাসিক বিবরণী', 'rk.loanAmount': 'ঋণের পরিমাণ', 'rk.totalPayable': 'মোট পরিশোধযোগ্য', 'rk.paid': 'মোট পরিশোধিত',
    'rk.remaining': 'বাকি ব্যালেন্স', 'rk.progress': 'পরিশোধের অগ্রগতি', 'rk.schedule': 'কিস্তির সময়সূচি', 'rk.demo': 'ডেমো খাতা',
    'rk.totalInstallments': 'মোট কিস্তি', 'rk.paidCount': 'পরিশোধিত', 'rk.dueCount': 'বাকি', 'rk.upcomingCount': 'আসন্ন', 'rk.overdueCount': 'মেয়াদোত্তীর্ণ',
    'rk.progressLabel': '{total} কিস্তির মধ্যে {paid} পরিশোধিত · {pct}%', 'rk.paidOn': 'পরিশোধ হয়েছে', 'rk.action': 'পদক্ষেপ',
    'rk.details': 'পেমেন্টের বিবরণ', 'rk.receipt': 'রসিদ', 'rk.noLoans': 'এখনো কোনো ঋণ হিসাব নেই',
    'rk.noLoansSub': 'এমএফআই ডেমো পোর্টাল থেকে অফিসার ঋণ হিসাব তৈরি করতে পারেন — এখানে সঙ্গে সঙ্গে দেখা যাবে।',
    'rk.statementTitle': 'মাসিক বিবরণী', 'rk.installments': 'কিস্তি', 'rk.dueAmt': 'বাকি', 'rk.paidAmt': 'পরিশোধিত',
    'rk.statementNote': 'আপনার স্থানীয় ঋণ খাতা থেকে তৈরি ডেমো বিবরণী। ব্যাংক বা এমএফআই বিবরণী নয়।',
    'rk.onlyMfi': 'শুধু এমএফআই ডেমো রোল কিস্তি পরিশোধিত করতে পারে। উপরের বার থেকে রোল বদলে দেখুন।',
    'rk.downloadReceipt': 'পিডিএফ রসিদ ডাউনলোড', 'rk.paymentDetails': 'পেমেন্টের বিবরণ', 'rk.method': 'মাধ্যম',
    'rk.notice': 'ঋণগ্রহীতার ভিউ শুধু পড়ার জন্য। পেমেন্ট এমএফআই অফিসার লিখেন।', 'rk.status': 'অবস্থা',
    'rk.selectLoan': 'ঋণ হিসাব বাছাই করুন', 'rk.loanId': 'ঋণ আইডি', 'rk.borrowerId': 'ঋণগ্রহীতা আইডি',
    'auth.hero': 'এক খাতা।<br />দুই প্রবেশপথ।', 'auth.herosub': 'ডেমো অ্যাকাউন্টে লগইন করুন, অথবা যেকোনো রোল হিসেবে পুরো ঋণগ্রহীতা-থেকে-এমএফআই যাত্রা দেখুন।',
    'auth.list1': 'নমুনা ঋণগ্রহীতা প্রোফাইল আগেই আছে', 'auth.list2': 'দুই পোর্টাল মিলে একটাই খাতা', 'auth.list3': 'কোনো প্রকৃত ক্রেডেনশিয়াল বা ব্যাকএন্ড নেই',
    'auth.quote': '“জানতাম ১০,০০০ টাকার ঋণে ১২,০০০ দিতে হয়। জানতাম না বছরে এর মানে কী।”', 'auth.quoteBy': '— নমুনা ঋণগ্রহীতা প্রোফাইল, ঢাকা',
    'auth.signin': 'লগইন', 'auth.register': 'নিবন্ধন', 'auth.welcome': 'আবার স্বাগতম', 'auth.welcomesub': 'আপনার অ্যাকাউন্টে লগইন করুন, অথবা নিচের ডেমো লগইন ব্যবহার করুন।',
    'auth.errRate': 'অনেকবার চেষ্টা হয়েছে। কয়েক মিনিট পর আবার চেষ্টা করুন।',
    'auth.errServer': 'সার্ভার সাড়া দেয়নি। সার্ভার চালু আছে কিনা দেখে আবার চেষ্টা করুন।',
    'auth.errSession': 'আপনার সেশন শেষ হয়েছে। আবার লগইন করুন।',
    'auth.errSync': 'এই ভূমিকার জন্য এই পরিবর্তন অনুমোদিত নয়।',
    'auth.roleFixed': 'এই অ্যাকাউন্ট নিবন্ধিত ভূমিকায় নির্ধারিত।',
    'auth.errUser': '৩–২৪ অক্ষর, সংখ্যা, ডট, ড্যাশ বা আন্ডারস্কোর ব্যবহার করুন।',
    'auth.errPass8': 'কমপক্ষে ৮ অক্ষরের পাসওয়ার্ড দিন।',
    'auth.errTaken': 'এই ইউজারনেম আগেই নেওয়া হয়েছে।',
    'auth.accountType': 'অ্যাকাউন্টের ধরন',
    'auth.creating': 'অ্যাকাউন্ট তৈরি হচ্ছে…',
    'auth.username': 'ইউজারনেম', 'auth.password': 'পাসওয়ার্ড', 'auth.submit': 'লগইন', 'auth.tryDemo': 'অথবা সরাসরি ঢুকে পড়ুন:',
    'auth.bdemo': 'ঋণগ্রহীতা ডেমো', 'auth.mdemo': 'এমএফআই ডেমো',
    'auth.note': 'ডেমো লগইন: borrower / demo123 · mfi / demo123। শুধু প্রদর্শনের জন্য — প্রকৃত অথেন্টিকেশন নয়।',
    'auth.regTitle': 'ডেমো ঋণগ্রহীতা তৈরি করুন', 'auth.regSub': 'শুধু এই ব্রাউজারে সংরক্ষিত। কোনো ইমেইল বা পাসওয়ার্ড কোথাও পাঠানো হয় না।',
    'auth.name': 'পুরো নাম', 'auth.phone': 'ফোন (ঐচ্ছিক)', 'auth.createAccount': 'ডেমো অ্যাকাউন্ট তৈরি',
    'auth.regNote': 'রেজিস্ট্রেশন এই ডিভাইসের ডেমো ঋণগ্রহীতার প্রোফাইল প্রতিস্থাপন করে।', 'auth.back': 'হোমপেজে ফিরে যান',
    'side.borrowerPortal': 'ঋণগ্রহীতা পোর্টাল', 'side.menu': 'মেনু', 'side.overview': 'সারসংক্ষেপ', 'side.checkLoan': 'আমার ঋণ দেখুন',
    'side.reality': 'ঋণের প্রকৃত হিসাব', 'side.risk': 'ঝুঁকি বিশ্লেষণ', 'side.escape': 'উত্তরণ পরিকল্পনা', 'side.records': 'রেকর্ড',
    'side.referrals': 'আমার রেফারেল', 'side.rinkhata': 'ঋণ খাতা', 'side.settings': 'সেটিংস', 'side.logout': 'লগআউট',
    'side.mfiPortal': 'এমএফআই / এনজিও পোর্টাল', 'side.borrowers': 'ঋণগ্রহীতা', 'side.leads': 'রেফারেল লিড', 'side.accounts': 'হিসাব',
    'side.loans': 'ঋণ হিসাব', 'side.installments': 'কিস্তি ব্যবস্থাপনা', 'side.payments': 'পেমেন্ট রেকর্ড',
    'side.supervision': 'তদারকি', 'side.alerts': 'ঝুঁকি সতর্কতা', 'side.reports': 'রিপোর্ট',
    'role.borrower': 'ঋণগ্রহীতা', 'role.mfi': 'এমএফআই',
    'mfi.sample': 'নমুনা', 'mfi.officer': 'বিকাশ মাইক্রোফাইন্যান্স', 'mfi.officerRole': 'মাঠ কর্মকর্তা · ডেমো',
    'auth.err': 'ডেমো ক্রেডেনশিয়াল মেলেনি। borrower / demo123 অথবা mfi / demo123 ব্যবহার করুন।',
    'auth.errEmpty': 'ডেমো ইউজারনেম ও পাসওয়ার্ড দিন।', 'auth.errPass': 'ডেমো পাসওয়ার্ড দেখুন।',
    'bdash.hi': 'হ্যালো', 'bdash.sub': 'আপনার চলমান ঋণের সৎ চিত্র এখানে।', 'bdash.check': 'আমার ঋণ দেখুন',
    'bdash.informalLoan': 'দাদন ঋণ (নমুনা)', 'bdash.over60': '{days} দিনে, {freq} কালেকশন',
    'bdash.extraFoot': 'ঋণের {pct}%', 'bdash.riskCard': 'পরিশোধের ঝুঁকি', 'bdash.score': 'চাপের স্কোর',
    'bdash.chartTitle': 'ঋণের সারসংক্ষেপ', 'bdash.chartSub': 'ঋণ বনাম মোট পরিশোধ বনাম এখন পর্যন্ত পরিশোধিত',
    'bdash.health': 'আর্থিক অবস্থা', 'bdash.healthSub': 'পরিশোধের ভার, মেয়াদ ও অতিরিক্ত খরচ থেকে অনুকরণকৃত।',
    'bdash.upcoming': 'আসন্ন কিস্তি', 'bdash.upcomingSub': 'আপনার ঋণ খাতার ঋণ হিসাব থেকে',
    'bdash.referral': 'রেফারেল অবস্থা', 'bdash.activity': 'সাম্প্রতিক কার্যক্রম',
    'bdash.borrowedLabel': 'ঋণ', 'bdash.repayLabel': 'পরিশোধযোগ্য', 'bdash.paidLabel': 'পরিশোধিত', 'bdash.remainingLabel': 'বাকি',
    'bdash.healthRatio': 'কিস্তির ভার', 'bdash.healthExtra': 'অতিরিক্ত খরচ', 'bdash.healthTerm': 'মেয়াদ',
    'bdash.noReferral': 'এখনো রেফারেল পাঠানো হয়নি। প্রস্তুত হলে এমএফআই পার্টনার তুলনা করে পাঠান।',
    'bdash.sendReferral': 'ন্যায্য ঋণ খুঁজুন', 'bdash.noUpcoming': 'এখনো কোনো কিস্তি নেই।',
    'bdash.viewLoan': 'ঋণ খাতা খুলুন', 'bdash.healthBadge': 'স্বাস্থ্য স্কোর',
    'mdash.title': 'পোর্টফোলিও সারসংক্ষেপ', 'mdash.sub': '১২০ জন ঋণগ্রহীতার নমুনা পোর্টফোলিও এবং এই ডিভাইসের স্থানীয় ডেমো খাতা।',
    'mdash.badge': 'নমুনা তথ্য · ডেমো', 'mdash.newLoan': 'নতুন ঋণ হিসাব', 'mdash.borrowers': 'মোট ঋণগ্রহীতা',
    'mdash.borrowersFoot': 'ডেমো খাতায় ৮ জন', 'mdash.activeLoans': 'সক্রিয় ঋণ', 'mdash.loansFoot': 'ডেমো খাতায় {n} টি',
    'mdash.pendingRefs': 'অপেক্ষমাণ রেফারেল', 'mdash.pendingFoot': 'আপনার ডেমো লিডসহ', 'mdash.overdue': 'মেয়াদোত্তীর্ণ কিস্তি',
    'mdash.overdueFoot': 'মাঠে ফলোআপ দরকার', 'mdash.collection': 'মাসিক আদায়', 'mdash.collectionSub': '২০২৬ সালে হাজার টাকায় নমুনা আদায়',
    'mdash.kbdt': "'০০০ টাকা", 'mdash.collected': 'আদায়', 'mdash.target': 'লক্ষ্য', 'mdash.distribution': 'ঋণ বিতরণ',
    'mdash.recentLeads': 'সাম্প্রতিক রেফারেল লিড', 'mdash.upcoming': 'আসন্ন পরিশোধ', 'mdash.alerts': 'মেয়াদোত্তীর্ণ সতর্কতা',
    'mdash.loansUnit': 'ঋণ',
    'mb.title': 'ঋণগ্রহীতা তালিকা', 'mb.sub': 'ডেমো খাতার সদস্যরা, যার মধ্যে ঋণগ্রহীতা পোর্টাল থেকে সম্পাদনযোগ্য প্রোফাইলও আছে।',
    'mb.note': 'মোট ১২০ জন ঋণগ্রহীতা নমুনা তথ্য; উপরের সারিগুলো স্থানীয় ডেমো খাতা।',
    'ml.title': 'সম্মতিভিত্তিক রেফারেল লিড', 'ml.sub': 'ঋণগ্রহীতা উত্তরণ পরিকল্পনা থেকে শেয়ার নিশ্চিত করলে তৈরি হয়।',
    'ml.empty': 'এখনো কোনো লিড নেই', 'ml.emptySub': 'ঋণগ্রহীতা হিসেবে ঢুকে উত্তরণ পরিকল্পনা থেকে রেফারেল পাঠান। সঙ্গে সঙ্গে এখানে দেখা যাবে।',
    'ml.switch': 'ঋণগ্রহীতা ডেমোতে যান', 'ml.contact': 'যোগাযোগ হয়েছে', 'ml.createLoan': 'ঋণ তৈরি',
    'ml.leadTitle': 'রেফারেল লিড', 'ml.consent': '{date} তারিখে সম্মতি নেওয়া হয়েছে', 'ml.prefill': 'ঋণ ফর্মে ঋণগ্রহীতার তথ্য আগেই বসানো হয়েছে।',
    'mln.title': 'ঋণ হিসাব তৈরি ও ব্যবস্থাপনা', 'mln.sub': 'নতুন ঋণ হিসাব সঙ্গে সঙ্গে ঋণগ্রহীতার ঋণ খাতায় দেখা যায়।',
    'mln.formTitle': 'নতুন ঋণ হিসাব', 'mln.borrowerId': 'ঋণগ্রহীতা আইডি', 'mln.amount': 'ঋণের পরিমাণ (টাকা)',
    'mln.total': 'মোট পরিশোধ (টাকা)', 'mln.count': 'কিস্তির সংখ্যা', 'mln.installment': 'কিস্তির পরিমাণ (টাকা)',
    'mln.frequency': 'কিস্তির ধরন', 'mln.firstDue': 'প্রথম পরিশোধের তারিখ', 'mln.submit': 'ঋণ হিসাব তৈরি করুন',
    'mln.note': 'কিস্তির পরিমাণ স্বয়ংক্রিয়ভাবে তৈরি হয়, ভগ্নাংশের বাকিটা শেষ কিস্তিতে যোগ হয়।',
    'mln.list': 'ডেমো ঋণ হিসাব', 'mln.err.borrower': 'একজন ঋণগ্রহীতা বাছাই করুন।', 'mln.err.amount': 'ঋণ কমপক্ষে ৫০০ টাকা হতে হবে।',
    'mln.err.total': 'মোট পরিশোধ ঋণের চেয়ে কম হতে পারে না।', 'mln.err.count': '১ থেকে ৬০ কিস্তি দিন।',
    'mln.err.date': 'সঠিক প্রথম পরিশোধের তারিখ দিন।', 'mln.err.installment': 'কিস্তির পরিমাণ শূন্যের বেশি হতে হবে।',
    'mln.schedule': 'সময়সূচি', 'mln.created': 'ঋণ হিসাব তৈরি হয়েছে', 'mln.createdBody': 'ঋণ {id} ({name}) এখন ঋণ খাতায় দেখা যাচ্ছে।',
    'mln.viewSchedule': 'সময়সূচি দেখুন', 'mln.scheduleTitle': 'পরিশোধের সময়সূচি', 'mln.empty': 'ডেমো খাতায় কোনো ঋণ হিসাব নেই।',
    'mi.title': 'লাইভ কালেকশন ডেমো', 'mi.sub': 'একটি কিস্তি পরিশোধিত করুন — ঋণগ্রহীতার ঋণ খাতায় সঙ্গে সঙ্গে আপডেট হবে।',
    'mi.demo': 'শুধু এমএফআই অফিসার · ডেমো খাতা', 'mi.search': 'ঋণগ্রহীতা বা ঋণ আইডি খুঁজুন',
    'mi.note': 'এখানে লেখা পেমেন্ট ডেমো রেফারেন্স তৈরি করে এবং পিডিএফ রসিদে ডাউনলোড করা যায়। প্রকৃত অর্থ লেনদেন হয় না।',
    'mi.count': 'ডেমো খাতায় {n} কিস্তি', 'mi.noMatch': 'এই ফিল্টারে কোনো কিস্তি নেই।',
    'mp.title': 'আদায়ের রেকর্ড', 'mp.sub': 'প্রতিটি অনুকরণকৃত পেমেন্ট, ডেমো রেফারেন্স ও ডাউনলোডযোগ্য রসিদসহ।',
    'mp.empty': 'এখনো কোনো পেমেন্ট নেই।',
    'ma.title': 'মাঠ ফলোআপ তালিকা', 'ma.sub': 'নমুনা পোর্টফোলিও ও ডেমো খাতা থেকে অনুকরণকৃত সতর্কতা।',
    'ma.demo': 'ডেমো ঝুঁকি মূল্যায়ন — নমুনা তথ্য', 'ma.empty': 'ডেমো খাতায় কোনো মেয়াদোত্তীর্ণ কিস্তি নেই।',
    'ma.samplePortfolio': 'নমুনা পোর্টফোলিও', 'ma.demoLedger': 'ডেমো খাতা',
    'mr.title': 'পোর্টফোলিও রিপোর্ট', 'mr.sub': 'স্থানীয় ডেমো খাতার সংখ্যাসহ নমুনা পোর্টফোলিও সূচক।',
    'mr.print': 'রিপোর্ট প্রিন্ট / সেভ', 'mr.disbursed': 'বিতরণ (নমুনা)', 'mr.disbursedFoot': '৮৫ সক্রিয় ঋণ',
    'mr.collected': 'আদায় (নমুনা)', 'mr.collectedFoot': 'প্রত্যাশার ৮১%', 'mr.par': 'পোর্টফোলিও ঝুঁকিতে',
    'mr.parFoot': '৩০+ দিন মেয়াদোত্তীর্ণ', 'mr.recovery': 'আদায়ের হার', 'mr.recoveryFoot': 'গত ৬ মাস',
    'mr.trend': 'আদায়ের প্রবণতা', 'mr.local': 'স্থানীয় ডেমো খাতা', 'mr.breakdown': 'পণ্যভিত্তিক বিশ্লেষণ',
    'mr.empty': 'এখনো কোনো স্থানীয় ঋণ হিসাব নেই।',
    'ms.title': 'অফিসার সেটিংস', 'ms.sub': 'শাখা প্রোফাইল নমুনা তথ্য। পছন্দ এই ব্রাউজারে প্রযোজ্য।',
    'ms.branch': 'শাখা প্রোফাইল', 'ms.org': 'প্রতিষ্ঠান', 'ms.officer': 'মাঠ কর্মকর্তা', 'ms.branchName': 'শাখা',
    'ms.code': 'পার্টনার কোড', 'ms.note': 'ঋণগ্রহীতার উত্তরণ পরিকল্পনায় ব্যবহৃত তিনটি নমুনা পার্টনারের মধ্যে পার্টনার এ।',
    'ms.dataSub': 'রিসেট করলে ডেমোতে তৈরি পেমেন্ট, রেফারেল ও ঋণ হিসাব মুছে যাবে।',
    'set.title': 'প্রোফাইল ও পছন্দ', 'set.sub': 'এই ব্রাউজারে স্থানীয়ভাবে জমা থাকে। প্রোফাইল বদলালে এমএফআই তালিকাও আপডেট হয়।',
    'set.profile': 'ঋণগ্রহীতা প্রোফাইল', 'set.save': 'প্রোফাইল সেভ', 'set.prefs': 'পছন্দ', 'set.language': 'ভাষা',
    'set.languageSub': 'দুই পোর্টালে প্রযোজ্য।', 'set.role': 'সক্রিয় ডেমো রোল', 'set.roleSub': 'লগআউট ছাড়াই বদলান।',
    'set.data': 'ডেমো ডেটা', 'set.dataSub': 'রিসেট করলে সব রেকর্ড — ঋণ, পেমেন্ট, রেফারেল ও প্রোফাইল — মূল নমুনায় ফিরে যায়।',
    'set.reset': 'ডেমো ডেটা রিসেট', 'set.resetTitle': 'ডেমো ডেটা রিসেট করবেন?', 'set.resetBody': 'এই ডিভাইসে তৈরি সব ঋণ, পেমেন্ট, রেফারেল ও প্রোফাইল পরিবর্তন মুছে মূল নমুনা ডেটা ফিরে আসবে। এটি ফেরানো যাবে না।',
    'set.saved': 'প্রোফাইল সেভ হয়েছে', 'set.savedBody': 'আপনার তথ্য দুই পোর্টালে আপডেট হয়েছে।',
    'feat.eyebrow': 'ঋণগ্রহীতার জন্য', 'feat.title': 'চারটি যন্ত্র। এক পরিষ্কার আর্থিক চিত্র।',
    'feat.sub': 'সব সংখ্যা নমুনা তথ্য — কিন্তু প্রতিটি কাজ সত্যিই ঘটে, পুরোটাই আপনার ব্রাউজারে।',
    'feat.1t': 'ঋণের প্রকৃত হিসাব', 'feat.1d': 'আপনার দাদন ঋণের প্রকৃত খরচ বুঝুন।',
    'feat.2t': 'ঝুঁকি বিশ্লেষণ', 'feat.2d': 'পরিশোধের চাপ ও আর্থিক ঝুঁকি চিহ্নিত করুন।',
    'feat.3t': 'উত্তরণ পরিকল্পনা', 'feat.3d': 'ন্যায্য এমএফআই/এনজিও বিকল্প তুলনা করুন।',
    'feat.4t': 'ঋণ খাতা', 'feat.4d': 'ডিজিটাল ঋণ খাতায় প্রতিটি কিস্তি ট্র্যাক করুন।',
    'how.eyebrow': 'যাত্রা', 'how.title': 'অস্পষ্ট ঋণ থেকে ন্যায্য পরিকল্পনা',
    'how.sub': 'ছয় ধাপ, কাগজপত্র নেই, শাখায় যেতে হবে না। পুরো প্রক্রিয়া এই ডেমোতে কাজ করে।',
    'how.1t': 'ঋণের তথ্য দিন', 'how.1d': 'কত নিয়েছেন, কত ফেরত দেবেন এবং কত ঘন ঘন — লিখুন।',
    'how.2t': 'প্রকৃত খরচ হিসাব', 'how.2d': 'অতিরিক্ত খরচ, আয়ের অনুপাত ও নমুনা বার্ষিক হার দেখুন।',
    'how.3t': 'ঝুঁকি বিশ্লেষণ', 'how.3d': 'স্বচ্ছ নিয়মভিত্তিক চাপের স্কোর — ঋণ সিদ্ধান্ত নয়।',
    'how.4t': 'এমএফআই তুলনা', 'how.4d': 'আনুমানিক সঞ্চয়সহ নমুনা এমএফআই/এনজিও পরিকল্পনা পাশাপাশি।',
    'how.5t': 'রেফারেল পাঠান', 'how.5d': 'স্পষ্ট সম্মতিতে একজন পার্টনারের সাথে ঋণের সারসংক্ষেপ শেয়ার করুন।',
    'how.6t': 'পরিশোধ ট্র্যাক', 'how.6d': 'অফিসার কিস্তি পরিশোধিত করলে ঋণ খাতা সঙ্গে সঙ্গে আপডেট হয়।',
    'lp.eyebrow': 'এমএফআই / এনজিও পার্টনার', 'lp.title': 'উদাহরণস্বরূপ পরিকল্পনা, ঋণ প্রস্তাব নয়',
    'lp.sub': 'এই প্রোটোটাইপে তুলনার জন্য নমুনা পার্টনার। নাম, হার ও সঞ্চয় শুধু উদাহরণ।',
    'lp.view': 'তুলনা দেখুন', 'lp.usd': 'উদাহরণস্বরূপ বার্ষিক হার',
    'portals.eyebrow': 'দুই পোর্টাল · এক খাতা', 'portals.title': 'যাত্রার দুই দিক দেখুন',
    'portals.sub': 'যেকোনো সময় রোল বদলান। ঋণগ্রহীতা ও এমএফআই পোর্টাল একই ব্রাউজার স্টোরেজ পড়ে ও লেখে।',
    'portals.bt': 'ঋণগ্রহীতা পোর্টাল', 'portals.bd': 'প্রকৃত খরচ দেখুন, ঝুঁকি পড়ুন, পার্টনার তুলনা করুন, রেফারেল পাঠান এবং ঋণ খাতায় প্রতিটি কিস্তি দেখুন।',
    'portals.bcta': 'ঋণগ্রহীতা ডেমোতে ঢুকুন', 'portals.mt': 'এমএফআই / এনজিও পোর্টাল',
    'portals.md': 'রেফারেল লিড দেখুন, ঋণ হিসাব তৈরি করুন, কিস্তি পরিশোধিত করুন এবং শেয়ার্ড খাতার আপডেট দেখুন।',
    'portals.mcta': 'এমএফআই ডেমোতে ঢুকুন',
    'about.eyebrow': 'দাদন মুক্তি সম্পর্কে', 'about.title': 'ঋণের ফাঁদ থেকে বেরোনোর বিনামূল্যে, বাংলা-প্রথম পথ',
    'about.p1': 'দাদন মুক্তি একটি প্রোটোটাইপ আর্থিক অন্তর্ভুক্তি প্ল্যাটফর্ম, তাদের জন্য যারা প্রকৃত খরচ না জেনে দাদন নেন — প্রায়ই দৈনিক কিস্তিতে। এটি জটিল পরিশোধ পরিকল্পনাকে পরিষ্কার, তুলনাযোগ্য চিত্রে বদলে দেয়।',
    'about.p2': 'প্রোটোটাইপে ঋণগ্রহীতা অ্যাপ ও শেয়ার্ড এমএফআই/এনজিও খাতা একসাথে, তাই রেফারেল, ঋণ হিসাব ও পেমেন্ট দুই দিকেই দেখা যায়। সবকিছু নমুনা তথ্যে ব্রাউজারেই চলে।',
    'about.point1': 'বাংলা ও ইংরেজি ইন্টারফেস', 'about.point2': 'স্বচ্ছ, নিয়মভিত্তিক হিসাব', 'about.point3': 'সম্মতি-প্রথম রেফারেল শেয়ার',
    'about.dt': 'ডেমো দাবিত্যাগ',
    'about.d1': 'এটি এথারমাইন্ড ২০২৬ ইনোভেশন চ্যালেঞ্জের জন্য তৈরি শুধু ফ্রন্টএন্ড প্রোটোটাইপ। কোনো ব্যাকএন্ড, প্রকৃত অ্যাকাউন্ট বা প্রকৃত লেনদেন নেই।',
    'about.d2': 'ঋণের সংখ্যা, ঝুঁকির স্কোর, এমএফআই পার্টনার, সঞ্চয় ও রসিদ নমুনা তথ্য। ঝুঁকির স্কোর স্বচ্ছ নিয়মভিত্তিক অনুকরণ — এআই ঋণ সিদ্ধান্ত বা আর্থিক পরামর্শ নয়।',
    'about.d3': 'রেকর্ড শুধু এই ব্রাউজারে থাকে — কিছুই আপনার ডিভাইস ছাড়ে না।',
    'footer.tag': 'ঋণ জানুন। ন্যায্য পথ খুঁজুন।', 'footer.note': 'ফ্রন্টএন্ড-অনলি ডেমো · নমুনা তথ্য · প্রকৃত লেনদেন নেই',
    'status.paid': 'পরিশোধিত', 'status.due': 'বাকি', 'status.upcoming': 'আসন্ন', 'status.overdue': 'মেয়াদোত্তীর্ণ',
    'status.pending': 'অপেক্ষমাণ', 'status.contacted': 'যোগাযোগ হয়েছে', 'status.approved': 'অনুমোদিত',
    'freq.daily': 'দৈনিক', 'freq.weekly': 'সাপ্তাহিক', 'freq.biweekly': 'প্রতি ১৫ দিনে', 'freq.monthly': 'মাসিক',
    'risk.level.low': 'নিম্ন', 'risk.level.medium': 'মধ্যম', 'risk.level.high': 'উচ্চ',
    'pd.A': 'গ্রুপ গ্যারান্টিসহ সাপ্তাহিক বা মাসিক কালেকশন। তুলনার জন্য নমুনা শর্ত।',
    'pd.B': 'মাঠ কর্মকর্তার পরিদর্শন ও সঞ্চয় উপাদানসহ ব্যক্তিগত ঋণ। নমুনা শর্ত।',
    'pd.C': 'আর্থিক সাক্ষরতা সহায়তাসহ কমিউনিটি-ভিত্তিক এনজিও ঋণ। নমুনা শর্ত।',
    'pf.A': '১% প্রসেসিং ফি (উদাহরণ)', 'pf.B': '১.৫% প্রসেসিং ফি (উদাহরণ)', 'pf.C': '২% প্রসেসিং ফি (উদাহরণ)',
    'pt.A': 'এমএফআই', 'pt.B': 'এনজিও-এমএফআই', 'pt.C': 'এনজিও',
    'time.now': 'এইমাত্র', 'time.min': '{n} মিনিট আগে', 'time.hour': '{n} ঘণ্টা আগে', 'time.day': '{n} দিন আগে',
    'act.calc': 'ঋণের প্রকৃত খরচের হিসাব সম্পন্ন', 'act.referral': '{partner}-এ রেফারেল পাঠানো হয়েছে', 'act.payment': '{loan} ঋণের {n} নম্বর কিস্তির পেমেন্ট রেকর্ড',
    'act.loan': 'নতুন ঋণ হিসাব {id} তৈরি', 'act.profile': 'ঋণগ্রহীতার প্রোফাইল আপডেট', 'act.receipt': 'ডেমো রসিদ {ref} ডাউনলোড',
    'act.signedIn': '{role} ডেমোতে লগইন',
    'toast.welcome': 'স্বাগতম, {name}', 'toast.welcomeBody': 'আপনি {role} ডেমো পোর্টালে আছেন।',
    'toast.loggedOut': 'লগআউট হয়েছে', 'toast.loggedOutBody': 'ডেমো ডেটা এই ব্রাউজারে সেভ থাকবে।',
    'toast.referralTitle': 'রেফারেল পাঠানো হয়েছে', 'toast.referralBody': 'রেফারেল {id} স্থানীয়ভাবে সেভ হয়েছে এবং এমএফআই পোর্টালে দেখা যাচ্ছে।',
    'toast.paidTitle': 'পেমেন্ট রেকর্ড হয়েছে', 'toast.paidBody': 'রেফারেন্স {ref}। ঋণগ্রহীতার ঋণ খাতা আপডেট হয়েছে।',
    'toast.loanTitle': 'ঋণ হিসাব তৈরি হয়েছে', 'toast.loanBody': '{id} · {name}-এর জন্য {amount}। দুই পোর্টালে দেখা যাচ্ছে।',
    'toast.profileTitle': 'প্রোফাইল সেভ হয়েছে', 'toast.profileBody': 'এমএফআই ঋণগ্রহীতা তালিকায় আপডেট দেখা যাচ্ছে।',
    'toast.errorTitle': 'কিছু একটা দেখা দরকার', 'toast.errorBody': 'চিহ্নিত ঘরগুলো দেখুন।',
    'toast.resetTitle': 'ডেমো ডেটা রিসেট হয়েছে', 'toast.resetBody': 'সব নমুনা রেকর্ড ফিরে এসেছে।',
    'toast.receiptTitle': 'ডেমো রসিদ তৈরি', 'toast.receiptBody': 'পিডিএফ আপনার ব্রাউজারেই তৈরি হয়েছে।',
    'toast.leadTitle': 'লিড আপডেট হয়েছে', 'toast.leadBody': '{id} এখন {status}।',
    'toast.roleTitle': 'পোর্টাল বদলানো হয়েছে', 'toast.roleBody': 'আপনি এখন {role} ডেমো দেখছেন।',
    'toast.missing': 'ডেমো খাতায় সেই রেকর্ড আর নেই।',
    'pay.title': 'পেমেন্ট নিশ্চিত করুন', 'pay.body': 'এটি একটি অনুকরণকৃত নগদ আদায় রেকর্ড করবে। এই ডেমোতে ফেরানো যাবে না।',
    'pay.borrower': 'ঋণগ্রহীতা', 'pay.loan': 'ঋণ', 'pay.installment': 'কিস্তি', 'pay.amount': 'পরিমাণ', 'pay.due': 'পরিশোধের তারিখ',
    'pay.confirm': 'পেমেন্ট নিশ্চিত করুন', 'pay.receipt': 'পেমেন্ট রেকর্ড হয়েছে', 'pay.receiptTitle': 'ডেমো পেমেন্ট রসিদ',
    'pay.download': 'পিডিএফ রসিদ ডাউনলোড', 'pay.ref': 'পেমেন্ট রেফারেন্স',
    'alert.overdueTitle': 'মেয়াদোত্তীর্ণ কিস্তি · {loan}', 'alert.overdueBody': '{name}-এর {n} নম্বর কিস্তি {days} দিন মেয়াদোত্তীর্ণ। মাঠে ফলোআপ দরকার।',
    'alert.a1t': 'নমুনা পোর্টফোলিওর তিন ঋণগ্রহীতা টানা দুই কিস্তি বাদ দিয়েছেন।',
    'alert.a1d': 'মিরপুর শাখা · প্রস্তাবিত পদক্ষেপ: বাড়ি পরিদর্শন ও পুনর্গঠিত পরিশোধ পরিকল্পনা।',
    'alert.a2t': 'সবজি বিক্রেতাদের জন্য মৌসুমি আয় কমার সংকেত।',
    'alert.a2d': 'নমুনা পোর্টফোলিও সংকেত — দৈনিকের বদলে সাপ্তাহিক কালেকশন দিন।',
    'alert.a3t': '৭ দিনের বেশি সময় ধরে রেফারেল ফলোআপ অপেক্ষমাণ।',
    'alert.a3d': 'নমুনা এসএলএ সতর্কতা — লিড শেষ হওয়ার আগে যোগাযোগ করুন।',
    'report.local': 'স্থানীয় ডেমো খাতা', 'report.col.borrower': 'ঋণগ্রহীতা', 'report.col.loan': 'ঋণ',
    'report.col.amount': 'পরিমাণ', 'report.col.paid': 'পরিশোধিত', 'report.col.outstanding': 'বাকি', 'report.col.progress': 'অগ্রগতি',
    'product.agri': 'কৃষি', 'product.trade': 'ক্ষুদ্র ব্যবসা', 'product.services': 'সেবা',
    'product.col.product': 'পণ্য', 'product.col.borrowers': 'ঋণগ্রহীতা', 'product.col.portfolio': 'পোর্টফোলিও অংশ',
    'product.col.par': 'ঝুঁকিতে'
  }
};

/* --------------------------- reference data --------------------------- */
const STORE_KEY = 'dadonMukti.v1';
const DEFAULT_CALC = {
  occupation: 'Vegetable Vendor', income: 18000, principal: 10000, total: 12000,
  days: 60, installment: 200, frequency: 'daily', conditions: ''
};
const PARTNERS = [
  { code: 'A', name: 'Bikash Microfinance', typeKey: 'pt.A', rate: 20 },
  { code: 'B', name: 'Subarna Foundation', typeKey: 'pt.B', rate: 24 },
  { code: 'C', name: 'Nabodoy NGO', typeKey: 'pt.C', rate: 28 }
];
const DEMO_BORROWERS = [
  { id: 'DM-001', name: 'Rahim Ahmed', occupation: 'Vegetable Vendor', income: 18000, phone: '+880 1712-345678', risk: 'high', joined: '2026-07-12' },
  { id: 'DM-002', name: 'Fatema Begum', occupation: 'Tailor', income: 21000, phone: '+880 1811-220344', risk: 'medium', joined: '2026-06-02' },
  { id: 'DM-003', name: 'Karim Sheikh', occupation: 'Rickshaw Puller', income: 16000, phone: '+880 1913-887621', risk: 'high', joined: '2026-05-19' },
  { id: 'DM-004', name: 'Nasrin Akter', occupation: 'Small trader (vegetables)', income: 14500, phone: '+880 1620-445511', risk: 'medium', joined: '2026-08-04' },
  { id: 'DM-005', name: 'Jamal Uddin', occupation: 'Grocery shop owner', income: 26000, phone: '+880 1715-909812', risk: 'low', joined: '2026-04-21' },
  { id: 'DM-006', name: 'Shilpi Das', occupation: 'Handicrafts maker', income: 12500, phone: '+880 1998-334120', risk: 'high', joined: '2026-09-01' },
  { id: 'DM-007', name: 'Rafiq Islam', occupation: 'Poultry farmer', income: 19500, phone: '+880 1755-221908', risk: 'medium', joined: '2026-07-30' },
  { id: 'DM-008', name: 'Momena Khatun', occupation: 'Tea stall owner', income: 17000, phone: '+880 1833-765410', risk: 'low', joined: '2026-03-11' }
];
const PORTFOLIO = {
  borrowers: 120, activeLoans: 85, pendingBase: 10, overdueBase: 6,
  collection: [312, 338, 356, 341, 378, 402, 389, 415, 438, 426, 451, 472],
  target: [330, 340, 355, 360, 375, 395, 400, 410, 425, 440, 455, 470],
  distribution: [
    { key: 'product.agri', value: 38, color: '#0F8B83' },
    { key: 'product.trade', value: 34, color: '#F4B544' },
    { key: 'product.services', value: 28, color: '#2C5373' }
  ]
};

/* ----------------------------- seed data ----------------------------- */
function intervalAdd(iso, freq, i) {
  if (freq === 'monthly') return addMonths(iso, i);
  if (freq === 'weekly') return addDays(iso, 7 * i);
  if (freq === 'biweekly') return addDays(iso, 15 * i);
  return addDays(iso, i);
}
function buildSchedule(cfg) {
  const count = Math.max(1, Math.round(cfg.count));
  const base = Math.floor(cfg.total / count);
  const remainder = cfg.total - base * count;
  const out = [];
  for (let i = 0; i < count; i++) {
    out.push({
      no: i + 1,
      amount: i === count - 1 ? base + remainder : base,
      due: intervalAdd(cfg.firstDue, cfg.frequency, i),
      status: 'upcoming', paidDate: null, ref: null
    });
  }
  return out;
}
function seededLoan(cfg, paidCount, overdueIndex, dueIndex, seedPayStart) {
  const installments = buildSchedule(cfg);
  let payNo = seedPayStart;
  installments.forEach((it, i) => {
    if (i < paidCount) {
      it.status = 'paid';
      it.paidDate = it.due;
      it.ref = 'DM-PAY-' + payNo++;
    }
  });
  if (overdueIndex != null && installments[overdueIndex]) installments[overdueIndex].status = 'overdue';
  if (dueIndex != null && installments[dueIndex] && installments[dueIndex].status !== 'paid') installments[dueIndex].status = 'due';
  return {
    id: cfg.id, borrowerId: cfg.borrowerId, borrowerName: cfg.borrowerName,
    amount: cfg.amount, totalPayable: cfg.total, frequency: cfg.frequency,
    count: cfg.count, firstDue: cfg.firstDue, createdAt: cfg.createdAt || '2026-10-20',
    installments
  };
}

function seedState() {
  const loans = [
    seededLoan({ id: 'DM-LN-0001', borrowerId: 'DM-001', borrowerName: 'Rahim Ahmed', amount: 10000, total: 11000, count: 6, frequency: 'monthly', firstDue: '2026-11-02', createdAt: '2026-10-25' }, 1, null, 1, 2401),
    seededLoan({ id: 'DM-LN-0002', borrowerId: 'DM-002', borrowerName: 'Fatema Begum', amount: 20000, total: 22000, count: 10, frequency: 'monthly', firstDue: '2026-08-15', createdAt: '2026-08-01' }, 3, 3, null, 2410),
    seededLoan({ id: 'DM-LN-0003', borrowerId: 'DM-003', borrowerName: 'Karim Sheikh', amount: 15000, total: 16200, count: 8, frequency: 'monthly', firstDue: '2026-09-10', createdAt: '2026-08-28' }, 2, 2, null, 2420)
  ];

  const payments = [];
  loans.forEach(l => l.installments.filter(i => i.status === 'paid').forEach(i => {
    payments.push({
      ref: i.ref, loanId: l.id, borrowerId: l.borrowerId, borrowerName: l.borrowerName,
      installment: i.no, amount: i.amount, date: i.paidDate, method: 'Cash collection (demo)'
    });
  }));
  payments.sort((a, b) => String(b.date).localeCompare(String(a.date)));

  const hour = 3600000;
  return {
    version: 1,
    lang: 'en',
    role: null,
    borrower: { id: 'DM-001', name: 'Rahim Ahmed', occupation: 'Vegetable Vendor', income: 18000, phone: '+880 1712-345678' },
    calc: null,
    selectedLoan: 'DM-LN-0001',
    loans,
    payments,
    referrals: [
      {
        id: 'DM-REF-1001', borrowerId: 'DM-001', borrowerName: 'Rahim Ahmed', partner: 'Bikash Microfinance',
        partnerCode: 'A', rate: 20, amount: 10000, income: 18000, informalTotal: 12000,
        estRepay: 10330, estSavings: 1670, date: '2026-11-18', status: 'pending', source: 'demo'
      },
      {
        id: 'DM-REF-1002', borrowerId: 'DM-004', borrowerName: 'Nasrin Akter', partner: 'Subarna Foundation',
        partnerCode: 'B', rate: 24, amount: 15000, income: 14500, informalTotal: 18000,
        estRepay: 15590, estSavings: 2410, date: '2026-11-26', status: 'contacted', source: 'demo'
      },
      {
        id: 'DM-REF-1003', borrowerId: 'DM-006', borrowerName: 'Shilpi Das', partner: 'Nabodoy NGO',
        partnerCode: 'C', rate: 28, amount: 8000, income: 12500, informalTotal: 9600,
        estRepay: 8368, estSavings: 1230, date: '2026-11-29', status: 'pending', source: 'demo'
      }
    ],
    activity: [
      { key: 'act.payment', params: { n: 1, loan: 'DM-LN-0001' }, tone: 'teal', at: new Date(Date.now() - 2.5 * hour).toISOString() },
      { key: 'act.referral', params: { partner: 'Bikash Microfinance' }, tone: 'gold', at: new Date(Date.now() - 6 * hour).toISOString() },
      { key: 'act.calc', params: {}, tone: 'teal', at: new Date(Date.now() - 30 * hour).toISOString() },
      { key: 'act.profile', params: {}, tone: 'navy', at: new Date(Date.now() - 52 * hour).toISOString() }
    ]
  };
}

/* ------------------------- persistence & state ------------------------- */
function mergeState(saved) {
  const base = seedState();
  if (!saved || typeof saved !== 'object') return base;
  const merged = Object.assign({}, base, saved);
  if (!Array.isArray(merged.loans)) merged.loans = base.loans;
  if (!Array.isArray(merged.payments)) merged.payments = base.payments;
  if (!Array.isArray(merged.referrals)) merged.referrals = base.referrals;
  if (!Array.isArray(merged.activity)) merged.activity = base.activity;
  if (!merged.borrower || typeof merged.borrower !== 'object') merged.borrower = base.borrower;
  if (merged.lang !== 'bn') merged.lang = 'en';
  return merged;
}
function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return seedState();
    return mergeState(JSON.parse(raw));
  } catch (err) {
    return seedState();
  }
}
let state = loadState();

/* ------------------------------ local store ------------------------------ */
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }
  catch (err) { /* private mode or blocked storage */ }
}

/* --------------------------- derived helpers --------------------------- */
function currentCalc() {
  return Object.assign({}, DEFAULT_CALC, state.calc || {});
}
function isSampleCalc(c) {
  return Math.abs(c.principal - 10000) < 1 && Math.abs(c.total - 12000) < 1 &&
    Number(c.days) === 60 && Number(c.installment) === 200 && c.frequency === 'daily';
}
function partnerEstimate(partner, c) {
  const interest = c.principal * (partner.rate / 100) * (c.days / 365);
  const repay = roundTo(c.principal + interest, 10);
  return { interest, repay, savings: Math.max(0, roundTo(c.total - repay, 10)) };
}
function riskProfile(c) {
  const monthlyEq = c.installment * freqMultiplier(c.frequency);
  const ratio = c.income > 0 ? monthlyEq / c.income : 0;
  const extra = Math.max(0, c.total - c.principal);
  const extraRatio = c.principal > 0 ? extra / c.principal : 0;
  const freqScore = ({ daily: 10, weekly: 6, biweekly: 3, monthly: 0 })[c.frequency] || 0;
  const raw = clamp(ratio / 0.5, 0, 1) * 45 + clamp(extraRatio / 0.4, 0, 1) * 25 +
    (1 - clamp(c.days, 0, 180) / 180) * 15 + freqScore;
  const score = Math.round(clamp(raw, 0, 100));
  let category = 'low', color = '#21966B';
  if (score >= 80) { category = 'severe'; color = '#B23B36'; }
  else if (score >= 60) { category = 'high'; color = '#D9534F'; }
  else if (score >= 35) { category = 'moderate'; color = '#E0A32B'; }
  return { score, category, color, ratio, extra, extraRatio, monthlyEq, health: clamp(100 - score, 0, 100) };
}
function activeLoanFor(borrowerId) {
  const list = state.loans.filter(l => l.borrowerId === borrowerId);
  if (!list.length) return null;
  return list.find(l => l.id === state.selectedLoan) || list.slice().sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))[0];
}
function loanStats(loan) {
  const st = { paid: 0, due: 0, upcoming: 0, overdue: 0, paidCount: 0, dueCount: 0, upcomingCount: 0, overdueCount: 0 };
  loan.installments.forEach(i => {
    st[i.status] = (st[i.status] || 0) + i.amount;
    st[i.status + 'Count'] = (st[i.status + 'Count'] || 0) + 1;
  });
  st.total = loan.totalPayable;
  st.remaining = Math.max(0, loan.totalPayable - st.paid);
  st.progress = loan.totalPayable > 0 ? clamp((st.paid / loan.totalPayable) * 100, 0, 100) : 0;
  st.count = loan.installments.length;
  st.paidInstallments = loan.installments.filter(i => i.status === 'paid').length;
  return st;
}
function nextPayRef() {
  let max = 2400;
  state.payments.forEach(p => { const m = /DM-PAY-(\d+)/.exec(p.ref || ''); if (m) max = Math.max(max, +m[1]); });
  state.loans.forEach(l => l.installments.forEach(i => { const m = /DM-PAY-(\d+)/.exec(i.ref || ''); if (m) max = Math.max(max, +m[1]); }));
  return 'DM-PAY-' + (max + 1);
}
function nextReferralId() {
  let max = 1000;
  state.referrals.forEach(r => { const m = /DM-REF-(\d+)/.exec(r.id || ''); if (m) max = Math.max(max, +m[1]); });
  return 'DM-REF-' + (max + 1);
}
function nextLoanId() {
  let max = 0;
  state.loans.forEach(l => { const m = /DM-LN-(\d+)/.exec(l.id || ''); if (m) max = Math.max(max, +m[1]); });
  return 'DM-LN-' + String(max + 1).padStart(4, '0');
}
function addActivity(key, params, tone) {
  state.activity.unshift({ key, params: params || {}, tone: tone || 'teal', at: nowISO() });
  state.activity = state.activity.slice(0, 14);
}
function latestReferralFor(borrowerId) {
  return state.referrals.filter(r => r.borrowerId === borrowerId)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)))[0] || null;
}
function statusBadge(status) {
  const cls = ['paid', 'due', 'upcoming', 'overdue', 'pending', 'contacted', 'approved'].includes(status) ? status : '';
  return '<span class="status ' + cls + '">' + esc(t('status.' + status)) + '</span>';
}
function borrowerList() {
  const list = DEMO_BORROWERS.map(b => (b.id === state.borrower.id ? Object.assign({}, b, state.borrower) : b));
  if (!list.some(b => b.id === state.borrower.id)) list.unshift(state.borrower);
  return list;
}

/* ---------------------------- i18n runtime ---------------------------- */
function t(key, params) {
  const dict = I18N[state.lang] || I18N.en;
  let s = dict[key] != null ? dict[key] : (I18N.en[key] != null ? I18N.en[key] : key);
  if (params) {
    Object.keys(params).forEach(k => { s = s.split('{' + k + '}').join(String(params[k])); });
  }
  return s;
}
function applyI18n(root) {
  root = root || document;
  document.documentElement.lang = state.lang;
  document.title = t('meta.title');
  $$('[data-i18n]', root).forEach(el => { el.textContent = t(el.dataset.i18n); });
  $$('[data-i18n-html]', root).forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); });
  $$('[data-i18n-ph]', root).forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  $$('[data-i18n-aria]', root).forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
  $$('.lang-toggle button').forEach(b => {
    b.classList.toggle('active', b.dataset.lang === state.lang);
    b.setAttribute('aria-label', b.dataset.lang === 'bn' ? 'বাংলা' : 'English');
  });
  $$('.role-switch button').forEach(b => {
    const label = $('span[data-i18n]', b);
    if (label) b.setAttribute('aria-label', t(label.dataset.i18n));
  });
  syncAuthChrome();
}
function syncAuthChrome() {
  const link = $('.nav-login');
  if (!link) return;
  const signedIn = !!state.role;
  const span = $('span', link);
  const key = signedIn ? 'nav.openPortal' : 'nav.login';
  const route = signedIn ? state.role + '/overview' : 'login';
  link.setAttribute('data-route', route);
  link.setAttribute('href', '#/' + route);
  if (span) {
    span.setAttribute('data-i18n', key);
    span.textContent = t(key);
  }
  link.setAttribute('aria-label', t(key));
}
function labelTables(root) {
  $$('table', root || document).forEach(table => {
    const heads = $$('thead th', table).map(th => th.textContent.replace(/\s+/g, ' ').trim());
    if (!heads.length) return;
    $$('tbody tr', table).forEach(tr => {
      [...tr.children].forEach((td, i) => {
        if (td.tagName !== 'TD') return;
        if (heads[i]) td.setAttribute('data-label', heads[i]);
        else td.removeAttribute('data-label');
      });
    });
  });
}
function setLang(lang) {
  state.lang = lang === 'bn' ? 'bn' : 'en';
  save();
  renderAll();
  const route = parseRoute();
  if (route.startsWith('borrower/') || route.startsWith('mfi/')) setPage(route);
  if (window.DMStory) window.DMStory.refresh();
}

/* ------------------------------- routing ------------------------------ */
const TITLE_KEYS = {
  'borrower/overview': 'side.overview', 'borrower/calculator': 'nav.calculator', 'borrower/risk': 'side.risk',
  'borrower/escape': 'side.escape', 'borrower/referrals': 'side.referrals', 'borrower/rinkhata': 'side.rinkhata',
  'borrower/settings': 'side.settings', 'mfi/overview': 'side.overview', 'mfi/borrowers': 'side.borrowers',
  'mfi/leads': 'side.leads', 'mfi/loans': 'side.loans', 'mfi/installments': 'side.installments',
  'mfi/payments': 'side.payments', 'mfi/alerts': 'side.alerts', 'mfi/reports': 'side.reports', 'mfi/settings': 'side.settings'
};
const APP_VIEWS = ['home', 'login', 'borrower', 'mfi'];
function parseRoute() {
  const raw = location.hash || '';
  if (raw.startsWith('#/')) return raw.slice(2).replace(/\/$/, '') || 'home';
  return 'home';
}
function showView(name) {
  if (name !== 'home' && window.DMStory) window.DMStory.unmount();
  APP_VIEWS.forEach(v => {
    const el = $('#view-' + v);
    if (el) el.classList.toggle('active', v === name);
  });
  document.body.classList.toggle('in-app', name === 'borrower' || name === 'mfi');
  document.body.classList.toggle('in-auth', name === 'login');
}
function navigate(route) {
  const target = '#/' + route;
  if (location.hash === target) handleRoute();
  else location.hash = target;
}
function handleRoute() {
  const raw = location.hash || '';
  closeSidebar();
  if (raw && raw.length > 1 && !raw.startsWith('#/')) {
    showView('home');
    if (window.DMStory) window.DMStory.mount();
    const el = $(raw);
    if (el) setTimeout(() => el.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth', block: 'start' }), 80);
    else topOfPage();
    return;
  }
  const route = parseRoute();
  if (route === 'login') {
    if (state.role) { navigate(state.role + '/overview'); return; }
    showView('login'); topOfPage(); return;
  }
  if (route === 'home') {
    showView('home');
    if (window.DMStory) window.DMStory.mount();
    renderLandingPartners(); topOfPage(); initReveal(); runCounters();
    if (window.DMStory) window.DMStory.refresh();
    return;
  }
  if (route.startsWith('borrower/') || route.startsWith('mfi/')) {
    const portal = route.split('/')[0];
    if (!state.role) { navigate('login'); return; }
    if (state.role !== portal) { navigate(state.role + '/overview'); return; }
    showView(portal); setPage(route); return;
  }
  showView('home');
  topOfPage();
}
function setPage(route) {
  const isMfi = route.startsWith('mfi/');
  const view = isMfi ? $('#view-mfi') : $('#view-borrower');
  if (!view) return;
  $$('.page', view).forEach(p => p.classList.toggle('active', p.dataset.page === route));
  $$('.nav-item', view).forEach(b => b.classList.toggle('active', b.dataset.route === route));
  const titleEl = isMfi ? $('#mTopTitle') : $('#bTopTitle');
  if (titleEl) titleEl.textContent = t(TITLE_KEYS[route] || 'side.overview');
  topOfPage();
}
function welcomeToast(role) {
  toast(t('toast.welcome', { name: role === 'borrower' ? state.borrower.name : 'Bikash Microfinance' }),
    t('toast.welcomeBody', { role: t('role.' + role) }), 'gold');
}
function login(role, silent) {
  state.role = role;
  addActivity('act.signedIn', { role: t('role.' + role) }, 'navy');
  save();
  applyI18n();
  renderAll();
  navigate(role + '/overview');
  if (silent !== true) welcomeToast(role);
}
function switchRole(role) {
  state.role = role;
  save();
  applyI18n();
  renderAll();
  navigate(role + '/overview');
  toast(t('toast.roleTitle'), t('toast.roleBody', { role: t('role.' + role) }));
}
function logout() {
  state.role = null;
  save();
  applyI18n();
  renderAll();
  navigate('home');
  toast(t('toast.loggedOut'), t('toast.loggedOutBody'));
}
function openSidebar() {
  const view = state.role === 'mfi' ? $('#view-mfi') : $('#view-borrower');
  if (!view) return;
  const bar = $('.sidebar', view);
  const back = $('.sidebar-backdrop', view);
  if (bar) bar.classList.add('open');
  if (back) back.hidden = false;
  document.body.style.overflow = 'hidden';
}
function closeSidebar() {
  $$('.sidebar.open').forEach(b => b.classList.remove('open'));
  $$('.sidebar-backdrop').forEach(b => { b.hidden = true; });
  document.body.style.overflow = '';
}
function topOfPage() {
  if (window.scrollY === 0) return;
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
}
function prefersReduced() {
  return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/* -------------------------------- toast -------------------------------- */
function toast(title, body, variant) {
  const root = $('#toast-root');
  if (!root) return;
  const icon = variant === 'error' ? 'i-alert' : variant === 'gold' ? 'i-info' : 'i-check';
  const el = document.createElement('div');
  el.className = 'toast ' + (variant || '');
  el.innerHTML = '<svg class="ic"><use href="#' + icon + '"></use></svg>' +
    '<div style="min-width:0"><strong>' + esc(title) + '</strong>' +
    (body ? '<span style="display:block">' + body + '</span>' : '') + '</div>' +
    '<button class="toast-close" type="button" aria-label="' + esc(t('common.close')) + '">&times;</button>';
  root.appendChild(el);
  const remove = () => { if (!el.isConnected) return; el.classList.add('out'); setTimeout(() => el.remove(), 320); };
  el.querySelector('.toast-close').addEventListener('click', remove);
  setTimeout(remove, 4800);
}

/* -------------------------------- modal -------------------------------- */
let activeModal = null;
function openModal(opts) {
  closeModal();
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML =
    '<div class="modal' + (opts.wide ? ' wide' : '') + '" role="dialog" aria-modal="true" aria-label="' + esc(opts.title) + '">' +
      '<div class="modal-head">' +
        '<div><h3>' + esc(opts.title) + '</h3>' + (opts.subtitle ? '<p>' + opts.subtitle + '</p>' : '') + '</div>' +
        '<button class="icon-btn" type="button" data-close aria-label="' + esc(t('common.close')) + '"><svg class="ic"><use href="#i-x"></use></svg></button>' +
      '</div>' +
      '<div class="modal-body">' + (opts.body || '') + '</div>' +
      '<div class="modal-foot"></div>' +
    '</div>';
  const modal = backdrop.firstElementChild;
  const foot = $('.modal-foot', modal);
  (opts.actions || []).forEach(a => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn ' + (a.variant || 'btn-ghost');
    b.innerHTML = a.label;
    if (a.id) b.id = a.id;
    if (a.disabled) b.disabled = true;
    if (typeof a.onClick === 'function') b.addEventListener('click', () => a.onClick(b, modal));
    foot.appendChild(b);
  });
  if (!foot.children.length) foot.remove();
  backdrop.addEventListener('click', e => { if (e.target === backdrop) closeModal(); });
  $$('[data-close]', backdrop).forEach(b => b.addEventListener('click', closeModal));
  document.body.appendChild(backdrop);
  labelTables(backdrop);
  document.body.style.overflow = 'hidden';
  activeModal = backdrop;
  const focusTarget = backdrop.querySelector('input, select, textarea, .btn');
  if (focusTarget) setTimeout(() => focusTarget.focus(), 60);
  return modal;
}
function closeModal() {
  if (activeModal) { activeModal.remove(); activeModal = null; }
  if (!document.querySelector('.modal-backdrop')) document.body.style.overflow = '';
}
function confirmDialog(opts) {
  return openModal({
    title: opts.title,
    subtitle: opts.subtitle || '',
    body: '<p class="muted small">' + esc(opts.body) + '</p>',
    actions: [
      { label: esc(opts.cancelLabel || t('common.cancel')), variant: 'btn-ghost', onClick: closeModal },
      {
        label: esc(opts.confirmLabel || t('common.confirm')),
        variant: opts.danger ? 'btn-danger-ghost' : 'btn-primary',
        onClick: () => { closeModal(); if (opts.onConfirm) opts.onConfirm(); }
      }
    ]
  });
}

/* ------------------------------- charts ------------------------------- */
function gaugeHTML(pct, color) {
  const C = 2 * Math.PI * 52;
  const target = C * (1 - clamp(pct, 0, 100) / 100);
  return '<svg viewBox="0 0 120 120" aria-hidden="true">' +
    '<circle class="gauge-track" cx="60" cy="60" r="52"></circle>' +
    '<circle class="gauge-fill" cx="60" cy="60" r="52" stroke="' + color + '" stroke-dasharray="' + C.toFixed(1) +
    '" stroke-dashoffset="' + C.toFixed(1) + '" data-target="' + target.toFixed(1) + '"></circle></svg>';
}
function paintGauges(root) {
  requestAnimationFrame(() => {
    $$('.gauge-fill', root || document).forEach(c => { c.style.strokeDashoffset = c.dataset.target; });
  });
}
function barChartHTML(rows) {
  const max = Math.max.apply(null, rows.map(r => r.value).concat([1]));
  return '<div class="bars">' + rows.map(r =>
    '<div class="bar-col"><div class="bar-stack">' +
      '<div class="bar ' + (r.cls || '') + '" style="height:' + Math.max(2, (r.value / max) * 100).toFixed(1) + '%">' +
        '<span class="bar-tip">' + esc(r.tip || r.label) + '</span></div>' +
    '</div><span class="bar-label">' + esc(r.label) + '</span></div>'
  ).join('') + '</div>';
}
function groupedBarsHTML(rows) {
  const max = Math.max.apply(null, rows.reduce((acc, r) => acc.concat(r.values.map(v => v.v)), [1]));
  return '<div class="bars">' + rows.map(r =>
    '<div class="bar-col"><div class="bar-stack">' + r.values.map(v =>
      '<div class="bar ' + (v.cls || '') + '" style="height:' + Math.max(2, (v.v / max) * 100).toFixed(1) + '%">' +
        '<span class="bar-tip">' + esc(v.tip) + '</span></div>'
    ).join('') + '</div><span class="bar-label">' + esc(r.label) + '</span></div>'
  ).join('') + '</div>';
}
function donutHTML(segments, total, centerLabel) {
  const r = 60, C = 2 * Math.PI * r;
  let acc = 0;
  const circles = segments.map(s => {
    const len = C * (s.value / total);
    const off = -acc;
    acc += len;
    return '<circle cx="75" cy="75" r="' + r + '" stroke="' + s.color + '" stroke-dasharray="0 ' + C.toFixed(1) +
      '" data-dash="' + len.toFixed(1) + ' ' + (C - len).toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"></circle>';
  }).join('');
  return '<svg viewBox="0 0 150 150" aria-hidden="true">' + circles + '</svg>' +
    '<div class="donut-center"><strong>' + esc(total) + '</strong><span>' + esc(centerLabel) + '</span></div>';
}
function paintDonuts(root) {
  requestAnimationFrame(() => {
    $$('.donut circle', root || document).forEach(c => { c.style.strokeDasharray = c.dataset.dash; });
  });
}

/* --------------- animated rate graph (one colour per rate) --------------- */
const RATE_COLORS = ['#D9534F', '#0F8B83', '#2C5373', '#F4B544'];
let rateGraphObserver = null;
function partnerColour(code) {
  const i = PARTNERS.findIndex(p => p.code === code);
  return RATE_COLORS[(i + 1) % RATE_COLORS.length];
}
function compactBDT(v) {
  const n = Math.round(v);
  if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  if (n >= 1000) return (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'k';
  return String(n);
}
function rateSeries(c) {
  const days = Math.max(1, c.days || 1);
  const principal = Math.max(1, c.principal || 1);
  const extra = Math.max(0, (c.total || 0) - (c.principal || 0));
  const series = [{
    key: 'informal', label: t('esc.informalRow'), colour: RATE_COLORS[0],
    rate: Math.round((extra / principal) * (365 / days) * 100),
    at: d => extra * (d / days)
  }];
  PARTNERS.forEach((p, i) => {
    series.push({
      key: p.code, label: p.name, colour: RATE_COLORS[(i + 1) % RATE_COLORS.length], rate: p.rate,
      at: d => principal * (p.rate / 100) * (d / 365)
    });
  });
  return series;
}
function rateGraphHTML(series, days, width) {
  const W = Math.max(260, width || 640);
  const H = W < 420 ? 210 : 250, L = W < 420 ? 48 : 58, R = 16, T = 16, B = 30;
  const iw = W - L - R, ih = H - T - B;
  const maxY = Math.max.apply(null, series.map(s => s.at(days))) * 1.1;
  const xAt = f => L + iw * f;
  const yAt = v => T + ih - (v / maxY) * ih;
  const ticks = [0, .25, .5, .75, 1].map(f => {
    const gy = yAt(maxY * f).toFixed(1);
    return '<line class="grid-line" x1="' + L + '" y1="' + gy + '" x2="' + (W - R) + '" y2="' + gy + '"></line>' +
      '<text class="axis-label" x="' + (L - 10) + '" y="' + (yAt(maxY * f) + 3.6).toFixed(1) + '" text-anchor="end">' + compactBDT(maxY * f) + '</text>';
  }).join('');
  const xLabels = [0, .5, 1].map(f =>
    '<text class="axis-label" x="' + xAt(f).toFixed(1) + '" y="' + (H - 10) + '" text-anchor="' + (f === 0 ? 'start' : f === 1 ? 'end' : 'middle') + '">' +
      (f === 0 ? '0' : Math.round(days * f) + ' ' + t('common.days')) + '</text>'
  ).join('');
  const lines = series.map((s, i) => {
    const pts = [0, .25, .5, .75, 1].map(f => xAt(f).toFixed(1) + ',' + yAt(s.at(days * f)).toFixed(1));
    const delay = (0.16 * i).toFixed(2) + 's';
    return '<path class="rate-line" data-series="' + s.key + '" pathLength="1" d="M' + pts.join(' L') + '" stroke="' + s.colour + '" style="animation-delay:' + delay + '"></path>' +
      '<circle class="rate-dot" data-series="' + s.key + '" cx="' + xAt(1).toFixed(1) + '" cy="' + yAt(s.at(days)).toFixed(1) + '" r="4.5" fill="' + s.colour + '" style="animation-delay:' + delay + '"></circle>' +
      '<circle class="rate-probe" data-series="' + s.key + '" cx="0" cy="0" r="5" fill="#fff" stroke="' + s.colour + '" stroke-width="2.5" style="opacity:0;pointer-events:none"></circle>';
  }).join('');
  const guide = '<line class="rate-guide" x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + (T + ih) + '" style="opacity:0;pointer-events:none"></line>';
  const legend = series.map(s =>
    '<button class="rate-legend-item" type="button" data-series="' + s.key + '">' +
      '<i class="swatch" style="background:' + s.colour + '"></i>' +
      '<span class="rl-name">' + esc(s.label) + '</span>' +
      '<span class="rl-rate" style="color:' + s.colour + '">' + s.rate + '%</span>' +
      '<strong class="rl-total">' + money(s.at(days)) + '</strong>' +
    '</button>'
  ).join('');
  return '<div class="rate-graph" data-w="' + W + '" data-l="' + L + '" data-iw="' + iw + '" data-t="' + T + '" data-ih="' + ih + '" data-max="' + maxY + '" data-days="' + days + '">' +
      '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(t('esc.graphTitle')) + '">' +
        ticks + lines + guide + xLabels +
      '</svg>' +
      '<div class="rate-tip" hidden></div>' +
    '</div><div class="rate-graph-legend">' + legend + '</div>';
}
function bindRateGraph(host, series, days, principal) {
  if (!host) return;
  const marks = $$('.rate-line, .rate-dot', host);
  const items = $$('.rate-legend-item', host);
  let pinned = null;
  const apply = key => {
    marks.forEach(el => el.classList.toggle('dim', !!key && el.dataset.series !== key));
    $$('.rate-probe', host).forEach(el => {
      if (el.style.opacity !== '0') el.style.opacity = !!key && el.dataset.series !== key ? '.14' : '1';
    });
  };

  const wrap = host.querySelector('.rate-graph');
  const svg = wrap && wrap.querySelector('svg');
  const tip = wrap && wrap.querySelector('.rate-tip');
  const guide = wrap && wrap.querySelector('.rate-guide');
  const probes = $$('.rate-probe', host);
  const geo = wrap && series ? {
    w: Number(wrap.dataset.w), l: Number(wrap.dataset.l), iw: Number(wrap.dataset.iw),
    t: Number(wrap.dataset.t), ih: Number(wrap.dataset.ih), max: Number(wrap.dataset.max)
  } : null;
  const totalDays = Math.max(1, Number(days) || 1);
  const base = Math.max(0, Number(principal) || 0);

  function yFor(v) { return geo.t + geo.ih - (v / geo.max) * geo.ih; }
  function hideTip() {
    if (tip) tip.hidden = true;
    if (guide) guide.style.opacity = 0;
    probes.forEach(p => { p.style.opacity = 0; });
  }
  function showAt(clientX, clientY) {
    if (!geo || !svg) return;
    const rect = svg.getBoundingClientRect();
    if (!rect.width) return;
    const vx = (clientX - rect.left) * (geo.w / rect.width);
    const f = clamp((vx - geo.l) / geo.iw, 0, 1);
    const day = Math.round(totalDays * f);
    const gx = geo.l + geo.iw * f;
    if (guide) { guide.setAttribute('x1', gx.toFixed(1)); guide.setAttribute('x2', gx.toFixed(1)); guide.style.opacity = 1; }
    probes.forEach(p => {
      const s = series.find(x => x.key === p.dataset.series);
      if (!s) return;
      p.setAttribute('cx', gx.toFixed(1));
      p.setAttribute('cy', yFor(s.at(day)).toFixed(1));
      p.style.opacity = pinned && pinned !== s.key ? '.14' : '1';
    });
    if (!tip) return;
    tip.innerHTML = '<div class="rate-tip-head"><span class="rate-tip-day">' + esc(t('esc.tipDay', { day: day })) + ' · BDT</span>' +
        '<span class="rate-tip-cols">' + esc(t('esc.tipCols')) + '</span></div>' +
      series.map(s =>
        '<div class="rate-tip-row"><i style="background:' + s.colour + '"></i>' +
          '<span class="rt-name">' + esc(s.label.replace(/\s*\([^)]*\)$/, '')) + '</span>' +
          '<b style="color:' + s.colour + '">' + fmt(s.at(day)) + '</b>' +
          '<span class="rt-total">' + fmt(base + s.at(day)) + '</span></div>'
      ).join('');
    tip.hidden = false;
    const half = tip.offsetWidth / 2;
    const px = clamp((gx / geo.w) * rect.width, half + 6, rect.width - half - 6);
    tip.style.left = Math.round(px) + 'px';
    /* follow the cursor vertically and sit just above it, flipping below near the top edge,
       so the box never covers the line or the point being inspected */
    const th = tip.offsetHeight;
    const py = clientY == null ? rect.height / 2 : clientY - rect.top;
    let top = py - th - 16;
    if (top < 4) top = py + 20;
    top = clamp(top, 4, Math.max(4, rect.height - th - 4));
    tip.style.top = Math.round(top) + 'px';
  }
  if (svg) {
    svg.addEventListener('pointermove', e => showAt(e.clientX, e.clientY));
    svg.addEventListener('pointerdown', e => showAt(e.clientX, e.clientY));
    svg.addEventListener('pointerleave', hideTip);
    svg.addEventListener('pointercancel', hideTip);
  }
  items.forEach(item => {
    const key = item.dataset.series;
    item.addEventListener('mouseenter', () => apply(key));
    item.addEventListener('mouseleave', () => apply(pinned));
    item.addEventListener('focus', () => apply(key));
    item.addEventListener('blur', () => apply(pinned));
    item.addEventListener('click', () => {
      pinned = pinned === key ? null : key;
      items.forEach(b => b.classList.toggle('on', b.dataset.series === pinned));
      apply(pinned);
    });
  });
}

/* -------------------------- number counters -------------------------- */
function animateValue(el, to, opts) {
  opts = opts || {};
  if (document.hidden) { el.textContent = (opts.format || fmt)(to); return; }
  const duration = prefersReduced() ? 1 : (opts.duration || 900);
  const start = 0;
  const t0 = performance.now();
  const fmtFn = opts.format || (v => fmt(v));
  function frame(now) {
    const p = clamp((now - t0) / duration, 0, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = fmtFn(start + (to - start) * eased);
    if (p < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
function runCounters(root) {
  $$('[data-count]', root || document).forEach(el => {
    if (el.dataset.counted === '1') return;
    el.dataset.counted = '1';
    animateValue(el, num(el.dataset.count), { format: el.dataset.format === 'pct' ? v => Math.round(v) + '%' : undefined });
  });
  $$('[data-countup]', root || document).forEach(el => {
    animateValue(el, num(el.dataset.countup));
    el.removeAttribute('data-countup');
  });
}

/* ------------------------------ reveal ------------------------------- */
let revealObserver = null;
function initReveal() {
  const items = $$('.reveal');
  if (!('IntersectionObserver' in window) || prefersReduced()) {
    items.forEach(el => el.classList.add('in'));
    return;
  }
  if (!revealObserver) {
    revealObserver = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); revealObserver.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  }
  items.forEach(el => { if (!el.classList.contains('in')) revealObserver.observe(el); });
}

/* ------------------------- landing: partners ------------------------- */
function renderLandingPartners() {
  const host = $('#landingPartners');
  if (!host) return;
  const calc = currentCalc();
  host.innerHTML = PARTNERS.map(p => {
    const est = partnerEstimate(p, calc);
    return '<article class="card partner-mini">' +
      '<div class="pm-head"><div><h3>' + esc(p.name) + '</h3><span class="badge badge-soft">' + esc(t('pt.' + p.code)) + '</span></div>' +
        '<div class="pm-rate"><strong>' + p.rate + '%</strong><span>' + esc(t('lp.usd')) + '</span></div></div>' +
      '<div class="pm-rows">' +
        '<div><span>' + esc(t('esc.estRepay')) + '</span><strong>' + money(est.repay) + '</strong></div>' +
        '<div><span>' + esc(t('esc.estSavings')) + '</span><strong class="pm-save">' + money(est.savings) + '</strong></div>' +
      '</div>' +
      '<div style="margin-top:14px"><button class="link-arrow" type="button" data-route="borrower/escape">' + esc(t('lp.view')) +
        '<svg class="ic ic-sm"><use href="#i-arrow"></use></svg></button></div>' +
    '</article>';
  }).join('');
}

/* --------------------------- shared UI bits --------------------------- */
function setI18nText(key, params) {
  $$('[data-i18n="' + key + '"]').forEach(el => { el.textContent = t(key, params); });
}
function paintWidths(root, selector) {
  const apply = () => $$(selector, root || document).forEach(el => {
    if (el.dataset.w != null) el.style.width = el.dataset.w + '%';
  });
  if (document.hidden) { apply(); return; }
  requestAnimationFrame(apply);
}
function riskSeverity(ratio) {
  return ratio >= 0.34 ? 'high' : ratio >= 0.2 ? 'mid' : 'low';
}

/* ------------------------- borrower: overview ------------------------- */
function renderBorrowerOverview() {
  if (!$('#bStatLoan')) return;
  const calc = currentCalc();
  const risk = riskProfile(calc);
  const name = state.borrower.name || 'Borrower';
  $$('[data-borrower-name]').forEach(el => { el.textContent = name; });
  $$('[data-borrower-role]').forEach(el => { el.textContent = state.borrower.occupation || 'Borrower'; });
  const av = $('#bAvatar');
  if (av) av.textContent = initials(name);

  $('#bStatLoan').textContent = fmt(calc.principal);
  $('#bStatRepay').textContent = fmt(calc.total);
  $('#bStatExtra').textContent = fmt(Math.max(0, calc.total - calc.principal));
  $('#bStatRisk').textContent = t('risk.cat.' + risk.category);
  $('#bStatScore').textContent = risk.score;
  setI18nText('bdash.over60', { days: calc.days, freq: freqLabel(calc.frequency).toLowerCase() });
  setI18nText('bdash.extraFoot', { pct: calc.principal ? Math.round(((calc.total - calc.principal) / calc.principal) * 100) : 0 });
  setI18nText('bdash.informalLoan');

  const loan = activeLoanFor(state.borrower.id);
  const stats = loan ? loanStats(loan) : { paid: 0, remaining: 0 };
  const rows = [
    { label: t('bdash.borrowedLabel'), value: calc.principal, cls: 'teal', tip: money(calc.principal) },
    { label: t('bdash.repayLabel'), value: calc.total, cls: 'navy', tip: money(calc.total) },
    { label: t('bdash.paidLabel'), value: stats.paid, cls: 'gold', tip: money(stats.paid) },
    { label: t('bdash.remainingLabel'), value: stats.remaining, cls: 'soft', tip: money(stats.remaining) }
  ];
  $('#bLoanChart').innerHTML = barChartHTML(rows);
  $('#bLoanLegend').innerHTML = rows.map((r, i) =>
    '<span class="legend-item"><i class="swatch ' + ['teal', 'navy', 'gold', 'soft'][i] + '"></i>' + esc(r.label) + '</span>'
  ).join('');

  const health = Math.round(risk.health);
  const hColor = health >= 70 ? '#21966B' : health >= 45 ? '#F4B544' : '#D9534F';
  $('#bHealthGauge').innerHTML = gaugeHTML(health, hColor);
  $('#bHealthScore').textContent = health;
  const hb = $('#bHealthBadge');
  if (hb) {
    hb.textContent = t('risk.cat.' + risk.category);
    hb.className = 'badge ' + (risk.category === 'low' ? 'badge-success' : risk.category === 'moderate' ? 'badge-gold' : 'badge-danger');
  }
  const healthRows = [
    { label: t('bdash.healthRatio'), value: Math.round(risk.ratio * 100) + '%', tone: riskSeverity(risk.ratio) },
    { label: t('bdash.healthExtra'), value: Math.round(risk.extraRatio * 100) + '%', tone: riskSeverity(risk.extraRatio / 2) },
    { label: t('bdash.healthTerm'), value: calc.days + ' ' + t('common.days'), tone: calc.days < 90 ? 'high' : calc.days < 180 ? 'mid' : 'low' }
  ];
  $('#bHealthList').innerHTML = healthRows.map(r =>
    '<li><span>' + esc(r.label) + '</span><strong style="color:' +
    (r.tone === 'high' ? '#D9534F' : r.tone === 'mid' ? '#B47C12' : '#157A55') + '">' + esc(r.value) + '</strong></li>'
  ).join('');

  const upcoming = loan ? loan.installments.filter(i => i.status !== 'paid').slice(0, 4) : [];
  $('#bUpcoming').innerHTML = upcoming.length ? upcoming.map(i => {
    const d = parseISO(i.due);
    return '<li><div class="im-date"><strong>' + pad2(d.getUTCDate()) + '</strong><span>' + monthName(d.getUTCMonth()) + '</span></div>' +
      '<div class="im-main"><strong>' + esc(t('common.installment')) + ' ' + i.no + '</strong>' +
      '<span>' + esc(loan.id) + ' · ' + esc(t('status.' + i.status)) + '</span></div>' +
      '<strong class="im-amt">' + money(i.amount) + '</strong></li>';
  }).join('') : '<li class="muted small">' + esc(t('bdash.noUpcoming')) + '</li>';

  const ref = latestReferralFor(state.borrower.id);
  const refHost = $('#bReferralStatus');
  if (ref) {
    refHost.innerHTML = '<div class="kv-list">' +
      '<div><span>' + esc(t('common.partner')) + '</span><strong>' + esc(ref.partner) + '</strong></div>' +
      '<div><span>' + esc(t('common.id')) + '</span><strong>' + esc(ref.id) + '</strong></div>' +
      '<div><span>' + esc(t('common.status')) + '</span><strong>' + statusBadge(ref.status) + '</strong></div>' +
      '<div><span>' + esc(t('esc.estSavings')) + '</span><strong style="color:#157A55">' + money(ref.estSavings) + '</strong></div>' +
      '</div><div class="cta-row"><button class="link-arrow" type="button" data-route="borrower/referrals">' +
      esc(t('common.viewAll')) + '<svg class="ic ic-sm"><use href="#i-arrow"></use></svg></button></div>';
  } else {
    refHost.innerHTML = '<p class="muted small">' + esc(t('bdash.noReferral')) + '</p><div class="cta-row">' +
      '<button class="btn btn-soft btn-sm" type="button" data-route="borrower/escape">' + esc(t('bdash.sendReferral')) + '</button></div>';
  }

  $('#bActivity').innerHTML = state.activity.slice(0, 5).map(a =>
    '<li><span class="dot ' + esc(a.tone || 'teal') + '"></span>' +
    '<span style="flex:1;min-width:0">' + esc(t(a.key, a.params)) + '</span>' +
    '<time>' + esc(timeAgo(a.at)) + '</time></li>'
  ).join('');

  paintGauges($('#view-borrower'));
}

/* ------------------------ borrower: calculator ------------------------ */
function fillCalcForm() {
  const c = currentCalc();
  const set = (id, v) => { const el = $('#' + id); if (el) el.value = v; };
  set('cOccupation', c.occupation);
  set('cIncome', c.income);
  set('cPrincipal', c.principal);
  set('cTotal', c.total);
  set('cDays', c.days);
  set('cInstallment', c.installment);
  set('cFrequency', c.frequency);
  set('cConditions', c.conditions || '');
  syncFreqHint();
}
function syncFreqHint() {
  const hint = $('#cFreqHint');
  if (!hint) return;
  const inst = num($('#cInstallment').value);
  const freq = $('#cFrequency').value;
  hint.textContent = '≈ ' + money(inst * freqMultiplier(freq)) + ' / ' + t('common.month');
}
function setFieldError(id, key) {
  const input = $('#' + id);
  const err = $('[data-err="' + id + '"]');
  if (input) input.classList.toggle('invalid', !!key);
  if (err) err.textContent = key ? t(key) : '';
}
function validateCalcForm() {
  const c = {
    occupation: ($('#cOccupation').value || '').trim(),
    income: num($('#cIncome').value),
    principal: num($('#cPrincipal').value),
    total: num($('#cTotal').value),
    days: num($('#cDays').value),
    installment: num($('#cInstallment').value),
    frequency: $('#cFrequency').value,
    conditions: ($('#cConditions').value || '').trim()
  };
  let ok = true;
  const check = (id, valid, key) => { setFieldError(id, valid ? null : key); if (!valid) ok = false; };
  check('cOccupation', c.occupation.length >= 2, 'calc.err.required');
  check('cIncome', c.income > 0, 'calc.err.positive');
  check('cPrincipal', c.principal > 0, 'calc.err.positive');
  check('cTotal', c.total > 0 && c.total >= c.principal, c.total > 0 ? 'calc.err.total' : 'calc.err.positive');
  check('cDays', c.days >= 1 && c.days <= 3650, 'calc.err.days');
  check('cInstallment', c.installment > 0, 'calc.err.installment');
  return ok ? c : null;
}
function calcSummary(c) {
  const extra = Math.max(0, c.total - c.principal);
  const flat = c.principal > 0 && c.days > 0 ? (extra / c.principal) * (365 / c.days) * 100 : 0;
  const periodDays = ({ daily: 1, weekly: 7, biweekly: 15, monthly: 30 })[c.frequency] || 1;
  const impliedCount = Math.max(1, Math.round(c.days / periodDays));
  return { extra, flat, impliedCount, installmentSum: c.installment * impliedCount, extraPct: c.principal ? (extra / c.principal) * 100 : 0 };
}
function calcSkeletonHTML() {
  return '<article class="card"><div class="skeleton sk-line w40"></div><div class="skeleton sk-line"></div>' +
    '<div class="skeleton sk-chart"></div><div class="skeleton sk-tile" style="margin-top:14px"></div>' +
    '<div class="skeleton sk-tile"></div></article>';
}
function calcResultsHTML(c, risk) {
  const sum = calcSummary(c);
  const ratioPct = Math.round(risk.ratio * 100);
  const sample = isSampleCalc(c);
  const flatPct = Math.round(sum.flat);
  const rateMax = Math.max(flatPct, sample ? 226 : flatPct, 1);
  const flatW = Math.max(6, Math.round((flatPct / rateMax) * 100));
  const redW = Math.max(6, Math.round((226 / rateMax) * 100));
  const consistent = Math.abs(sum.installmentSum - c.total) <= Math.max(50, c.total * 0.02);
  const bars = [
    { label: t('calc.principal'), value: c.principal, cls: 'teal', pct: c.total ? (c.principal / c.total) * 100 : 0 },
    { label: t('calc.extra'), value: sum.extra, cls: 'gold', pct: c.total ? (sum.extra / c.total) * 100 : 0 },
    { label: t('calc.repayment'), value: c.total, cls: 'danger', pct: 100 }
  ];
  return '' +
    '<article class="card result-hero">' +
      '<div class="card-head" style="margin-bottom:0"><div><h3>' + esc(t('calc.resTitle')) + '</h3>' +
        '<p class="muted small">' + esc(t('calc.resSub')) + '</p></div>' +
        '<span class="badge badge-gold">' + esc(t('common.illustrative')) + '</span></div>' +
      '<div class="result-big"><strong data-countup="' + Math.round(sum.extra) + '">0</strong><span>BDT</span></div>' +
      '<p class="muted small" style="color:#B7CADB">' + esc(t('calc.extraCost')) + '</p>' +
      '<div class="result-grid">' +
        '<div class="result-tile"><span>' + esc(t('calc.borrowed')) + '</span><strong>' + money(c.principal) + '</strong></div>' +
        '<div class="result-tile"><span>' + esc(t('calc.repayment')) + '</span><strong>' + money(c.total) + '</strong></div>' +
        '<div class="result-tile"><span>' + esc(t('calc.monthlyEq')) + '</span><strong>' + money(risk.monthlyEq) + '</strong></div>' +
        '<div class="result-tile"><span>' + esc(t('calc.installmentShare')) + '</span><strong>' + ratioPct + '%</strong></div>' +
      '</div>' +
    '</article>' +
    '<article class="card cost-card">' +
      '<div class="card-head"><h3>' + esc(t('calc.breakdown')) + '</h3><span class="badge badge-soft">BDT</span></div>' +
      bars.map(b => '<div class="cost-row"><div class="cost-label"><span>' + esc(b.label) + '</span><strong>' + money(b.value) + '</strong></div>' +
        '<div class="cost-bar ' + b.cls + '"><span data-w="' + b.pct.toFixed(1) + '"></span></div></div>').join('') +
      '<p class="demo-note">' + esc(t('calc.rateDisclaimer')) + '</p>' +
    '</article>' +
    '<article class="card">' +
      '<div class="card-head"><h3>' + esc(t('calc.ratesTitle')) + '</h3><span class="badge badge-soft">' + esc(t('common.illustrative')) + '</span></div>' +
      '<div class="rate-grid">' +
        '<div class="rate-tile"><div class="rt-top"><span>' + esc(t('calc.flatRate')) + '</span><svg class="ic ic-sm" style="color:#0F8B83"><use href="#i-chart"></use></svg></div>' +
          '<strong>≈ <span data-count="' + flatPct + '">0</span>%</strong>' +
          '<div class="rt-meter"><span data-w="' + flatW + '" style="background:linear-gradient(90deg,#14A79C,#0F8B83)"></span></div>' +
          '<small>' + esc(t('common.rate')) + ' · ' + esc(t('calc.flatDef')) + '</small></div>' +
        (sample
          ? '<div class="rate-tile highlight"><div class="rt-top"><span>' + esc(t('calc.reducingRate')) + '</span><svg class="ic ic-sm" style="color:#A5750F"><use href="#i-shield"></use></svg></div>' +
            '<strong>≈ <span data-count="226">0</span>%</strong>' +
            '<div class="rt-meter"><span data-w="' + redW + '" style="background:linear-gradient(90deg,#F8C873,#F4B544)"></span></div>' +
            '<small>' + esc(t('calc.reducingDef')) + '</small></div>'
          : '<div class="rate-tile"><div class="rt-top"><span>' + esc(t('calc.reducingRate')) + '</span></div>' +
            '<small>' + esc(t('calc.noReducing')) + '</small></div>') +
      '</div>' +
      (sample ? '<p class="demo-note">' + esc(t('calc.rateDisclaimer')) + '</p>' : '') +
    '</article>' +
    '<article class="card">' +
      '<div class="risk-inline" style="background:' + (risk.category === 'low' ? 'var(--success-soft)' : risk.category === 'moderate' ? 'var(--gold-soft)' : 'var(--danger-soft)') + '">' +
        '<div class="ri-badge" style="color:' + risk.color + '">' + risk.score + '</div>' +
        '<div><h4 style="color:' + risk.color + '">' + esc(t('calc.riskPressure')) + ': ' + esc(t('risk.cat.' + risk.category)) + '</h4>' +
        '<p>' + esc(t('risk.obs.ratio', { pct: ratioPct, amount: fmt(risk.monthlyEq) })) + '</p></div>' +
      '</div>' +
      '<div class="card-head" style="margin:16px 0 8px"><h3 style="font-size:13.5px">' + esc(t('calc.consistencyTitle')) + '</h3>' +
        '<span class="badge ' + (consistent ? 'badge-success' : 'badge-danger') + '">' + (consistent ? 'OK' : '!') + '</span></div>' +
      '<p class="muted small">' + (consistent
        ? esc(t('calc.consistencyMatch'))
        : esc(t('calc.consistencyMismatch', { sum: fmt(sum.installmentSum), total: fmt(c.total) }))) + '</p>' +
      (c.conditions ? '<p class="demo-note">' + esc(c.conditions) + '</p>' : '') +
      '<div class="cta-row">' +
        '<button class="btn btn-primary btn-sm" type="button" data-route="borrower/risk">' + esc(t('calc.seeRisk')) + '</button>' +
        '<button class="btn btn-ghost btn-sm" type="button" data-route="borrower/escape">' + esc(t('calc.seeEscape')) + '</button>' +
      '</div>' +
    '</article>';
}
function renderCalcResults(c, risk) {
  const host = $('#calcResults');
  if (!host) return;
  host.innerHTML = c ? calcResultsHTML(c, risk || riskProfile(c)) : '';
  paintWidths(host, '.cost-bar span');
  paintWidths(host, '.rt-meter span');
  runCounters(host);
}
function renderCalcResultsIfAny() {
  if (!state.calc) return;
  renderCalcResults(state.calc, riskProfile(state.calc));
}
function handleCalcSubmit(e) {
  e.preventDefault();
  const c = validateCalcForm();
  if (!c) { toast(t('toast.errorTitle'), t('calc.fixErrors'), 'error'); return; }
  const host = $('#calcResults');
  host.innerHTML = calcSkeletonHTML();
  host.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth', block: 'nearest' });
  const btn = $('#calcBtn');
  if (btn) btn.disabled = true;
  setTimeout(() => {
    state.calc = c;
    addActivity('act.calc', {}, 'teal');
    save();
    const risk = riskProfile(c);
    renderCalcResults(c, risk);
    renderBorrowerOverview();
    renderRisk();
    renderEscape();
    renderLandingPartners();
    if (btn) btn.disabled = false;
    toast(t('calc.done'), t('calc.doneBody', { amount: money(Math.max(0, c.total - c.principal)), risk: t('risk.cat.' + risk.category) }), 'gold');
  }, prefersReduced() ? 20 : 700);
}

/* --------------------------- borrower: risk --------------------------- */
function renderRisk() {
  if (!$('#riskGauge')) return;
  const c = currentCalc();
  const risk = riskProfile(c);
  $('#riskGauge').innerHTML = gaugeHTML(risk.score, risk.color);
  const scoreEl = $('#riskScore');
  if (scoreEl) animateValue(scoreEl, risk.score, { duration: 800 });
  $('#riskCategory').textContent = t('risk.cat.' + risk.category);
  $('#riskCategory').style.color = risk.color;
  const flag = $('#riskFlag');
  if (flag) {
    flag.textContent = risk.category === 'low' ? t('risk.flagLow') : risk.category === 'moderate' ? t('risk.flagMid') : t('risk.flag');
    flag.style.background = risk.category === 'low' ? 'var(--success-soft)' : risk.category === 'moderate' ? 'var(--gold-soft)' : 'var(--danger-soft)';
    flag.style.color = risk.category === 'low' ? '#157A55' : risk.category === 'moderate' ? '#9A6A10' : '#A5352F';
  }
  const basis = $('#riskBasis');
  if (basis) basis.textContent = isSampleCalc(c) ? t('risk.basisSample') : t('risk.basisCustom');

  const termSeverity = c.days < 90 ? 'high' : c.days < 180 ? 'mid' : 'low';
  const flexSev = c.frequency === 'daily' ? 'high' : c.frequency === 'weekly' ? 'mid' : 'low';
  const flexBar = { daily: 92, weekly: 62, biweekly: 36, monthly: 14 }[c.frequency] || 40;
  const indicators = [
    { label: t('risk.ind.income'), value: Math.round(risk.ratio * 100) + '%', bar: clamp((risk.ratio / 0.5) * 100, 2, 100), sev: riskSeverity(risk.ratio), note: money(risk.monthlyEq) + ' / ' + t('common.month') },
    { label: t('risk.ind.extra'), value: Math.round(risk.extraRatio * 100) + '%', bar: clamp((risk.extraRatio / 0.4) * 100, 2, 100), sev: riskSeverity(risk.extraRatio / 2), note: money(risk.extra) + ' · ' + t('calc.extra') },
    { label: t('risk.ind.term'), value: c.days + ' ' + t('common.days'), bar: clamp((1 - c.days / 180) * 100, 2, 100), sev: termSeverity, note: t('risk.obs.short', { days: c.days }) },
    { label: t('risk.ind.flex'), value: freqLabel(c.frequency), bar: flexBar, sev: flexSev, note: t('calc.frequency') }
  ];
  const host = $('#riskIndicators');
  host.innerHTML = indicators.map(i =>
    '<div class="indicator sev-' + i.sev + '"><div class="indicator-head"><strong>' + esc(i.label) + '</strong><span>' + esc(i.value) + '</span></div>' +
    '<div class="ind-track"><span data-w="' + i.bar.toFixed(0) + '"></span></div><div class="ind-note">' + esc(i.note) + '</div></div>'
  ).join('');
  requestAnimationFrame(() => $$('.ind-track span', host).forEach(s => { s.style.width = s.dataset.w + '%'; }));

  const obs = [];
  obs.push({ k: 'risk.obs.ratio', p: { pct: Math.round(risk.ratio * 100), amount: fmt(risk.monthlyEq) } });
  if (c.days < 120) obs.push({ k: 'risk.obs.short', p: { days: c.days } });
  if (c.frequency === 'daily') obs.push({ k: 'risk.obs.daily', p: {} });
  if (risk.extraRatio >= 0.15) obs.push({ k: 'risk.obs.extra', p: { extra: fmt(risk.extra), pct: Math.round(risk.extraRatio * 100) } });
  if (c.conditions) obs.push({ k: 'risk.obs.conditions', p: {} });
  const sum = calcSummary(c);
  if (Math.abs(sum.installmentSum - c.total) > Math.max(50, c.total * 0.02)) obs.push({ k: 'risk.obs.consistency', p: {} });
  if (risk.category === 'low') obs.push({ k: 'risk.obs.low', p: {} });
  $('#riskObservations').innerHTML = obs.map(o =>
    '<li><svg class="ic ic-sm"><use href="#i-info"></use></svg><span>' + esc(t(o.k, o.p)) + '</span></li>'
  ).join('');
  $('#riskSteps').innerHTML = [1, 2, 3, 4].map(n => '<li>' + esc(t('risk.step.' + n)) + '</li>').join('');
  paintGauges($('#view-borrower'));
}

/* ------------------------- borrower: escape plan ------------------------- */
function renderEscape() {
  const host = $('#partnerCards');
  if (!host) return;
  const c = currentCalc();
  setI18nText('esc.term', { days: c.days });
  const graphHost = $('#rateGraph');
  if (graphHost) {
    const drawRateGraph = () => {
      const w = Math.round(graphHost.clientWidth || 0);
      if (!w) return;
      const svg = graphHost.querySelector('svg');
      if (svg && Math.round(Number(svg.getAttribute('viewBox').split(' ')[2])) === w) return;
      const series = rateSeries(c);
      const days = Math.max(1, c.days || 1);
      graphHost.innerHTML = rateGraphHTML(series, days, w);
      bindRateGraph(graphHost, series, days, c.principal || 0);
    };
    drawRateGraph();
    requestAnimationFrame(drawRateGraph);
    setTimeout(drawRateGraph, 260);
    if (window.ResizeObserver) {
      if (rateGraphObserver) rateGraphObserver.disconnect();
      rateGraphObserver = new ResizeObserver(drawRateGraph);
      rateGraphObserver.observe(graphHost);
    }
  }
  const ests = PARTNERS.map(p => ({ p, est: partnerEstimate(p, c) }));
  const maxSave = Math.max.apply(null, ests.map(e => e.est.savings));
  host.innerHTML = ests.map(({ p, est }) =>
    '<article class="card plan-card' + (est.savings === maxSave ? ' best' : '') + '" data-best="' + esc(t('esc.best')) + '">' +
      '<div class="plan-head"><div><h3>' + esc(p.name) + '</h3><p class="muted">' + esc(t(p.typeKey)) + ' · ' + esc(t('esc.notOffer')) + '</p></div>' +
        '<div class="plan-rate"><strong style="color:' + partnerColour(p.code) + '">' + p.rate + '%</strong><span>' + esc(t('esc.rate')) + '</span></div></div>' +
      '<div class="plan-rows">' +
        '<div><span>' + esc(t('esc.loanInfo')) + '</span><strong>' + money(c.principal) + ' · ' + c.days + ' ' + esc(t('common.days')) + '</strong></div>' +
        '<div><span>' + esc(t('esc.estRepay')) + '</span><strong>' + money(est.repay) + '</strong></div>' +
        '<div class="save"><span>' + esc(t('esc.estSavings')) + '</span><strong>' + money(est.savings) + '</strong></div>' +
      '</div>' +
      '<p class="plan-info">' + esc(t('pd.' + p.code)) + '<br /><span class="muted">' + esc(t('pf.' + p.code)) + '</span></p>' +
      '<div class="plan-actions">' +
        '<button class="btn btn-ghost btn-sm" type="button" data-plan-view="' + p.code + '">' + esc(t('esc.viewDetails')) + '</button>' +
        '<button class="btn btn-primary btn-sm" type="button" data-refer="' + p.code + '">' + esc(t('esc.referMe')) + '</button>' +
      '</div>' +
    '</article>'
  ).join('');

  const table = $('#compareTable');
  if (table) {
    const informalFlat = c.principal && c.days ? Math.round(((c.total - c.principal) / c.principal) * (365 / c.days) * 100) : 0;
    table.innerHTML =
      '<thead><tr><th>' + esc(t('esc.partner')) + '</th><th>' + esc(t('esc.type')) + '</th><th>' + esc(t('esc.rate')) + '</th>' +
      '<th class="num">' + esc(t('esc.repay')) + '</th><th class="num">' + esc(t('esc.savings')) + '</th><th>' + esc(t('esc.action')) + '</th></tr></thead>' +
      '<tbody>' +
      '<tr><td><strong>' + esc(t('esc.informalRow')) + '</strong></td><td class="td-muted">Dadon</td>' +
      '<td><span class="badge badge-danger">≈ ' + informalFlat + '%</span></td><td class="num">' + money(c.total) + '</td><td class="num td-muted">—</td>' +
      '<td><span class="badge badge-soft">' + esc(t('common.sample')) + '</span></td></tr>' +
      ests.map(({ p, est }) =>
        '<tr><td><strong>' + esc(p.name) + '</strong></td><td class="td-muted">' + esc(t(p.typeKey)) + '</td>' +
        '<td><span class="badge" style="color:' + partnerColour(p.code) + ';background:' + partnerColour(p.code) + '1A">' + p.rate + '%</span></td><td class="num">' + money(est.repay) + '</td>' +
        '<td class="num" style="color:#157A55;font-weight:600">' + money(est.savings) + '</td>' +
        '<td><button class="btn btn-soft btn-sm" type="button" data-refer="' + p.code + '">' + esc(t('esc.referMe')) + '</button></td></tr>'
      ).join('') + '</tbody>';
  }
}
function openPartnerDetails(code) {
  const p = PARTNERS.find(x => x.code === code);
  if (!p) return;
  const c = currentCalc();
  const est = partnerEstimate(p, c);
  openModal({
    title: p.name,
    subtitle: esc(t(p.typeKey)) + ' · ' + esc(t('esc.notOffer')),
    body: '<div class="consent-box">' +
      '<div class="consent-list">' +
        '<div><span>' + esc(t('esc.rate')) + '</span><strong>' + p.rate + '%</strong></div>' +
        '<div><span>' + esc(t('calc.borrowed')) + '</span><strong>' + money(c.principal) + '</strong></div>' +
        '<div><span>' + esc(t('esc.termDays')) + '</span><strong>' + c.days + ' ' + esc(t('common.days')) + '</strong></div>' +
        '<div><span>' + esc(t('esc.estRepay')) + '</span><strong>' + money(est.repay) + '</strong></div>' +
        '<div><span>' + esc(t('esc.estSavings')) + '</span><strong style="color:#157A55">' + money(est.savings) + '</strong></div>' +
      '</div></div>' +
      '<h4 style="margin:16px 0 6px;font-size:13.5px">' + esc(t('esc.loanInfo')) + '</h4>' +
      '<p class="muted small">' + esc(t('pd.' + p.code)) + ' ' + esc(t('pf.' + p.code)) + '</p>' +
      '<p class="demo-note">' + esc(t('esc.detailsNote')) + '</p>',
    actions: [
      { label: esc(t('common.close')), variant: 'btn-ghost', onClick: closeModal },
      { label: esc(t('esc.referMe')), variant: 'btn-primary', onClick: () => openConsentModal(p.code) }
    ]
  });
}
function openConsentModal(code) {
  const p = PARTNERS.find(x => x.code === code);
  if (!p) return;
  const c = currentCalc();
  const est = partnerEstimate(p, c);
  const modal = openModal({
    title: t('esc.consentTitle'),
    subtitle: p.name + ' · ' + t('esc.notOffer'),
    body: '<p class="muted small" style="margin-bottom:12px">' + esc(t('esc.consentQ')) + '</p>' +
      '<div class="consent-box"><strong style="font-size:12.5px">' + esc(t('esc.consentShare')) + '</strong>' +
      '<div class="consent-list">' +
        '<div><span>' + esc(t('esc.borrower')) + '</span><strong>' + esc(state.borrower.name) + '</strong></div>' +
        '<div><span>' + esc(t('calc.borrowed')) + '</span><strong>' + money(c.principal) + '</strong></div>' +
        '<div><span>' + esc(t('esc.informalTotal')) + '</span><strong>' + money(c.total) + '</strong></div>' +
        '<div><span>' + esc(t('esc.estRepay')) + '</span><strong>' + money(est.repay) + '</strong></div>' +
        '<div><span>' + esc(t('esc.estSavings')) + '</span><strong style="color:#157A55">' + money(est.savings) + '</strong></div>' +
      '</div></div>' +
      '<label class="consent-check"><input type="checkbox" id="consentCheck" />' +
      '<span>' + esc(t('esc.consentCheck')) + '</span></label>' +
      '<p class="demo-note">' + esc(t('esc.consentNote')) + '</p>',
    actions: [
      { label: esc(t('esc.consentCancel')), variant: 'btn-ghost', onClick: closeModal },
      { label: esc(t('esc.consentConfirm')), variant: 'btn-primary', id: 'consentConfirmBtn', disabled: true, onClick: () => {
          const box = $('#consentCheck', modal);
          if (!box || !box.checked) { toast(t('toast.errorTitle'), t('esc.consentRequired'), 'error'); return; }
          createReferral(p, est, c);
          closeModal();
        } }
    ]
  });
  const box = $('#consentCheck', modal);
  const btn = $('#consentConfirmBtn', modal);
  if (box && btn) box.addEventListener('change', () => { btn.disabled = !box.checked; });
}
function createReferral(p, est, c) {
  const ref = {
    id: nextReferralId(), borrowerId: state.borrower.id, borrowerName: state.borrower.name,
    partner: p.name, partnerCode: p.code, rate: p.rate, amount: c.principal, income: c.income,
    informalTotal: c.total, estRepay: est.repay, estSavings: est.savings, date: todayISO(),
    status: 'pending', source: 'demo'
  };
  state.referrals.unshift(ref);
  addActivity('act.referral', { partner: p.name }, 'gold');
  save();
  renderAll();
  toast(t('toast.referralTitle'), t('toast.referralBody', { id: ref.id }), 'gold');
}

/* ------------------------- borrower: referrals ------------------------- */
function renderReferrals() {
  const table = $('#referralTable');
  if (!table) return;
  const mine = state.referrals.filter(r => r.borrowerId === state.borrower.id)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const card = table.closest('article');
  if (card) card.hidden = !mine.length;
  const empty = $('#referralEmpty');
  if (empty) empty.hidden = mine.length > 0;
  table.innerHTML =
    '<thead><tr><th>' + esc(t('common.id')) + '</th><th>' + esc(t('common.partner')) + '</th><th>' + esc(t('common.date')) + '</th>' +
    '<th class="num">' + esc(t('calc.borrowed')) + '</th><th class="num">' + esc(t('esc.estSavings')) + '</th>' +
    '<th>' + esc(t('common.status')) + '</th><th></th></tr></thead><tbody>' +
    (mine.length ? mine.map(r =>
      '<tr><td><span class="strong">' + esc(r.id) + '</span></td><td>' + esc(r.partner) + '</td>' +
      '<td class="td-muted">' + esc(formatDate(r.date)) + '</td><td class="num">' + money(r.amount) + '</td>' +
      '<td class="num" style="color:#157A55">' + money(r.estSavings) + '</td><td>' + statusBadge(r.status) + '</td>' +
      '<td class="row-actions"><button class="btn btn-ghost btn-sm" type="button" data-referral-view="' + esc(r.id) + '">' + esc(t('ref.view')) + '</button></td></tr>'
    ).join('') : '<tr><td colspan="7" class="tbl-empty">' + esc(t('ref.empty')) + '</td></tr>') + '</tbody>';
}
function openReferralDetails(id) {
  const r = state.referrals.find(x => x.id === id);
  if (!r) { toast(t('toast.errorTitle'), t('toast.missing'), 'error'); return; }
  openModal({
    title: r.id,
    subtitle: esc(r.partner) + ' · ' + esc(t('esc.notOffer')),
    body: '<div class="consent-box"><div class="consent-list">' +
      '<div><span>' + esc(t('common.borrower')) + '</span><strong>' + esc(r.borrowerName) + ' (' + esc(r.borrowerId) + ')</strong></div>' +
      '<div><span>' + esc(t('esc.borrower')) + '</span><strong>' + esc(t('ref.consentOn')) + ': ' + esc(formatDate(r.date)) + '</strong></div>' +
      '<div><span>' + esc(t('calc.borrowed')) + '</span><strong>' + money(r.amount) + '</strong></div>' +
      '<div><span>' + esc(t('esc.informalTotal')) + '</span><strong>' + money(r.informalTotal) + '</strong></div>' +
      '<div><span>' + esc(t('esc.estRepay')) + '</span><strong>' + money(r.estRepay) + '</strong></div>' +
      '<div><span>' + esc(t('esc.estSavings')) + '</span><strong style="color:#157A55">' + money(r.estSavings) + '</strong></div>' +
      '<div><span>' + esc(t('common.status')) + '</span><strong>' + statusBadge(r.status) + '</strong></div>' +
      '</div></div><p class="demo-note">' + esc(t('esc.consentNote')) + '</p>',
    actions: [{ label: esc(t('common.close')), variant: 'btn-ghost', onClick: closeModal }]
  });
}

/* -------------------------- borrower: Rin Khata -------------------------- */
function currentLoan() {
  const list = state.loans.filter(l => l.borrowerId === state.borrower.id);
  return list.find(l => l.id === state.selectedLoan) || list[0] || null;
}
function renderRinKhata() {
  const table = $('#rkTable');
  if (!table) return;
  const loans = state.loans.filter(l => l.borrowerId === state.borrower.id);
  const select = $('#rkLoanSelect');
  if (!loans.length) {
    ['rkAmount', 'rkPayable', 'rkPaid', 'rkRemaining'].forEach(id => { const el = $('#' + id); if (el) el.textContent = '0'; });
    const bar = $('#rkProgressBar'); if (bar) bar.style.width = '0%';
    const lbl = $('#rkProgressLabel'); if (lbl) lbl.textContent = t('rk.noLoans');
    const counts = $('#rkCounts'); if (counts) counts.innerHTML = '';
    const lid = $('#rkLoanId'); if (lid) lid.textContent = '—';
    if (select) { select.innerHTML = ''; select.disabled = true; }
    table.innerHTML = '<thead><tr><th>' + esc(t('common.installment')) + '</th><th>' + esc(t('common.dueDate')) + '</th>' +
      '<th class="num">' + esc(t('common.amount')) + '</th><th>' + esc(t('common.status')) + '</th></tr></thead>' +
      '<tbody><tr><td colspan="4" class="tbl-empty">' + esc(t('rk.noLoans')) + ' — ' + esc(t('rk.noLoansSub')) + '</td></tr></tbody>';
    return;
  }
  if (!loans.some(l => l.id === state.selectedLoan)) state.selectedLoan = loans.slice().sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))[0].id;
  const loan = currentLoan();
  const stats = loanStats(loan);
  if (select) {
    select.disabled = false;
    select.innerHTML = loans.map(l => '<option value="' + esc(l.id) + '"' + (l.id === loan.id ? ' selected' : '') + '>' +
      esc(l.id) + ' · ' + money(l.amount) + '</option>').join('');
  }
  $('#rkAmount').textContent = fmt(loan.amount);
  $('#rkPayable').textContent = fmt(loan.totalPayable);
  $('#rkPaid').textContent = fmt(stats.paid);
  $('#rkRemaining').textContent = fmt(stats.remaining);
  $('#rkLoanId').textContent = loan.id;
  const pct = Math.round(stats.progress * 10) / 10;
  const bar = $('#rkProgressBar');
  if (bar) bar.style.width = pct + '%';
  const lbl = $('#rkProgressLabel');
  if (lbl) lbl.textContent = t('rk.progressLabel', { paid: stats.paidInstallments, total: stats.count, pct: pct });
  $('#rkCounts').innerHTML =
    '<span class="count-chip"><b>' + stats.count + '</b>' + esc(t('rk.totalInstallments')) + '</span>' +
    '<span class="count-chip paid"><b>' + stats.paidCount + '</b>' + esc(t('rk.paidCount')) + '</span>' +
    '<span class="count-chip due"><b>' + stats.dueCount + '</b>' + esc(t('rk.dueCount')) + '</span>' +
    '<span class="count-chip upcoming"><b>' + stats.upcomingCount + '</b>' + esc(t('rk.upcomingCount')) + '</span>' +
    (stats.overdueCount ? '<span class="count-chip overdue"><b>' + stats.overdueCount + '</b>' + esc(t('rk.overdueCount')) + '</span>' : '');
  table.innerHTML =
    '<thead><tr><th>' + esc(t('common.installment')) + '</th><th>' + esc(t('common.dueDate')) + '</th>' +
    '<th class="num">' + esc(t('common.amount')) + '</th><th>' + esc(t('common.status')) + '</th>' +
    '<th>' + esc(t('rk.paidOn')) + '</th><th></th></tr></thead><tbody>' +
    loan.installments.map(i =>
      '<tr><td class="strong">' + i.no + '</td><td>' + esc(formatDate(i.due)) + '</td>' +
      '<td class="num">' + money(i.amount) + '</td><td>' + statusBadge(i.status) + '</td>' +
      '<td class="td-muted">' + (i.paidDate ? esc(formatDate(i.paidDate)) : '—') + '</td>' +
      '<td class="row-actions"><button class="btn btn-ghost btn-sm" type="button" data-inst-view="' + esc(loan.id) + '|' + i.no + '">' +
        esc(i.status === 'paid' ? t('common.viewReceipt') : t('common.details')) + '</button></td></tr>'
    ).join('') + '</tbody>';
}
function openInstallmentDetails(loanId, no) {
  const loan = state.loans.find(l => l.id === loanId);
  const inst = loan && loan.installments.find(i => i.no === Number(no));
  if (!loan || !inst) { toast(t('toast.errorTitle'), t('toast.missing'), 'error'); return; }
  const payment = state.payments.find(p => p.ref === inst.ref);
  const remaining = loanStats(loan).remaining;
  const receipt =
    '<div class="receipt"><div class="receipt-head"><div><strong>DADON MUKTI</strong><br /><span>Demo Receipt — Sample Transaction</span></div>' +
    '<span>' + esc(inst.ref || '—') + '</span></div><div class="receipt-rows">' +
      '<div><span>' + esc(t('rk.borrowerId')) + '</span><strong>' + esc(loan.borrowerId) + '</strong></div>' +
      '<div><span>' + esc(t('rk.loanId')) + '</span><strong>' + esc(loan.id) + '</strong></div>' +
      '<div><span>' + esc(t('common.installment')) + '</span><strong>' + inst.no + ' / ' + loan.installments.length + '</strong></div>' +
      '<div><span>' + esc(t('common.dueDate')) + '</span><strong>' + esc(formatDate(inst.due)) + '</strong></div>' +
      '<div><span>' + esc(t('common.status')) + '</span><strong>' + esc(t('status.' + inst.status)) + '</strong></div>' +
      (inst.paidDate ? '<div><span>' + esc(t('rk.paidOn')) + '</span><strong>' + esc(formatDate(inst.paidDate)) + '</strong></div>' : '') +
      '<div><span>' + esc(t('rk.remaining')) + '</span><strong>' + money(remaining) + '</strong></div>' +
    '</div><div class="receipt-total"><span>' + esc(t('common.amount')) + '</span><span>' + money(inst.amount) + '</span></div></div>';
  openModal({
    title: t('rk.paymentDetails'),
    subtitle: esc(loan.borrowerName) + ' · ' + esc(loan.id),
    body: receipt + '<p class="demo-note">' + esc(t('rk.onlyMfi')) + '</p>',
    actions: [
      { label: esc(t('common.close')), variant: 'btn-ghost', onClick: closeModal },
      { label: '<svg class="ic ic-sm"><use href="#i-download"></use></svg> ' + esc(t('rk.downloadReceipt')), variant: 'btn-primary', disabled: !payment, onClick: () => {
          if (!payment) { toast(t('toast.errorTitle'), t('status.due') + ' — ' + esc(t('common.na')), 'error'); return; }
          downloadReceiptPDF(payment, loan);
        } }
    ]
  });
}
function openStatement() {
  const loan = currentLoan();
  if (!loan) { toast(t('toast.errorTitle'), t('rk.noLoans'), 'error'); return; }
  const groups = {};
  loan.installments.forEach(i => {
    const key = i.due.slice(0, 7);
    groups[key] = groups[key] || { label: monthName(parseISO(i.due).getUTCMonth()) + ' ' + parseISO(i.due).getUTCFullYear(), count: 0, due: 0, paid: 0 };
    groups[key].count++;
    groups[key].due += i.amount;
    if (i.status === 'paid') groups[key].paid += i.amount;
  });
  const rows = Object.keys(groups).sort().map(k =>
    '<tr><td>' + esc(groups[k].label) + '</td><td class="num">' + groups[k].count + '</td>' +
    '<td class="num">' + money(groups[k].due) + '</td><td class="num" style="color:#157A55">' + money(groups[k].paid) + '</td></tr>'
  ).join('');
  openModal({
    title: t('rk.statementTitle'),
    subtitle: esc(loan.id) + ' · ' + esc(loan.borrowerName),
    wide: true,
    body: '<div class="table-wrap"><table class="table table-compact"><thead><tr><th>' + esc(t('common.month')) + '</th>' +
      '<th class="num">' + esc(t('rk.installments')) + '</th><th class="num">' + esc(t('rk.dueAmt')) + '</th>' +
      '<th class="num">' + esc(t('rk.paidAmt')) + '</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="demo-note">' + esc(t('rk.statementNote')) + '</p>',
    actions: [{ label: esc(t('common.close')), variant: 'btn-ghost', onClick: closeModal }]
  });
}

/* -------------------------- borrower: settings -------------------------- */
function fillProfileForm() {
  const set = (id, v) => { const el = $('#' + id); if (el) el.value = v; };
  set('pName', state.borrower.name || '');
  set('pOccupation', state.borrower.occupation || '');
  set('pIncome', state.borrower.income || '');
  set('pPhone', state.borrower.phone || '');
  const id = $('#setBorrowerId');
  if (id) id.textContent = state.borrower.id;
}
function handleProfileSubmit(e) {
  e.preventDefault();
  const name = ($('#pName').value || '').trim();
  const income = num($('#pIncome').value);
  if (name.length < 2 || income <= 0) {
    toast(t('toast.errorTitle'), t('calc.fixErrors'), 'error');
    $('#pName').classList.toggle('invalid', name.length < 2);
    $('#pIncome').classList.toggle('invalid', income <= 0);
    return;
  }
  $('#pName').classList.remove('invalid');
  $('#pIncome').classList.remove('invalid');
  state.borrower.name = name;
  state.borrower.occupation = ($('#pOccupation').value || '').trim() || state.borrower.occupation;
  state.borrower.income = income;
  state.borrower.phone = ($('#pPhone').value || '').trim();
  addActivity('act.profile', {}, 'navy');
  save();
  renderAll();
  toast(t('set.saved'), t('set.savedBody'));
}

/* ----------------------------- MFI: overview ----------------------------- */
function mfiCounts() {
  const created = Math.max(0, state.loans.length - 3);
  const pending = PORTFOLIO.pendingBase + state.referrals.filter(r => r.status === 'pending').length;
  const overdue = PORTFOLIO.overdueBase + state.loans.reduce((n, l) => n + l.installments.filter(i => i.status === 'overdue').length, 0);
  return { created, pending, overdue };
}
function renderMfiOverview() {
  if (!$('#mStatBorrowers')) return;
  const counts = mfiCounts();
  $('#mStatBorrowers').textContent = fmt(PORTFOLIO.borrowers);
  $('#mStatLoans').textContent = fmt(PORTFOLIO.activeLoans + counts.created);
  $('#mStatReferrals').textContent = fmt(counts.pending);
  $('#mStatOverdue').textContent = fmt(counts.overdue);
  const foot = $('#mStatLoansFoot');
  if (foot) foot.textContent = t('mdash.loansFoot', { n: state.loans.length });

  const rows = PORTFOLIO.collection.map((v, i) => ({
    label: monthName(i),
    values: [
      { v: v, cls: '', tip: fmt(v) + 'k' },
      { v: PORTFOLIO.target[i], cls: 'gold', tip: fmt(PORTFOLIO.target[i]) + 'k' }
    ]
  }));
  $('#mCollectionChart').innerHTML = groupedBarsHTML(rows);

  $('#mDistributionChart').innerHTML = donutHTML(PORTFOLIO.distribution, 100, t('common.loansUnit'));
  $('#mDistributionLegend').innerHTML = PORTFOLIO.distribution.map(d =>
    '<li><span class="swatch" style="background:' + d.color + '"></span><span>' + esc(t(d.key)) + '</span><span>' + d.value + '%</span></li>'
  ).join('');

  const leads = state.referrals.slice().sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 4);
  $('#mRecentLeads').innerHTML =
    '<thead><tr><th>' + esc(t('common.borrower')) + '</th><th>' + esc(t('common.partner')) + '</th><th>' + esc(t('common.status')) + '</th></tr></thead><tbody>' +
    (leads.length ? leads.map(r =>
      '<tr><td><div class="tbl-avatar"><span class="avatar sm">' + esc(initials(r.borrowerName)) + '</span><div><strong>' + esc(r.borrowerName) + '</strong><br /><span class="td-muted">' + esc(r.id) + '</span></div></div></td>' +
      '<td>' + esc(r.partner) + '</td><td>' + statusBadge(r.status) + '</td></tr>'
    ).join('') : '<tr><td colspan="3" class="tbl-empty">' + esc(t('ml.empty')) + '</td></tr>') + '</tbody>';

  const upcoming = state.loans.flatMap(l => l.installments
    .filter(i => i.status !== 'paid')
    .map(i => ({ loan: l, inst: i })))
    .sort((a, b) => String(a.inst.due).localeCompare(String(b.inst.due)))
    .slice(0, 4);
  $('#mUpcomingList').innerHTML = upcoming.length ? upcoming.map(({ loan, inst }) => {
    const d = parseISO(inst.due);
    return '<li><div class="im-date"><strong>' + pad2(d.getUTCDate()) + '</strong><span>' + monthName(d.getUTCMonth()) + '</span></div>' +
      '<div class="im-main"><strong>' + esc(loan.borrowerName) + '</strong><span>' + esc(loan.id) + ' · #' + inst.no + '</span></div>' +
      '<div style="text-align:right"><strong class="im-amt">' + money(inst.amount) + '</strong><br />' + statusBadge(inst.status) + '</div></li>';
  }).join('') : '<li class="muted small">' + esc(t('bdash.noUpcoming')) + '</li>';

  const overdue = state.loans.flatMap(l => l.installments.filter(i => i.status === 'overdue').map(i => ({ loan: l, inst: i }))).slice(0, 3);
  $('#mOverdueList').innerHTML = overdue.length ? overdue.map(({ loan, inst }) =>
    '<li><svg class="ic"><use href="#i-alert"></use></svg><strong>' + esc(loan.borrowerName) + '</strong>' +
    '<span>' + esc(loan.id) + ' · #' + inst.no + ' · ' + money(inst.amount) + '</span>' +
    '<span class="badge badge-danger">' + esc(t('status.overdue')) + '</span></li>'
  ).join('') : '<li style="background:var(--success-soft);color:#157A55"><svg class="ic" style="color:#21966B"><use href="#i-check"></use></svg><span>' + esc(t('ma.empty')) + '</span></li>';

  paintDonuts($('#view-mfi'));
}

/* ---------------------------- MFI: borrowers ---------------------------- */
function borrowerLoan(b) { return state.loans.find(l => l.borrowerId === b.id) || null; }
function renderBorrowerTable() {
  const table = $('#borrowerTable');
  if (!table) return;
  const q = (($('#borrowerSearch') || {}).value || '').toLowerCase().trim();
  const list = borrowerList().filter(b => !q || b.name.toLowerCase().includes(q) || b.id.toLowerCase().includes(q));
  table.innerHTML =
    '<thead><tr><th>' + esc(t('common.borrower')) + '</th><th>' + esc(t('common.occupation')) + '</th>' +
    '<th class="num">' + esc(t('common.income')) + '</th><th>' + esc(t('side.loans')) + '</th>' +
    '<th>' + esc(t('common.risk')) + '</th><th></th></tr></thead><tbody>' +
    (list.length ? list.map(b => {
      const loan = borrowerLoan(b);
      const overdue = loan && loan.installments.some(i => i.status === 'overdue');
      const riskKey = b.risk || 'medium';
      const riskCls = riskKey === 'low' ? 'badge-success' : riskKey === 'high' ? 'badge-danger' : 'badge-gold';
      return '<tr><td><div class="tbl-avatar"><span class="avatar">' + esc(initials(b.name)) + '</span><div><strong>' + esc(b.name) + '</strong><br /><span class="td-muted">' + esc(b.id) + '</span></div></div></td>' +
        '<td>' + esc(b.occupation) + '</td><td class="num">' + money(b.income) + '</td>' +
        '<td>' + (loan ? '<span class="strong">' + esc(loan.id) + '</span><br /><span class="td-muted">' + money(loan.amount) + '</span>' : '<span class="td-muted">—</span>') + '</td>' +
        '<td><span class="badge ' + riskCls + '">' + esc(t('risk.level.' + riskKey)) + '</span>' +
        (overdue ? ' <span class="badge badge-danger">' + esc(t('status.overdue')) + '</span>' : '') + '</td>' +
        '<td class="row-actions"><button class="btn btn-ghost btn-sm" type="button" data-borrower-view="' + esc(b.id) + '">' + esc(t('common.view')) + '</button></td></tr>';
    }).join('') : '<tr><td colspan="6" class="tbl-empty">' + esc(t('common.none')) + '</td></tr>') + '</tbody>';
  labelTables(table);
}
function openBorrowerDetails(id) {
  const b = borrowerList().find(x => x.id === id);
  if (!b) return;
  const loan = borrowerLoan(b);
  const stats = loan ? loanStats(loan) : null;
  openModal({
    title: b.name,
    subtitle: esc(b.id) + ' · ' + esc(b.occupation) + ' · ' + esc(t('common.sample')),
    body: '<div class="consent-box"><div class="consent-list">' +
      '<div><span>' + esc(t('common.phone')) + '</span><strong>' + esc(b.phone || '—') + '</strong></div>' +
      '<div><span>' + esc(t('common.income')) + '</span><strong>' + money(b.income) + '</strong></div>' +
      '<div><span>' + esc(t('common.risk')) + '</span><strong>' + esc(t('risk.level.' + (b.risk || 'medium'))) + '</strong></div>' +
      '<div><span>' + esc(t('side.loans')) + '</span><strong>' + (loan ? esc(loan.id) : '—') + '</strong></div>' +
      (stats ? '<div><span>' + esc(t('rk.totalPayable')) + '</span><strong>' + money(loan.totalPayable) + '</strong></div>' +
        '<div><span>' + esc(t('rk.paid')) + '</span><strong style="color:#157A55">' + money(stats.paid) + '</strong></div>' +
        '<div><span>' + esc(t('rk.remaining')) + '</span><strong>' + money(stats.remaining) + '</strong></div>' : '') +
      '</div></div>' + (loan ? '<div class="progress" style="margin-top:14px"><span style="width:' + stats.progress.toFixed(1) + '%"></span></div>' : '') +
      '<p class="demo-note">' + esc(t('mb.note')) + '</p>',
    actions: [
      { label: esc(t('common.close')), variant: 'btn-ghost', onClick: closeModal },
      loan ? { label: esc(t('mln.viewSchedule')), variant: 'btn-soft', onClick: () => { closeModal(); openLoanSchedule(loan.id); } } : null
    ].filter(Boolean)
  });
}

/* ------------------------------ MFI: leads ------------------------------ */
function renderLeads() {
  const table = $('#leadsTable');
  if (!table) return;
  const leads = state.referrals.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const card = table.closest('article');
  if (card) card.hidden = !leads.length;
  const empty = $('#leadsEmpty');
  if (empty) empty.hidden = leads.length > 0;
  table.innerHTML =
    '<thead><tr><th>' + esc(t('common.id')) + '</th><th>' + esc(t('common.borrower')) + '</th><th>' + esc(t('common.partner')) + '</th>' +
    '<th class="num">' + esc(t('calc.borrowed')) + '</th><th class="num">' + esc(t('esc.estSavings')) + '</th>' +
    '<th>' + esc(t('common.date')) + '</th><th>' + esc(t('common.status')) + '</th><th></th></tr></thead><tbody>' +
    (leads.length ? leads.map(r =>
      '<tr><td class="strong">' + esc(r.id) + '</td><td>' + esc(r.borrowerName) + '<br /><span class="td-muted">' + esc(r.borrowerId) + '</span></td>' +
      '<td>' + esc(r.partner) + '<br /><span class="td-muted">' + r.rate + '% ' + esc(t('esc.rate')) + '</span></td>' +
      '<td class="num">' + money(r.amount) + '</td><td class="num" style="color:#157A55">' + money(r.estSavings) + '</td>' +
      '<td class="td-muted">' + esc(formatDate(r.date)) + '</td><td>' + statusBadge(r.status) + '</td>' +
      '<td class="row-actions"><button class="btn btn-ghost btn-sm" type="button" data-lead-view="' + esc(r.id) + '">' + esc(t('common.view')) + '</button>' +
      '<button class="btn btn-primary btn-sm" type="button" data-lead-loan="' + esc(r.id) + '">' + esc(t('ml.createLoan')) + '</button></td></tr>'
    ).join('') : '<tr><td colspan="8" class="tbl-empty">' + esc(t('ml.empty')) + '</td></tr>') + '</tbody>';
}
function openLeadDetails(id) {
  const r = state.referrals.find(x => x.id === id);
  if (!r) return;
  openModal({
    title: t('ml.leadTitle'),
    subtitle: esc(r.id) + ' · ' + esc(r.partner),
    body: '<div class="consent-box"><div class="consent-list">' +
      '<div><span>' + esc(t('common.borrower')) + '</span><strong>' + esc(r.borrowerName) + ' (' + esc(r.borrowerId) + ')</strong></div>' +
      '<div><span>' + esc(t('esc.rate')) + '</span><strong>' + r.rate + '%</strong></div>' +
      '<div><span>' + esc(t('calc.borrowed')) + '</span><strong>' + money(r.amount) + '</strong></div>' +
      '<div><span>' + esc(t('esc.informalTotal')) + '</span><strong>' + money(r.informalTotal) + '</strong></div>' +
      '<div><span>' + esc(t('esc.estRepay')) + '</span><strong>' + money(r.estRepay) + '</strong></div>' +
      '<div><span>' + esc(t('esc.estSavings')) + '</span><strong style="color:#157A55">' + money(r.estSavings) + '</strong></div>' +
      '<div><span>' + esc(t('common.status')) + '</span><strong>' + statusBadge(r.status) + '</strong></div>' +
      '</div></div><p class="demo-note">' + esc(t('ml.consent', { date: formatDate(r.date) })) + '</p>',
    actions: [
      { label: esc(t('common.close')), variant: 'btn-ghost', onClick: closeModal },
      { label: esc(t('ml.createLoan')), variant: 'btn-primary', onClick: () => { closeModal(); createLoanFromLead(r.id); } }
    ]
  });
}
function createLoanFromLead(id) {
  const r = state.referrals.find(x => x.id === id);
  if (!r) return;
  if (r.status === 'pending') r.status = 'contacted';
  state.selectedLoan = r.borrowerId === state.borrower.id ? (state.selectedLoan || '') : state.selectedLoan;
  save();
  navigate('mfi/loans');
  renderAll();
  const sel = $('#lBorrowerId');
  if (sel) sel.value = r.borrowerId;
  const amount = $('#lAmount');
  if (amount) amount.value = r.amount;
  const total = $('#lTotal');
  if (total) total.value = roundTo(r.amount * 1.1, 10);
  const count = $('#lCount');
  if (count) count.value = 6;
  const freq = $('#lFrequency');
  if (freq) freq.value = 'monthly';
  const due = $('#lFirstDue');
  if (due) due.value = addMonths(todayISO(), 1);
  syncLoanInstallment();
  toast(t('toast.leadTitle'), t('toast.leadBody', { id: r.id, status: t('status.contacted') }), 'gold');
  setTimeout(() => { const el = $('#lBorrowerId'); if (el) el.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth', block: 'center' }); }, 120);
}

/* ------------------------------ MFI: loans ------------------------------ */
function fillLoanBorrowerSelect() {
  const sel = $('#lBorrowerId');
  if (!sel) return;
  const previous = sel.value;
  sel.innerHTML = borrowerList().map(b =>
    '<option value="' + esc(b.id) + '">' + esc(b.id) + ' · ' + esc(b.name) + '</option>'
  ).join('');
  if (previous && borrowerList().some(b => b.id === previous)) sel.value = previous;
}
function syncLoanInstallment() {
  const total = num(($('#lTotal') || {}).value);
  const count = num(($('#lCount') || {}).value);
  const el = $('#lInstallment');
  if (el) el.value = total > 0 && count > 0 ? Math.round(total / count) : '';
}
function handleLoanSubmit(e) {
  e.preventDefault();
  const borrowerId = $('#lBorrowerId').value;
  const amount = num($('#lAmount').value);
  const total = num($('#lTotal').value);
  const count = num($('#lCount').value);
  const firstDue = $('#lFirstDue').value;
  const frequency = $('#lFrequency').value;
  let ok = true;
  const check = (id, valid, key) => { setFieldError(id, valid ? null : key); if (!valid) ok = false; };
  const borrower = borrowerList().find(b => b.id === borrowerId);
  check('lBorrowerId', !!borrower, 'mln.err.borrower');
  check('lAmount', amount >= 500, 'mln.err.amount');
  check('lTotal', total >= amount && total > 0, 'mln.err.total');
  check('lCount', count >= 1 && count <= 60, 'mln.err.count');
  check('lFirstDue', !!firstDue && /^\d{4}-\d{2}-\d{2}$/.test(firstDue) && !isNaN(parseISO(firstDue).getTime()), 'mln.err.date');
  check('lInstallment', total > 0 && count > 0, 'mln.err.installment');
  if (!ok) { toast(t('toast.errorTitle'), t('calc.fixErrors'), 'error'); return; }
  const loan = {
    id: nextLoanId(), borrowerId: borrower.id, borrowerName: borrower.name,
    amount: amount, totalPayable: total, frequency: frequency, count: Math.round(count),
    firstDue: firstDue, createdAt: todayISO(),
    installments: buildSchedule({ total: total, count: count, firstDue: firstDue, frequency: frequency })
  };
  state.loans.unshift(loan);
  if (borrower.id === state.borrower.id) state.selectedLoan = loan.id;
  addActivity('act.loan', { id: loan.id }, 'teal');
  save();
  renderAll();
  toast(t('toast.loanTitle'), t('toast.loanBody', { id: loan.id, amount: money(amount), name: borrower.name }), 'gold');
  $('#lAmount').value = 15000;
  $('#lTotal').value = 16500;
  $('#lCount').value = 6;
  $('#lFirstDue').value = addMonths(todayISO(), 1);
  syncLoanInstallment();
  openLoanSchedule(loan.id);
}
function renderLoanList() {
  const host = $('#loanList');
  if (!host) return;
  const badge = $('#loanCountBadge');
  if (badge) badge.textContent = state.loans.length;
  if (!state.loans.length) {
    host.innerHTML = '<p class="muted small">' + esc(t('mln.empty')) + '</p>';
    return;
  }
  host.innerHTML = state.loans.map(l => {
    const s = loanStats(l);
    return '<div class="loan-item"><div class="li-head"><div><strong>' + esc(l.id) + '</strong>' +
      '<small>' + esc(l.borrowerName) + ' · ' + esc(l.borrowerId) + '</small></div>' + statusBadge(s.remaining === 0 ? 'paid' : s.overdueCount ? 'overdue' : 'due') + '</div>' +
      '<div class="li-grid"><div><span>' + esc(t('rk.loanAmount')) + '</span><b>' + money(l.amount) + '</b></div>' +
      '<div><span>' + esc(t('rk.paid')) + '</span><b>' + money(s.paid) + '</b></div>' +
      '<div><span>' + esc(t('rk.remaining')) + '</span><b>' + money(s.remaining) + '</b></div></div>' +
      '<div class="progress"><span style="width:' + s.progress.toFixed(1) + '%"></span></div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:9px;gap:8px">' +
      '<small class="td-muted">' + s.paidInstallments + ' / ' + s.count + ' · ' + esc(freqLabel(l.frequency)) + '</small>' +
      '<button class="btn btn-ghost btn-sm" type="button" data-loan-view="' + esc(l.id) + '">' + esc(t('mln.viewSchedule')) + '</button></div></div>';
  }).join('');
}
function openLoanSchedule(id) {
  const loan = state.loans.find(l => l.id === id);
  if (!loan) { toast(t('toast.errorTitle'), t('toast.missing'), 'error'); return; }
  const s = loanStats(loan);
  const rows = loan.installments.map(i =>
    '<tr><td class="strong">' + i.no + '</td><td>' + esc(formatDate(i.due)) + '</td><td class="num">' + money(i.amount) + '</td>' +
    '<td>' + statusBadge(i.status) + '</td><td class="td-muted">' + (i.paidDate ? esc(formatDate(i.paidDate)) : '—') + '</td></tr>'
  ).join('');
  openModal({
    title: t('mln.scheduleTitle'),
    subtitle: esc(loan.id) + ' · ' + esc(loan.borrowerName) + ' · ' + money(loan.amount),
    wide: true,
    body: '<div class="progress" style="margin-bottom:14px"><span style="width:' + s.progress.toFixed(1) + '%"></span></div>' +
      '<div class="table-wrap"><table class="table table-compact"><thead><tr><th>#</th><th>' + esc(t('common.dueDate')) + '</th>' +
      '<th class="num">' + esc(t('common.amount')) + '</th><th>' + esc(t('common.status')) + '</th><th>' + esc(t('rk.paidOn')) + '</th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table></div>' +
      '<p class="demo-note">' + esc(t('mln.note')) + '</p>',
    actions: [{ label: esc(t('common.close')), variant: 'btn-ghost', onClick: closeModal }]
  });
}

/* -------------------------- MFI: installments -------------------------- */
let instFilterValue = 'all';
function installmentRows() {
  return state.loans.flatMap(l => l.installments.map(i => ({ loan: l, inst: i })))
    .sort((a, b) => String(a.inst.due).localeCompare(String(b.inst.due)) || a.inst.no - b.inst.no);
}
function renderInstallments() {
  const table = $('#installmentTable');
  if (!table) return;
  const q = (($('#instSearch') || {}).value || '').toLowerCase().trim();
  const all = installmentRows();
  const rows = all.filter(r => (instFilterValue === 'all' || r.inst.status === instFilterValue) &&
    (!q || r.loan.borrowerName.toLowerCase().includes(q) || r.loan.borrowerId.toLowerCase().includes(q) || r.loan.id.toLowerCase().includes(q)));
  table.innerHTML =
    '<thead><tr><th>' + esc(t('common.borrower')) + '</th><th>' + esc(t('common.loan')) + '</th><th>#</th>' +
    '<th>' + esc(t('common.dueDate')) + '</th><th class="num">' + esc(t('common.amount')) + '</th>' +
    '<th>' + esc(t('common.status')) + '</th><th></th></tr></thead><tbody>' +
    (rows.length ? rows.map(({ loan, inst }) =>
      '<tr><td><div class="tbl-avatar"><span class="avatar sm">' + esc(initials(loan.borrowerName)) + '</span><div><strong>' + esc(loan.borrowerName) + '</strong><br /><span class="td-muted">' + esc(loan.borrowerId) + '</span></div></div></td>' +
      '<td class="strong">' + esc(loan.id) + '</td><td>' + inst.no + '</td><td>' + esc(formatDate(inst.due)) + '</td>' +
      '<td class="num">' + money(inst.amount) + '</td><td>' + statusBadge(inst.status) + '</td>' +
      '<td class="row-actions">' + (inst.status === 'paid'
        ? '<button class="btn btn-ghost btn-sm" type="button" data-payment-view="' + esc(inst.ref) + '">' + esc(t('common.receipt')) + '</button>'
        : '<button class="btn btn-primary btn-sm" type="button" data-mark-paid="' + esc(loan.id) + '|' + inst.no + '">' + esc(t('common.markPaid')) + '</button>') +
      '</td></tr>'
    ).join('') : '<tr><td colspan="7" class="tbl-empty">' + esc(t('mi.noMatch')) + '</td></tr>') + '</tbody>';
  labelTables(table);
}
function markInstallmentPaid(loanId, no) {
  const loan = state.loans.find(l => l.id === loanId);
  const inst = loan && loan.installments.find(i => i.no === Number(no));
  if (!loan || !inst || inst.status === 'paid') return null;
  inst.status = 'paid';
  inst.paidDate = todayISO();
  inst.ref = nextPayRef();
  const payment = {
    ref: inst.ref, loanId: loan.id, borrowerId: loan.borrowerId, borrowerName: loan.borrowerName,
    installment: inst.no, amount: inst.amount, date: inst.paidDate, method: 'Cash collection (demo)'
  };
  state.payments.unshift(payment);
  if (loan.borrowerId === state.borrower.id) state.selectedLoan = loan.id;
  addActivity('act.payment', { n: inst.no, loan: loan.id }, 'teal');
  save();
  renderAll();
  return payment;
}
function openPaymentConfirm(loanId, no) {
  const loan = state.loans.find(l => l.id === loanId);
  const inst = loan && loan.installments.find(i => i.no === Number(no));
  if (!loan || !inst) { toast(t('toast.errorTitle'), t('toast.missing'), 'error'); return; }
  openModal({
    title: t('pay.title'),
    subtitle: esc(loan.borrowerName) + ' · ' + esc(loan.id),
    body: '<div class="consent-box"><div class="consent-list">' +
      '<div><span>' + esc(t('pay.borrower')) + '</span><strong>' + esc(loan.borrowerName) + ' (' + esc(loan.borrowerId) + ')</strong></div>' +
      '<div><span>' + esc(t('pay.loan')) + '</span><strong>' + esc(loan.id) + '</strong></div>' +
      '<div><span>' + esc(t('pay.installment')) + '</span><strong>' + inst.no + ' / ' + loan.installments.length + '</strong></div>' +
      '<div><span>' + esc(t('pay.due')) + '</span><strong>' + esc(formatDate(inst.due)) + '</strong></div>' +
      '<div><span>' + esc(t('common.status')) + '</span><strong>' + statusBadge(inst.status) + '</strong></div>' +
      '<div><span>' + esc(t('pay.amount')) + '</span><strong>' + money(inst.amount) + '</strong></div>' +
      '</div></div><p class="demo-note">' + esc(t('pay.body')) + '</p>',
    actions: [
      { label: esc(t('common.cancel')), variant: 'btn-ghost', onClick: closeModal },
      { label: esc(t('pay.confirm')), variant: 'btn-primary', onClick: () => {
          const payment = markInstallmentPaid(loanId, no);
          closeModal();
          if (!payment) return;
          toast(t('toast.paidTitle'), t('toast.paidBody', { ref: payment.ref }));
          openPaymentReceipt(payment.ref);
        } }
    ]
  });
}
function receiptHTML(payment, loan) {
  const stats = loanStats(loan);
  return '<div class="receipt">' +
    '<div class="receipt-head"><div><strong>DADON MUKTI</strong><br /><span>Demo Receipt — Sample Transaction</span></div>' +
    '<div style="text-align:right"><span>' + esc(t('pay.ref')) + '</span><br /><strong style="font-size:12px">' + esc(payment.ref) + '</strong></div></div>' +
    '<div class="receipt-rows">' +
      '<div><span>' + esc(t('rk.borrowerId')) + '</span><strong>' + esc(payment.borrowerId) + '</strong></div>' +
      '<div><span>' + esc(t('common.borrower')) + '</span><strong>' + esc(payment.borrowerName) + '</strong></div>' +
      '<div><span>' + esc(t('rk.loanId')) + '</span><strong>' + esc(payment.loanId) + '</strong></div>' +
      '<div><span>' + esc(t('common.installment')) + '</span><strong>' + payment.installment + ' / ' + loan.installments.length + '</strong></div>' +
      '<div><span>' + esc(t('common.date')) + '</span><strong>' + esc(formatDate(payment.date)) + '</strong></div>' +
      '<div><span>' + esc(t('common.status')) + '</span><strong>' + esc(t('status.paid')) + '</strong></div>' +
      '<div><span>' + esc(t('rk.remaining')) + '</span><strong>' + money(stats.remaining) + '</strong></div>' +
    '</div><div class="receipt-total"><span>' + esc(t('common.amount')) + '</span><span>' + money(payment.amount) + '</span></div>' +
    '</div><p class="demo-note">Demo Receipt — Sample Transaction. This receipt represents a simulated MFI-recorded payment, not independent proof of a real financial transaction.</p>';
}
function openPaymentReceipt(ref) {
  const payment = state.payments.find(p => p.ref === ref);
  if (!payment) { toast(t('toast.errorTitle'), t('toast.missing'), 'error'); return; }
  const loan = state.loans.find(l => l.id === payment.loanId);
  if (!loan) { toast(t('toast.errorTitle'), t('toast.missing'), 'error'); return; }
  openModal({
    title: t('pay.receiptTitle'),
    subtitle: esc(payment.ref) + ' · ' + esc(formatDate(payment.date)),
    body: receiptHTML(payment, loan),
    actions: [
      { label: esc(t('common.close')), variant: 'btn-ghost', onClick: closeModal },
      { label: '<svg class="ic ic-sm"><use href="#i-download"></use></svg> ' + esc(t('pay.download')), variant: 'btn-primary', onClick: () => downloadReceiptPDF(payment, loan) }
    ]
  });
}

/* --------------------------- MFI: payments --------------------------- */
function renderPayments() {
  const table = $('#paymentTable');
  if (!table) return;
  const badge = $('#paymentCountBadge');
  if (badge) badge.textContent = state.payments.length;
  const rows = state.payments.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
  table.innerHTML =
    '<thead><tr><th>' + esc(t('pay.ref')) + '</th><th>' + esc(t('common.date')) + '</th><th>' + esc(t('common.borrower')) + '</th>' +
    '<th>' + esc(t('common.loan')) + '</th><th>#</th><th class="num">' + esc(t('common.amount')) + '</th><th></th></tr></thead><tbody>' +
    (rows.length ? rows.map(p =>
      '<tr><td class="strong">' + esc(p.ref) + '</td><td>' + esc(formatDate(p.date)) + '</td>' +
      '<td>' + esc(p.borrowerName) + '<br /><span class="td-muted">' + esc(p.borrowerId) + '</span></td>' +
      '<td>' + esc(p.loanId) + '</td><td>' + p.installment + '</td><td class="num">' + money(p.amount) + '</td>' +
      '<td class="row-actions"><button class="btn btn-ghost btn-sm" type="button" data-payment-view="' + esc(p.ref) + '">' + esc(t('common.receipt')) + '</button></td></tr>'
    ).join('') : '<tr><td colspan="7" class="tbl-empty">' + esc(t('mp.empty')) + '</td></tr>') + '</tbody>';
}

/* ---------------------------- MFI: alerts ---------------------------- */
function daysLate(iso) {
  return Math.max(1, Math.round((Date.now() - parseISO(iso).getTime()) / 86400000));
}
function renderAlerts() {
  const host = $('#alertList');
  if (!host) return;
  const cards = [];
  state.loans.forEach(l => l.installments.filter(i => i.status === 'overdue').forEach(i => {
    cards.push({
      tone: 'high', title: t('alert.overdueTitle', { loan: l.id }),
      body: t('alert.overdueBody', { n: i.no, name: l.borrowerName, days: daysLate(i.due) }),
      meta: '<span class="badge badge-soft">' + esc(t('ma.demoLedger')) + '</span><span class="badge badge-danger">' + esc(t('risk.sev.high')) + '</span><span class="badge badge-soft">' + money(i.amount) + '</span>'
    });
  }));
  cards.push(
    { tone: 'high', title: t('alert.a1t'), body: t('alert.a1d'), meta: '<span class="badge badge-soft">' + esc(t('ma.samplePortfolio')) + '</span><span class="badge badge-danger">' + esc(t('risk.sev.high')) + '</span>' },
    { tone: 'medium', title: t('alert.a2t'), body: t('alert.a2d'), meta: '<span class="badge badge-soft">' + esc(t('ma.samplePortfolio')) + '</span><span class="badge badge-gold">' + esc(t('risk.sev.mid')) + '</span>' },
    { tone: 'low', title: t('alert.a3t'), body: t('alert.a3d'), meta: '<span class="badge badge-soft">' + esc(t('ma.samplePortfolio')) + '</span><span class="badge badge-teal">' + esc(t('risk.sev.low')) + '</span>' }
  );
  host.innerHTML = cards.map(c =>
    '<article class="card alert-card ' + c.tone + '"><h3><svg class="ic ic-sm"><use href="#i-alert"></use></svg>' + esc(c.title) + '</h3>' +
    '<p>' + esc(c.body) + '</p><div class="alert-meta">' + c.meta + '</div></article>'
  ).join('');
}

/* ---------------------------- MFI: reports ---------------------------- */
function renderReports() {
  if (!$('#reportChart')) return;
  const rows = PORTFOLIO.collection.slice(-6).map((v, i) => ({
    label: monthName(PORTFOLIO.collection.length - 6 + i),
    values: [{ v: v, cls: '', tip: fmt(v) + 'k' }, { v: PORTFOLIO.target.slice(-6)[i], cls: 'gold', tip: fmt(PORTFOLIO.target.slice(-6)[i]) + 'k' }]
  }));
  $('#reportChart').innerHTML = groupedBarsHTML(rows);
  const table = $('#reportTable');
  table.innerHTML =
    '<thead><tr><th>' + esc(t('report.col.borrower')) + '</th><th>' + esc(t('report.col.loan')) + '</th><th class="num">' + esc(t('report.col.amount')) + '</th>' +
    '<th class="num">' + esc(t('report.col.paid')) + '</th><th class="num">' + esc(t('report.col.outstanding')) + '</th></tr></thead><tbody>' +
    (state.loans.length ? state.loans.map(l => {
      const s = loanStats(l);
      return '<tr><td>' + esc(l.borrowerName) + '</td><td>' + esc(l.id) + '</td><td class="num">' + money(l.amount) + '</td>' +
        '<td class="num" style="color:#157A55">' + money(s.paid) + '</td><td class="num">' + money(s.remaining) + '</td></tr>';
    }).join('') : '<tr><td colspan="5" class="tbl-empty">' + esc(t('mr.empty')) + '</td></tr>') + '</tbody>';
  const product = $('#productTable');
  if (product) {
    const pars = ['1.8%', '2.1%', '1.4%'];
    product.innerHTML =
      '<thead><tr><th>' + esc(t('product.col.product')) + '</th><th class="num">' + esc(t('product.col.borrowers')) + '</th>' +
      '<th class="num">' + esc(t('product.col.portfolio')) + '</th><th class="num">' + esc(t('product.col.par')) + '</th></tr></thead><tbody>' +
      PORTFOLIO.distribution.map((d, i) =>
        '<tr><td><span class="swatch" style="background:' + d.color + ';display:inline-block;margin-right:8px"></span>' + esc(t(d.key)) + '</td>' +
        '<td class="num">' + Math.round(PORTFOLIO.borrowers * d.value / 100) + '</td><td class="num">' + d.value + '%</td><td class="num">' + pars[i] + '</td></tr>'
      ).join('') + '</tbody>';
  }
}

/* --------------------------- global rendering --------------------------- */
function updateBadges() {
  const pending = state.referrals.filter(r => r.status === 'pending').length;
  const badge = $('#mLeadBadge');
  if (badge) { badge.hidden = pending === 0; badge.textContent = pending; }
  const dot = $('#brefDot');
  if (dot) dot.hidden = !state.referrals.some(r => r.borrowerId === state.borrower.id);
}
function renderAll() {
  applyI18n();
  renderLandingPartners();
  renderBorrowerOverview();
  renderCalcResultsIfAny();
  renderRisk();
  renderEscape();
  renderReferrals();
  renderRinKhata();
  fillProfileForm();
  renderMfiOverview();
  renderBorrowerTable();
  renderLeads();
  fillLoanBorrowerSelect();
  renderLoanList();
  renderInstallments();
  renderPayments();
  renderAlerts();
  renderReports();
  updateBadges();
  labelTables(document);
  const visibleView = state.role === 'mfi' ? $('#view-mfi') : state.role === 'borrower' ? $('#view-borrower') : null;
  const activePage = visibleView ? $('.page.active', visibleView) : null;
  if (activePage && TITLE_KEYS[activePage.dataset.page]) {
    const titleEl = activePage.dataset.page.startsWith('mfi') ? $('#mTopTitle') : $('#bTopTitle');
    if (titleEl) titleEl.textContent = t(TITLE_KEYS[activePage.dataset.page]);
  }
  runCounters(document);
  paintGauges(document);
  paintDonuts(document);
}
function resetDemo() {
  const fresh = seedState();
  try { localStorage.removeItem(STORE_KEY); } catch (err) { /* storage may be blocked */ }
  state = fresh;
  save();
  applyI18n();
  fillCalcForm();
  renderAll();
  navigate(state.role ? state.role + '/overview' : 'home');
  toast(t('toast.resetTitle'), t('toast.resetBody'));
}

/* --------------------------- PDF receipt writer --------------------------- */
function pdfEscape(s) {
  return String(s == null ? '' : s).replace(/[^\x20-\x7E]/g, '-').replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}
function pdfColor(rgb) { return rgb.map(v => (v / 255).toFixed(3)).join(' '); }
function pdfTextOp(x, y, size, bold, color, text) {
  return 'BT /' + (bold ? 'F2' : 'F1') + ' ' + size + ' Tf ' + pdfColor(color) +
    ' rg 1 0 0 1 ' + x.toFixed(2) + ' ' + (842 - y).toFixed(2) + ' Tm (' + pdfEscape(text) + ') Tj ET';
}
function pdfRightText(xRight, y, size, bold, color, text) {
  const w = String(text).length * size * (bold ? 0.56 : 0.5);
  return pdfTextOp(xRight - w, y, size, bold, color, text);
}
function pdfRectOp(x, y, w, h, color) {
  return pdfColor(color) + ' rg ' + x + ' ' + (842 - y - h) + ' ' + w + ' ' + h + ' re f';
}
function buildPDF(ops) {
  const content = ops.join('\n');
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> /Contents 4 0 R >>',
    '<< /Length ' + content.length + ' >>\nstream\n' + content + '\nendstream',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = [];
  objects.forEach((o, i) => { offsets.push(pdf.length); pdf += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
  const xref = pdf.length;
  pdf += 'xref\n0 ' + (objects.length + 1) + '\n0000000000 65535 f \n';
  offsets.forEach(o => { pdf += String(o).padStart(10, '0') + ' 00000 n \n'; });
  pdf += 'trailer\n<< /Size ' + (objects.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF';
  return pdf;
}
function downloadReceiptPDF(payment, loan) {
  if (!payment) return;
  const stats = loan ? loanStats(loan) : { remaining: 0 };
  const instCount = loan ? loan.installments.length : payment.installment;
  const navy = [16, 42, 67], teal = [15, 139, 131], gold = [244, 181, 68],
    muted = [123, 140, 161], line = [227, 235, 243], ink = [16, 42, 67], soft = [72, 101, 129];
  const ops = [];
  ops.push(pdfRectOp(0, 0, 595, 132, navy));
  ops.push(pdfRectOp(0, 132, 595, 4, gold));
  ops.push(pdfTextOp(48, 60, 23, true, [255, 255, 255], 'DADON MUKTI'));
  ops.push(pdfTextOp(48, 84, 9.5, false, [169, 192, 211], 'Know Your Debt. Find a Fairer Way.'));
  ops.push(pdfTextOp(48, 108, 10, true, gold, 'DEMO RECEIPT - SAMPLE TRANSACTION'));
  ops.push(pdfTextOp(392, 58, 8, false, [169, 192, 211], 'PAYMENT AMOUNT'));
  ops.push(pdfTextOp(392, 78, 19, true, [255, 255, 255], payment.amount.toLocaleString('en-US') + ' BDT'));

  ops.push(pdfTextOp(48, 180, 17, true, ink, 'Payment Receipt'));
  ops.push(pdfTextOp(48, 200, 9.5, false, soft, 'Simulated MFI-recorded payment · demo data only'));
  ops.push(pdfRightText(547, 182, 8.5, false, muted, 'REFERENCE'));
  ops.push(pdfRightText(547, 200, 11, true, teal, payment.ref));

  const rows = [
    ['Borrower ID', payment.borrowerId],
    ['Borrower name', payment.borrowerName],
    ['Loan ID', payment.loanId],
    ['Payment reference', payment.ref],
    ['Payment date', formatDate(payment.date)],
    ['Installment number', payment.installment + ' of ' + instCount],
    ['Payment status', 'Paid (demo)'],
    ['Payment method', payment.method || 'Cash collection (demo)'],
    ['Remaining balance', stats.remaining.toLocaleString('en-US') + ' BDT']
  ];
  let y = 254;
  rows.forEach((row, i) => {
    if (i % 2 === 0) ops.push(pdfRectOp(48, y - 14, 499, 26, [249, 251, 254]));
    ops.push(pdfTextOp(58, y, 10, false, soft, row[0]));
    ops.push(pdfRightText(537, y, 10.5, true, ink, row[1]));
    y += 26;
  });

  ops.push(pdfRectOp(48, y + 6, 499, 1, line));
  ops.push(pdfTextOp(58, y + 34, 10, false, soft, 'Payment amount'));
  ops.push(pdfRightText(537, y + 40, 20, true, teal, payment.amount.toLocaleString('en-US') + ' BDT'));
  ops.push(pdfRectOp(48, y + 60, 499, 1, line));
  ops.push(pdfTextOp(58, y + 90, 10, false, soft, 'Demo ledger note'));
  ops.push(pdfTextOp(58, y + 108, 9, false, muted, 'Recorded by the MFI demo officer in Dadon Mukti. This document is generated'));
  ops.push(pdfTextOp(58, y + 122, 9, false, muted, 'from the demo ledger stored in this browser.'));

  ops.push(pdfRectOp(0, 748, 595, 1, line));
  ops.push(pdfTextOp(48, 774, 8.5, true, ink, 'Demo Receipt — Sample Transaction'));
  ops.push(pdfTextOp(48, 788, 8, false, muted, 'This receipt represents a simulated MFI-recorded payment. It is not independent proof of a real financial transaction.'));
  ops.push(pdfTextOp(48, 800, 8, false, muted, 'Dadon Mukti · Aethermind 2026 Innovation Challenge · Frontend prototype · No real money moved.'));
  ops.push(pdfTextOp(48, 812, 8, false, muted, 'Generated ' + formatDateTime(nowISO()) + ' in the borrower\'s browser.'));

  const pdf = buildPDF(ops);
  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'dadon-mukti-receipt-' + payment.ref + '.pdf';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  addActivity('act.receipt', { ref: payment.ref }, 'navy');
  save();
  toast(t('toast.receiptTitle'), t('toast.receiptBody') + ' · ' + payment.ref);
}

/* -------------------------------- events -------------------------------- */
function clearFormErrors(form) {
  if (!form) return;
  $$('.input, .select, .textarea', form).forEach(el => el.classList.remove('invalid'));
  $$('.err', form).forEach(el => { el.textContent = ''; });
  const box = $('.form-error', form);
  if (box) { box.hidden = true; box.textContent = ''; }
}
function handleLogin(e) {
  e.preventDefault();
  const form = e.currentTarget;
  clearFormErrors(form);
  const user = ($('#loginUser').value || '').trim().toLowerCase();
  const pass = $('#loginPass').value || '';
  const error = $('#loginError');
  if (!user || !pass) {
    if (!user) setFieldError('loginUser', 'calc.err.required');
    if (!pass) setFieldError('loginPass', 'calc.err.required');
    if (error) { error.hidden = false; error.textContent = t('auth.errEmpty'); }
    return;
  }
  setFieldError('loginUser', null);
  setFieldError('loginPass', null);
  if ((user === 'borrower' || user === 'mfi') && pass === 'demo123') { login(user); return; }
  if (error) { error.hidden = false; error.textContent = t('auth.err'); }
  setFieldError('loginPass', 'auth.errPass');
}
function handleRegister(e) {
  e.preventDefault();
  const form = e.currentTarget;
  clearFormErrors(form);
  const name = ($('#regName').value || '').trim();
  const income = num($('#regIncome').value);
  let ok = true;
  if (name.length < 2) { setFieldError('regName', 'calc.err.required'); ok = false; }
  if (income <= 0) { setFieldError('regIncome', 'calc.err.positive'); ok = false; }
  if (!ok) { toast(t('toast.errorTitle'), t('calc.fixErrors'), 'error'); return; }

  state.borrower = {
    id: state.borrower.id || 'DM-001',
    name: name,
    occupation: ($('#regOccupation').value || '').trim() || 'Borrower',
    income: income,
    phone: ($('#regPhone').value || '').trim()
  };
  addActivity('act.profile', {}, 'navy');
  save();
  form.reset();
  login('borrower');
}
function bindEvents() {
  const routeLinks = () => { const links = $('#navLinks'); if (links) links.classList.remove('open'); };

  document.addEventListener('click', e => {
    const hit = sel => e.target.closest(sel);
    const langBtn = hit('[data-lang]');
    if (langBtn) { setLang(langBtn.dataset.lang); return; }
    const roleBtn = hit('[data-switch-role]');
    if (roleBtn) { routeLinks(); switchRole(roleBtn.dataset.switchRole); return; }
    const demoBtn = hit('[data-demo-login]');
    if (demoBtn) { login(demoBtn.dataset.demoLogin); return; }
    if (hit('[data-logout]')) { logout(); return; }
    if (hit('[data-open-sidebar]')) { openSidebar(); return; }
    if (hit('[data-close-sidebar]')) { closeSidebar(); return; }
    const resetBtn = hit('[data-reset-demo]');
    if (resetBtn) {
      confirmDialog({ title: t('set.resetTitle'), body: t('set.resetBody'), confirmLabel: t('set.reset'), danger: true, onConfirm: resetDemo });
      return;
    }
    const refer = hit('[data-refer]');
    if (refer) { openConsentModal(refer.dataset.refer); return; }
    const planView = hit('[data-plan-view]');
    if (planView) { openPartnerDetails(planView.dataset.planView); return; }
    const refView = hit('[data-referral-view]');
    if (refView) { openReferralDetails(refView.dataset.referralView); return; }
    const instView = hit('[data-inst-view]');
    if (instView) { const p = instView.dataset.instView.split('|'); openInstallmentDetails(p[0], p[1]); return; }
    const mark = hit('[data-mark-paid]');
    if (mark) { const p = mark.dataset.markPaid.split('|'); openPaymentConfirm(p[0], p[1]); return; }
    const payView = hit('[data-payment-view]');
    if (payView) { openPaymentReceipt(payView.dataset.paymentView); return; }
    const loanView = hit('[data-loan-view]');
    if (loanView) { openLoanSchedule(loanView.dataset.loanView); return; }
    const leadView = hit('[data-lead-view]');
    if (leadView) { openLeadDetails(leadView.dataset.leadView); return; }
    const leadLoan = hit('[data-lead-loan]');
    if (leadLoan) { createLoanFromLead(leadLoan.dataset.leadLoan); return; }
    const borrowerView = hit('[data-borrower-view]');
    if (borrowerView) { openBorrowerDetails(borrowerView.dataset.borrowerView); return; }
    if (hit('.modal-backdrop')) { /* handled by backdrop listener */ }

    const routeEl = hit('[data-route]');
    if (routeEl) {
      e.preventDefault();
      routeLinks();
      const focus = routeEl.dataset.focus;
      const target = routeEl.dataset.route;
      navigate(target);
      if (focus === 'results') {
        setTimeout(() => {
          if (!state.calc) { const form = $('#calcForm'); if (form) form.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth', block: 'center' }); return; }
          const res = $('#calcResults');
          if (res) res.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth', block: 'start' });
        }, 220);
      }
      return;
    }
    const scrollEl = hit('[data-scroll]');
    if (scrollEl) {
      e.preventDefault();
      routeLinks();
      const target = scrollEl.dataset.scroll;
      if (target === 'top') { window.scrollTo({ top: 0, behavior: prefersReduced() ? 'auto' : 'smooth' }); return; }
      const doScroll = () => { const el = $(target); if (el) el.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth', block: 'start' }); };
      if (!$('#view-home').classList.contains('active')) { navigate('home'); setTimeout(doScroll, 260); }
      else doScroll();
      return;
    }
  });

  $('#navToggle').addEventListener('click', () => {
    const links = $('#navLinks');
    const open = links.classList.toggle('open');
    $('#navToggle').setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  const calcForm = $('#calcForm');
  if (calcForm) {
    calcForm.addEventListener('submit', handleCalcSubmit);
    ['cInstallment', 'cFrequency'].forEach(id => { const el = $('#' + id); if (el) el.addEventListener('input', syncFreqHint); });
    ['cInstallment', 'cFrequency'].forEach(id => { const el = $('#' + id); if (el) el.addEventListener('change', syncFreqHint); });
  }
  $('#loadSampleBtn').addEventListener('click', () => {
    state.calc = null;
    save();
    fillCalcForm();
    renderCalcResults(null);
    renderAll();
    $('#calcResults').innerHTML = '<article class="card empty-state" id="calcEmpty"><span class="icon-badge teal"><svg class="ic"><use href="#i-chart"></use></svg></span>' +
      '<h3>' + esc(t('calc.emptyTitle')) + '</h3><p class="muted">' + esc(t('calc.emptySub')) + '</p></article>';
    toast(t('calc.sample'), t('calc.note'));
  });

  const loginForm = $('#loginForm');
  if (loginForm) loginForm.addEventListener('submit', handleLogin);
  const registerForm = $('#registerForm');
  if (registerForm) registerForm.addEventListener('submit', handleRegister);
  $$('[data-auth-tab]').forEach(btn => btn.addEventListener('click', () => {
    const tab = btn.dataset.authTab;
    $$('[data-auth-tab]').forEach(b => {
      const on = b === btn;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $('#loginForm').hidden = tab !== 'signin';
    $('#registerForm').hidden = tab !== 'register';
  }));
  $$('[data-toggle-pass]').forEach(btn => btn.addEventListener('click', () => {
    const input = $('#' + btn.dataset.togglePass);
    if (input) input.type = input.type === 'password' ? 'text' : 'password';
  }));

  const profileForm = $('#profileForm');
  if (profileForm) profileForm.addEventListener('submit', handleProfileSubmit);
  const loanForm = $('#loanForm');
  if (loanForm) {
    loanForm.addEventListener('submit', handleLoanSubmit);
    ['lTotal', 'lCount'].forEach(id => { const el = $('#' + id); if (el) el.addEventListener('input', syncLoanInstallment); });
  }
  const borrowerSearch = $('#borrowerSearch');
  if (borrowerSearch) borrowerSearch.addEventListener('input', renderBorrowerTable);
  const instSearch = $('#instSearch');
  if (instSearch) instSearch.addEventListener('input', renderInstallments);
  const instFilter = $('#instFilter');
  if (instFilter) instFilter.addEventListener('click', e => {
    const b = e.target.closest('button[data-filter]');
    if (!b) return;
    instFilterValue = b.dataset.filter;
    $$('#instFilter button').forEach(x => x.classList.toggle('active', x === b));
    renderInstallments();
  });
  const rkSelect = $('#rkLoanSelect');
  if (rkSelect) rkSelect.addEventListener('change', e => { state.selectedLoan = e.target.value; save(); renderRinKhata(); });
  const stmt = $('#rkStatementBtn');
  if (stmt) stmt.addEventListener('click', openStatement);
  const leadRefresh = $('#leadRefresh');
  if (leadRefresh) leadRefresh.addEventListener('click', () => { renderAll(); toast(t('common.refresh'), t('common.demoData')); });
  const printBtn = $('#printReportBtn');
  if (printBtn) printBtn.addEventListener('click', () => window.print());

  window.addEventListener('hashchange', handleRoute);
  window.addEventListener('scroll', () => {
    const nav = $('#siteNav');
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 12);
  }, { passive: true });
  window.addEventListener('resize', () => { if (window.innerWidth > 960) closeSidebar(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeModal(); closeSidebar(); const links = $('#navLinks'); if (links) links.classList.remove('open'); }
  });
}

/* --------------------------------- boot --------------------------------- */
function init() {
  applyI18n();
  fillCalcForm();
  fillLoanBorrowerSelect();
  const due = $('#lFirstDue');
  if (due && !due.value) due.value = addMonths(todayISO(), 1);
  const instInput = $('#lInstallment');
  if (instInput) { instInput.readOnly = true; instInput.setAttribute('aria-readonly', 'true'); }
  syncLoanInstallment();
  renderAll();
  bindEvents();
  handleRoute();
  initReveal();
  try { if (!localStorage.getItem(STORE_KEY)) save(); } catch (err) { /* ignore */ }
  const nav = $('#siteNav');
  if (nav) nav.classList.toggle('scrolled', window.scrollY > 12);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();

