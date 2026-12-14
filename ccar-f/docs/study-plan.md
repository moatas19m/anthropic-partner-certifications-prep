# A study plan using this kit

This plan assumes 1–2 hours a day alongside a full-time job, over about three weeks. Compress it if you have more time. Each step uses a tool in this repository, and everything runs in the browser and saves progress locally.

## Week 0 — Orientation (1–2 sessions)
1. Read the [exam guide page](../exam-guide/) for format, scoring and the full syllabus, then the official guide PDF end to end, especially the task statements and the 12 sample questions.
2. Take the free Anthropic Academy courses that match the domains. *Claude Code in Action*, *Building with the Claude API*, *Introduction to Model Context Protocol* and *Introduction to Agent Skills* cover most of the syllabus.
3. Skim [exam-vs-current-docs.md](exam-vs-current-docs.md) so the renamed and changed features don't trip you up.

## Week 1 — Find your blind spots
1. Run the **[diagnostic](../diagnostic/)**: 30 questions, one per task statement. Mark *Sure* or *Unsure* honestly, because the useful output is the list of things you were sure about and still got wrong.
2. Use the diagnostic's **Study all weak tasks** button, which opens exactly those flashcards.
3. Take **[Exam 1](../exam-1/)** with hints allowed. Treat it as a learning pass, not a measurement.

## Week 2 — Close the gaps
1. Work the **[flashcards](../flashcards/)** for your weak tasks until each is marked *Got it*, then run the *Not mastered* filter across the whole syllabus.
2. Take each domain's **20-question topic quiz** (the Quizzes tab on the flashcards page). Every answer links back to the cards that explain it.
3. Prioritise by weight. A weak Domain 1 (27%) costs more than a weak Domain 5 (15%).

## Week 3 — Measure, under exam conditions
1. Take **[Exam 2](../exam-2/)** (harder) with **no hints**. Mark *Unsure* instead of reaching for a hint.
2. Take **[Exam 3](../exam-3/)** in *Sitting* mode, which draws 4 random scenarios like the real exam. Repeat it on another day for a different draw.
3. Use *Retry wrong* after each exam, and re-run the diagnostic for a fresh draw.

**Ready when:** you score 720+ hint-free on two different sittings, with zero or near-zero *sure but wrong* answers. A confident wrong answer means you hold a misconception, and that matters more than a lucky right one.

## Habits that matter on exam day
- When the stem says **deterministic**, **guarantee** or **must**, the answer is usually code (hooks, gates, validation), not a prompt instruction.
- When two options both work, choose the one that fixes the **root cause** at the **lowest cost and complexity**.
- Watch for options that are *right but incomplete*. They are the hardest distractors in this kit, and in the real exam.
- The longest answer is not more likely to be correct. The distractors here are length-matched so you can't use length as a tell.
