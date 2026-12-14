# Anthropic partner certifications prep

Free, open-source study kits for Anthropic's Claude certifications. Each kit has practice exams with detailed analytics, flashcards, topic quizzes and a blind-spot diagnostic. Everything is plain HTML and JavaScript, so it runs in the browser with no installs, accounts or tracking.

> [!IMPORTANT]
> **Unofficial.** This project is not affiliated with, endorsed by or reviewed by Anthropic. The questions are **original practice material, not real exam questions**, and passing these mocks does not guarantee passing the real exam. Read the full [disclaimer](DISCLAIMER.md) before you rely on anything here.

**▶ Use it online:** https://moatas19m.github.io/anthropic-partner-certifications-prep/

| Certification | Status | What's in the kit |
|---|---|---|
| [Claude Certified Architect – Foundations (CCAR-F)](ccar-f/) | ✅ Available | Exam guide and syllabus page, 3 practice exams (210 questions), 120 flashcards, 5 × 20-question topic quizzes, a 30-question diagnostic, a study plan, docs |
| Claude Certified Architect – Professional (CCAR-P) | 🛠 Planned | Will target the guide that takes effect on 7 December 2026 |

---

## CCAR-F kit

### What's inside

| Tool | Path | What it does |
|---|---|---|
| **Exam guide** | [`ccar-f/exam-guide/`](ccar-f/exam-guide/) | One page with everything about the exam: format, how scoring works (scaled, criterion-referenced, domain percentages for information only), retake policy, the six scenarios with their primary domains, and all 30 task statements by domain and weight. Each shows how many cards and questions the kit has for it, with links to its flashcards. |
| **Diagnostic** | [`ccar-f/diagnostic/`](ccar-f/diagnostic/) | One question for each of the 30 task statements, drawn at random from all 210 exam questions. You mark Sure or Unsure before answering. The results separate *sure but wrong* (blind spots), *wrong*, and *right but shaky*, and link each one to its flashcards. |
| **Flashcards and quizzes** | [`ccar-f/flashcards/`](ccar-f/flashcards/) | 120 cards covering every task statement: concepts, worked cases, exam traps, comparisons and recall. Ten focus areas are flagged and covered in extra depth. Five scenario quizzes (one per domain, 20 questions each), where every answer links to the cards that explain it. Mastery tracking per domain. |
| **Exam 1** | [`ccar-f/exam-1/`](ccar-f/exam-1/) | 60 questions in the real exam's style, covering all six scenarios, plus 3 typed-reasoning questions. |
| **Exam 2 (hard)** | [`ccar-f/exam-2/`](ccar-f/exam-2/) | 60 harder questions with longer setups and more answers that are partly right. |
| **Exam 3 (bank)** | [`ccar-f/exam-3/`](ccar-f/exam-3/) | A bank of 90 questions. **Sitting** mode draws 4 random scenarios, as the real exam does. **Full** mode uses the whole bank. **Retry** mode repeats your wrong answers. |
| **Docs** | [`ccar-f/docs/`](ccar-f/docs/) | [Exam format and official guide links](ccar-f/docs/exam-guide.md) · [Study plan](ccar-f/docs/study-plan.md) · [Where the exam and today's docs disagree](ccar-f/docs/exam-vs-current-docs.md) · [Sources](ccar-f/docs/sources.md) |

### Analytics in every exam
- **Scaled score** out of 1,000 (linear: 100 + 900 × share correct). Anthropic doesn't publish its conversion, so treat 720 as roughly 69%.
- **Hint-free score** next to the score with hints, since hinted answers don't reflect exam-day readiness.
- **Breakdowns** by domain (weighted as on the real exam) and by scenario.
- **Calibration matrix**: sure/unsure against right/wrong. *Sure but wrong* is the number to drive to zero.
- **Time per question**, with no countdown and a pause button.
- **Review** of every question with the reasoning for each option, plus **Retry wrong**.
- **Copy results** gives a plain-text summary you can paste into an AI assistant to get a study plan built around your weak task statements.
- **Typed-reasoning questions**: you explain your answer, then check it against the key points.

### Design choices
- **Distractors are length-matched.** The correct answer is not reliably the longest or most detailed option, and this was checked with a script for every bank.
- **Every question is tagged** with its scenario, domain and task statement (1.1–5.6). That's what lets the diagnostic and quizzes link into the flashcards.
- **Exam framing first.** Where Claude Code or the API has changed since the guide was written, the cards teach both versions and tell you which one the exam expects. See [exam-vs-current-docs.md](ccar-f/docs/exam-vs-current-docs.md).

## How to use it

**Online:** open the [GitHub Pages site](https://moatas19m.github.io/anthropic-partner-certifications-prep/) and start with the diagnostic.

**Offline:**
```bash
git clone https://github.com/moatas19m/anthropic-partner-certifications-prep.git
cd anthropic-partner-certifications-prep
python3 -m http.server 8000     # any static server works
# open http://localhost:8000/
```
Opening the HTML files directly (`file://`) also works in most browsers.

**Suggested order:** read the [exam guide page](https://moatas19m.github.io/anthropic-partner-certifications-prep/ccar-f/exam-guide/) → diagnostic → flashcards for your weak tasks → Exam 1 with hints → topic quizzes → Exam 2 without hints → Exam 3 sittings until you score 720+ hint-free twice. The full plan is in [study-plan.md](ccar-f/docs/study-plan.md).

**Your data:** progress is stored in your browser's `localStorage` and never leaves your machine. Clearing site data resets it. Use a different browser profile if you want separate attempts.

## Official exam guides

Anthropic's exam guides are **linked, not copied**, because they're Anthropic's documents and come with no licence to redistribute them. See [ccar-f/docs/exam-guide.md](ccar-f/docs/exam-guide.md) for the current download links and the Partner Academy certification pages. Always check you're studying the guide version that applies on your exam date.

## Repository layout
```
.
├── index.html                 # landing page (GitHub Pages)
├── ccar-f/
│   ├── index.html             # CCAR-F hub
│   ├── exam-guide/            # format, scoring, retakes, scenarios, full syllabus
│   ├── diagnostic/            # loads the three exam banks
│   ├── flashcards/            # cards.js, quizzes.js
│   ├── exam-1/ exam-2/ exam-3/  # index.html + questions.js each
│   └── docs/                  # exam guide links, study plan, sources, doc deltas
├── DISCLAIMER.md
└── LICENSE
```
The question banks are plain JavaScript data files (`questions.js`, `cards.js`, `quizzes.js`), so they're easy to read, fix or reuse.

## Contributing

Corrections are very welcome, especially when the docs change. Please open an issue or PR with:
- the question or card id (for example `exam-3 / c7`, or flashcard `1.3-2`)
- what's wrong, with a link to the Anthropic doc that shows it

**Don't submit questions recalled from the real exam.** Candidates agree to a confidentiality agreement, and such contributions will be removed.

## Credits

Built by [@moatas19m](https://github.com/moatas19m) while preparing for CCAR-F (passed, November 2026). The content was drafted with the help of Claude, then checked against Anthropic's documentation. See [sources](ccar-f/docs/sources.md) for what was used.

## License

[MIT](LICENSE). "Claude" and "Anthropic" are trademarks of Anthropic, PBC, used here only to describe what the material is for.
