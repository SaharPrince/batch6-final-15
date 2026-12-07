---
name: mcq-maker
description: Create high-quality multiple-choice questions (MCQs), quizzes, practice tests, and flashcards from a topic, pasted notes, or an uploaded document (PDF, Word, slides, text). Make sure to use this skill whenever the user asks for MCQs, a quiz, a test, an exam paper, practice questions, a question bank, "test me on...", flashcards, or wants to turn study material into questions, even if they don't say "multiple choice". Also use it when they want an answer key, explanations, difficulty levels, or a quiz exported as a document.
---

# MCQ Maker

Turn a topic or source material into well-constructed multiple-choice questions. The goal is questions that actually test understanding: one clearly correct answer, plausible wrong answers, and a short explanation that teaches.

## Step 1: Pin down the request

Infer as much as possible from the message and any attached material before asking anything. The details that matter:

- **Source**: a topic from general knowledge, pasted text, or an uploaded file. If a file is uploaded and its content isn't already in context, read it first (use the file-reading skill if available). When a source is given, every question must be answerable from that source; don't bring in outside facts that the material doesn't support.
- **Number of questions**: default to 5 for chat quizzes, 10 for documents, unless specified.
- **Difficulty / audience**: default to a mix (easy, medium, hard) pitched at the apparent level of the material. Honor stated levels such as "grade 8", "undergraduate", "MDCAT/SAT/GRE-style", or "interview prep".
- **Options per question**: default to 4 (A to D).
- **Language**: write in the language the user writes in, unless asked otherwise.
- **Output form**: see Step 4.

If something essential is missing (for example, "make me a quiz" with no topic or file), ask one short question. Otherwise state your assumptions in a line and proceed; the user can adjust.

## Step 2: Plan coverage

Before writing, decide what each question tests. Spread questions across the material's key ideas rather than clustering on one section, and mix cognitive levels: recall (what/which), understanding (why/explain), application (given this scenario, what happens), and analysis (compare, diagnose, evaluate). Early questions can be easier; don't make the whole set trivia.

## Step 3: Write good questions

Each question needs a stem, one correct answer, and distractors.

**Stem**
- Ask one clear thing, in a complete sentence or a direct question that can be understood without reading the options.
- Put shared wording in the stem, not repeated in every option.
- Prefer positive phrasing. Avoid "Which is NOT..." unless it is genuinely the best way to test the idea, and capitalize NOT if used.

**Correct answer**
- Exactly one option must be defensible as correct. Re-check this for every question; ambiguity is the most common failure.
- Vary which letter is correct across the set so there's no pattern. Avoid "all of the above" and "none of the above".

**Distractors**
- Base them on real misconceptions, common errors, or near-miss concepts, so a student who half-knows the topic is tempted.
- Keep options similar in length, grammar, and specificity to the correct answer. A noticeably longer or more detailed option gives the answer away.
- Don't make wrong answers silly, and don't use absolutes ("always", "never") as a tell.
- Make sure no option is partly correct in a way that makes two answers valid.

**Explanation**
- One to three sentences on why the right answer is right and, where useful, why the most tempting distractor is wrong.
- When working from a source, point to where the answer comes from (section, page, or paraphrase of the passage).

**Quality check before delivering**: for each question, confirm the answer is correct and unique, the key is right, options are parallel, and nothing in the stem hints at the answer. Fix problems silently rather than shipping them.

## Step 4: Deliver in the right form

Pick the form that fits the request:

- **Take the quiz now / practice / "test me"**: use the `quiz_display_v0` tool if it is available. It renders an interactive quiz (and flashcards) with scoring. Give each question an id, plausible options, the correct option id, a concise explanation, and an optional hint. Add a short title and description. Don't repeat the whole quiz in prose afterward; a one-line framing is enough.
- **Printable test, handout, or exam paper**: create a Word document (.docx) or PDF following the matching skill, with numbered questions, options A to D, and the answer key on a separate final page (or a separate student/teacher version if asked). Name the file after the topic.
- **Question bank or import into another tool**: if they want a spreadsheet or CSV, use the xlsx skill with columns like Question, Option A to D, Correct, Explanation, Difficulty, Topic.
- **Just show me the questions in chat** (or no quiz tool is available): use plain text in this format:

```
**1.** Question stem?
A. Option
B. Option
C. Option
D. Option

**Answer:** C. Short explanation.
```

For text output, put answers right after each question only if the user wants self-checking; for a "test myself" request, put the answer key together at the end so they can attempt first.

## Step 5: Offer a next step

End with a single short line offering a useful follow-up, such as making it harder, adding more questions, focusing on weak topics, or exporting to a document. Don't over-explain what you did.

## Special cases

- **Math and science**: make distractors the results of typical mistakes (sign errors, unit slips, wrong formula), and show brief working in the explanation.
- **Language learning**: test usage in context rather than isolated translation where possible.
- **Sensitive or contested topics**: stick to well-established facts; avoid questions whose "correct" answer is a matter of opinion.
- **Very thin source material**: write fewer, better questions and say so, rather than padding with filler.
- **Requests to match an exam style** (SAT, GRE, board exams, certifications): imitate the format and difficulty, but write original questions; never reproduce copyrighted exam items.
