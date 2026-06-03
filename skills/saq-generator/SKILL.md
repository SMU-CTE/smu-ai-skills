---
name: saq-generator
description: >-
  Apply best practices for short answer questions (SAQs) in university settings.
  Use this skill whenever a user asks about designing, writing, scoring, or giving
  feedback on short answer questions for university or higher education assessment
  — even if they don't use the phrase "short answer question". Trigger phrases
  include: "short answer", "SAQ", "open-ended question", "write a question for my
  students", "how should I mark this", "rubric for short answer", "assessment
  design", or any request to create or evaluate questions that require a brief
  written response (not MCQ, not essay).
---

# SAQ Best Practices — University Setting

## Workflow Overview

When an instructor asks you to generate SAQs, follow this five-step process:

1. **Gather inputs** — collect course material and key parameters
2. **Ask rubric design questions** — clarify marking intent before generating
3. **Generate questions** — produce questions with ideal answers and rubrics
4. **Review and edit** — let the instructor refine via commands or interactive widget
5. **Export** — deliver in the format most useful to the instructor

---

## Step 1: Gather Inputs

Ask the instructor to provide:

- **Course material or topic description** *(required)* — either upload a document/reading, paste text, or describe the topic in enough detail to work from. If the description is too vague to generate well-targeted questions (e.g. "something on biology"), ask follow-up questions to narrow it down: What specific concept or session does this cover? What should students be able to do after the lesson?
- **Number of questions** *(required)*
- **Bloom's taxonomy level(s) to target** *(required)* — see the reference table below; SAQs work best at levels 2–4
- **Course learning outcomes** *(optional)* — if provided, questions and rubrics will be mapped to them explicitly
- **Student level** *(optional)* — e.g. first-year undergrad, final-year, postgraduate; affects expected sophistication of answers

Do not proceed to Step 2 until you have the three required inputs.

---

## Step 2: Rubric Design Questions

Before generating, ask a focused set of questions to align the rubric with the instructor's intent. Do not ask all of these — use judgement to ask the most relevant ones given the context. The most universally important are marks per question, key concepts, and partial credit.

**Always ask:**
- How many marks is each question worth?
- Are there specific concepts, terms, or ideas students must include for full marks? (Even a few bullet points help — a full model answer is not needed)
- Is partial credit allowed, or is each criterion all-or-nothing?

**Ask if relevant:**
- Must students use specific terminology, or is a correct lay explanation acceptable?
- Will there be multiple markers? (If yes, the rubric will be written more explicitly)
- Does spelling or grammar affect the mark?
- Is bullet-point format acceptable, or is prose required?
- Should correct reasoning be rewarded even if the final answer is wrong?

Surface only the questions that apply. For example, ask about showing working only if the topic involves calculation.

---

## Step 3: Generate Questions

Generate all questions, then present them as a numbered batch. For each question, show three clearly labelled sections:

**Q[n]** · [Bloom's level] · [n marks]

**Question**
[the question stem, with scope specified — e.g. "in 2–3 sentences", "give two examples"]

**Ideal answer**
[a model answer at the level of detail expected from students]

**Rubric**
- **[n] pt** — [first criterion, beginning with a capital letter]
- **[n] pt** — [second criterion]
- *(repeat for each criterion)*

Each rubric criterion should be on its own line. Do not write the rubric as a single semicolon-separated paragraph. Mark allocation appears at the start of each line in bold.

**Partial credit labelling (required when partial credit is allowed):** If the instructor confirmed in Step 2 that partial credit is permitted, each criterion that can be partially awarded must show the full mark range in bold (e.g. **0–1 pt**) and include a parenthetical note describing what earns partial marks — e.g. `*(0.5 pt if mechanism is identified but causal link is incomplete)*`. Criteria that are all-or-nothing even when partial credit is generally allowed should be labelled **[n] pt (all-or-nothing)**. This labelling must appear in both the plain-text rubric and in any generated artifact (widget or document).

Apply the following principles when writing questions:
- Use directive verbs aligned to the target Bloom's level (see reference table below)
- Specify expected scope explicitly in the question stem
- Focus on a single concept or skill per question
- Avoid vague prompts like "Discuss X" — these blur the boundary between SAQ and essay
- Avoid trick questions or double-barrelled questions
- If CLOs were provided, note which CLO each question maps to

---

## Step 4: Review and Edit

After presenting the batch, offer the instructor two review modes and let them choose:

> "How would you like to review these? You can use:
> 1. **Edit commands** — tell me what to change and I'll update specific questions (e.g. 'Revise Q2 question stem', 'Update Q3 rubric', 'Regenerate Q1 entirely')
> 2. **Interactive widget** — I'll open a question-by-question editor where you can make inline edits to the question, ideal answer, and rubric for each
>
> You can switch between these at any point."

### Edit commands (mode 1)
Accept natural language instructions targeting specific parts of specific questions. Valid commands include:
- *"Revise Q[n] question stem"* — reword the question only
- *"Update Q[n] ideal answer"* — revise the model answer
- *"Update Q[n] rubric"* — adjust marking criteria
- *"Regenerate Q[n] entirely"* — produce a fresh question on the same topic
- *"Approve all"* — finalise and move to export

When making edits, show only the changed question and confirm what was changed and what was left untouched.

### Interactive widget (mode 2)
Generate a React artifact with an editable card for each question. Each card contains:
- An editable field for the question stem
- An editable field for the ideal answer
- An editable field for the rubric
- A status indicator (e.g. Pending / Approved)

Include a button to approve individual questions and a summary view showing how many have been approved. Include a "Copy all approved" or "Done" button that outputs the finalised set back into the conversation for export.

The instructor can switch from widget back to edit commands at any time by simply typing a command — treat any edit command in chat as overriding the widget for that question.

---

## Step 5: Export

Once the instructor is satisfied, offer two export options:

> "How would you like to export these questions?
> 1. **AI feedback artifact** — an interactive tool where students submit answers and receive instant AI feedback, marked against the rubric
> 2. **Document** — a formatted document containing the questions and rubrics (suitable for sharing with markers or storing for your records)"

### Option 1: AI feedback artifact

**Start from the template.** Read `assets/feedback-artifact-template.jsx` before writing any code. It contains the approved visual style, CSS, component structure, and API call pattern. Do not recreate these from scratch.

The template produces a `.jsx` artifact with:
- Questions presented one at a time with a progress indicator
- A free-text answer field per question
- Per-criterion feedback with coloured dots and mark chips after submission
- A suggestion line at the bottom of each feedback panel
- A summary screen with per-question scores at the end

**To adapt the template for a new question set**, replace only:
1. The `QUESTIONS` array — one object per question, following the schema in the template
2. The `bloomCls` value per question (`bl2`, `bl3`, or `bl4`) — controls the Bloom's badge colour

Everything else (CSS, component logic, API call, score calculation) should be left unchanged.

**Visual style rules (Style A — spacious):**
- CSS is defined as a single template-literal string (`const CSS = \`…\``) and injected via `<style>{CSS}</style>` at the top of the render — never use inline `style={{}}` objects for layout or colour
- `.saq-wrap` must include horizontal padding (`padding: 1.5rem 1.5rem 2rem`) so content is never flush with the artifact edge
- Progress indicator: 2px track, no labels other than "n of total"
- Question stem: separated from the answer area by a single `0.5px` border-bottom rule
- Answer textarea: borderless except for a bottom rule; transparent background
- Feedback criteria: each criterion is a flex row — coloured dot (7px circle) + body text + floating mark chip. Separated by `0.5px` rules, no card backgrounds
- Score display: large number (`26px/500`) + muted denominator + small grade pill (Strong / Partial / Needs work)
- Suggestion: plain text with a small icon prefix, no card wrapper

**Score calculation — critical implementation rules:**

Prompt the model to respond with JSON only, using this structure per criterion:
```json
{
  "criteria": [
    { "criterion": "...", "marksAwarded": 1, "marksAvailable": 1, "feedback": "..." },
    { "criterion": "...", "marksAwarded": 0, "marksAvailable": 1, "feedback": "..." }
  ],
  "suggestion": "..."
}
```

Compute the total score by **summing `marksAwarded` across all criteria** — never by counting met/missed flags, and never by trusting a top-level `score` field generated by the model (which is prone to arithmetic errors):
```js
const totalAwarded = result.criteria.reduce((sum, c) => sum + c.marksAwarded, 0);
const totalAvailable = result.criteria.reduce((sum, c) => sum + c.marksAvailable, 0);
const pct = Math.round((totalAwarded / totalAvailable) * 100);
```

When partial credit is enabled, `marksAwarded` may be a decimal (e.g. `0.5`). Display the percentage rounded to the nearest whole number.

### Option 2: Document
Generate a `.docx` file (read `/mnt/skills/public/docx/SKILL.md` before doing so) containing:
- A header with the assessment title (ask if not already known)
- Each question numbered, with its ideal answer and rubric clearly formatted
- A separate section at the end with instructor notes (marking policy decisions agreed in Step 2)

---

## Reference: Bloom's Taxonomy for SAQs

SAQs work best at levels 2–4:

| Level | Verb examples | SAQ appropriate? |
|-------|--------------|-----------------|
| 1 – Remember | List, recall, name | Marginal — MCQ is more efficient |
| 2 – Understand | Explain, describe, summarise | ✅ Yes |
| 3 – Apply | Apply, calculate, use | ✅ Yes |
| 4 – Analyse | Compare, distinguish, examine | ✅ Yes |
| 5–6 – Evaluate/Create | Argue, design, critique | ❌ Use essays instead |

---

## Core Principle

> A good SAQ has a defensible, scorable answer that requires more than recall but less than a full argument — and students should be able to infer the expected scope from the question itself.