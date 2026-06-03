---
name: mcq-generator
description: >
  Generate high-quality, research-aligned multiple choice questions (MCQs) for higher education
  assessment. Use this skill whenever a user wants to create MCQs, quiz questions, or test items
  from source materials — uploaded documents, PDFs, or web links. Always trigger this skill when
  the user mentions creating MCQs, multiple choice questions, quiz banks, or assessment items,
  especially when they provide course materials, readings, or specify Bloom's taxonomy levels.
  The skill requires: (1) source material (upload or URL), (2) number of questions, and
  (3) a Bloom's taxonomy distribution. It applies evidence-based item-writing principles and
  actively corrects for known AI-generation flaws.
---
 
# MCQ Generator Skill
 
Generates psychometrically sound MCQs for higher education, grounded in the item-writing
literature (Haladyna, Downing & Rodriguez; Case & Swanson/NBME guidelines) and explicitly
correcting for common AI generation failure modes.
 
---
 
## Step 1 — Gather Required Inputs
 
Before generating anything, confirm you have all three required inputs. If any are missing,
ask for them before proceeding.
 
### 1a. Source Material
The user must provide content to base questions on. Accept any of:
- **Uploaded files**: PDFs, Word docs, text files, slides (read via file tools)
- **URLs**: Web pages with non-paywalled content (fetch via `web_fetch`)
- **Pasted text**: Direct content in the conversation
If no source material is provided, say:
> "To generate accurate, content-valid MCQs I'll need source material to work from — please
> upload a document or paste the text you'd like me to base the questions on, or share a URL
> to non-paywalled content."
 
### 1b. Number of Questions
Ask if not specified. Recommended range: 5–40 per session for quality control.
 
### 1c. Bloom's Taxonomy Distribution
The user must specify how many questions at each feasible Bloom's level.
Feasible MCQ levels (with guidance to share if needed):
 
| Level | What it tests | Example verb in stem |
|---|---|---|
| **1 – Remember** | Recall of facts, definitions, terminology | "Which of the following defines…", "What is…" |
| **2 – Understand** | Interpretation, paraphrasing, classification | "Which best explains…", "What does X mean in this context…" |
| **3 – Apply** | Using knowledge in a new scenario | "A student encounters… which approach should they take?" |
| **4 – Analyse** | Breaking down, identifying relationships, comparing | "Which finding best supports the conclusion that…" |
 
> Note: Evaluate (Level 5) and Create (Level 6) are very difficult to assess validly with MCQs
> and are generally excluded from MCQ design — advise the user accordingly if they request them.
 
If the user hasn't specified a distribution, suggest a research-informed default and ask for
confirmation:
- Remember: 20%
- Understand: 30%
- Apply: 30%
- Analyse: 20%
### 1d. Content Exclusions (optional)
The user may specify topics, sections, or content types to exclude from questions (e.g. "no biographical details", "skip the methodology section", "focus only on theoretical content"). If specified, note these exclusions and apply them during the content mapping step — do not generate any items that require knowledge of excluded content, even as distractors.
 
---
 
## Step 2 — Read and Analyse the Source Material
 
Before writing a single question:
1. Read the full source material carefully
2. Identify the **key concepts, distinctions, processes, and relationships** present
3. Note **common misconceptions** or errors a student might make (these will anchor distractors)
4. Map content to the requested Bloom's distribution — identify which sections/concepts are
   suited to which cognitive level
5. Do NOT begin generating questions until this mapping is complete
---
 
## Step 3 — Generate Questions
 
Generate all questions using the principles below. Work through the Bloom's levels in order,
completing each level's quota before moving to the next.
 
### Stem Writing Rules
 
- **One problem per stem**: The stem must pose a single, clearly defined question
- **Positive phrasing**: Avoid "which is NOT" constructions unless genuinely necessary;
  if used, CAPITALISE the negative word
- **Cover test**: The stem should be answerable (at least partially) before seeing the options
- **No window dressing**: Remove all information not needed to answer the question
- **No embedded clues**: Stem wording must not inadvertently signal the correct answer
- **Active voice**: Write in direct, clear prose
### Option Writing Rules
 
**Number of options**: Default to **4 options** (A, B, C, D) wherever three strong functional
distractors can be generated. Fall back to **3 options** (A, B, C) only when a third
distractor would be a straw man — it is better to have three genuine distractors than four
where one is weak. Never use 5 options.
 
**Correct answer (key)**:
- Must be unambiguously correct or clearly *best* among the options
- Should NOT be longer, more qualified, or more hedged than distractors
- Should NOT contain absolute terms (always, never, all, none, every, no one, completely, impossible) that mark it as suspicious
- **KEY POSITION — enforce strictly across the whole bank**: Before writing each new item, count how many A, B, C, D answers you have so far and place the next key in whichever position is most underrepresented. Target a roughly equal spread (25% each for a 4-option item). Never place two consecutive keys in the same position. A and D must appear as the correct answer as often as B and C.
**LENGTH PARITY — the single most common AI failure mode. Enforce rigorously:**
Before finalising each item, count the approximate word length of every option.
- If the key is the longest option: **do not shorten the key** (that distorts the answer).
  Instead, **expand every distractor** to match the key's length by adding accurate,
  parallel qualifying detail drawn from the source material.
- If a distractor is conspicuously shorter than the others: pad it with a plausible but
  incorrect qualifying clause of similar length.
- The goal is that all options look indistinguishable in length when seen at a glance.
  A test-wise student should gain zero information from option length alone.
- This check must happen as the **last step** before the item is finalised, after content
  is correct. Do not sacrifice content accuracy to achieve parity — always expand the
  shorter options, never compress the correct one.
**Distractors** (this is the most critical element — AI most commonly fails here):
- Each distractor must reflect a **plausible, real misconception** or error a genuine student
  could make — derive these from the source material and common errors in the discipline
- **Never write straw-man distractors** (obviously wrong to anyone with passing knowledge)
- Distractors must be **homogeneous** with the key: same grammatical form, similar length,
  same category of answer
- **ABSOLUTE TERMS IN DISTRACTORS — a major test-wiseness giveaway**: Do NOT write distractors
  that hinge on absolute language (always, never, all, none, every, no one, completely,
  impossible, only, must) unless the *correct* answer also uses the same absolute term.
  Test-wise students eliminate absolute options reflexively; using absolutes in wrong answers
  hands them free points and undermines the item's validity. If a misconception naturally
  involves an absolute claim, reword it as a qualified statement ("tends to," "is typically,"
  "in most cases") to match the register of the other options.
- Do NOT use "All of the above" or "None of the above"
- Do NOT import distractors from adjacent topics that don't belong to the question's concept
**Parallelism checklist for every item**:
- [ ] All options are the same grammatical type (all nouns, all phrases, all full sentences)
- [ ] All options are visually similar in length — no option is more than ~20% longer than
  the shortest option (word count check)
- [ ] No option uses absolute terms (always, never, all, none, every, impossible, only, must)
  unless the correct answer also uses the same absolute — absolutes in distractors are
  a test-wiseness giveaway
- [ ] No option is conspicuously hedged compared to the others
- [ ] The correct answer is not identifiable by length alone
### Cognitive Level Execution
 
**Remember (L1)**
- Tests factual recall directly
- Stem: "What is…", "Which term refers to…", "Which of the following defines…"
- Distractors: related terms/concepts that are genuinely confusable
**Understand (L2)**
- Tests interpretation, not just recall
- Present a brief context, quotation, or scenario; ask the student to interpret it
- Distractors: plausible but incorrect interpretations or classifications
**Apply (L3)**
- Present a **novel scenario** the student has not seen before (not a worked example from
  the source text)
- Ask what the student *should do*, *which approach fits*, or *what outcome follows*
- Distractors: approaches that would be appropriate in a *different* context, or that reflect
  a partial understanding
**Analyse (L4)**
- Present data, a passage excerpt, a case, or a comparison
- Ask students to identify relationships, evaluate evidence, or draw conclusions
- Correct answer is the *best-supported* conclusion, not merely a plausible one
- Distractors: conclusions that are plausible but unsupported, or that misread the evidence
---
 
## Step 4 — Self-Review Before Outputting
 
After drafting all questions, run this internal checklist on each item and **revise before
outputting** — do not present unreviewed drafts:
 
### Item-Level Review
- [ ] Stem poses a single, clear problem
- [ ] Key is unambiguously correct or best
- [ ] All distractors reflect genuine misconceptions (not straw men)
- [ ] LENGTH PARITY CHECK: all options within ~20% word count of each other — if not, expand shorter options
- [ ] No grammatical cue: key fits the stem no better grammatically than distractors
- [ ] Options are parallel in structure
- [ ] No "All/None of the above"
- [ ] No embedded answer in the stem
- [ ] Cognitive level matches the stated Bloom's target
- [ ] 4 options used unless a third functional distractor genuinely could not be generated
### Bank-Level Review
- [ ] No two items inadvertently cue each other's answers
- [ ] No distractor appears verbatim in multiple questions
- [ ] Key position is balanced across the bank — tally A/B/C/D answer counts; if any letter
  is more than 1 above or below the expected count (N÷4), reassign keys on affected items
  by reordering that item's options until the distribution is even
- [ ] Bloom's distribution matches the requested breakdown
---
 
## Step 5 — Output Format
 
### Delivery Mode
 
**Before outputting questions**, ask the user which format they prefer:
 
> "Your questions are ready! How would you like to receive them?
>
> **A) Static question bank** — All questions shown at once with collapsible answer rationales. Best for reviewing, exporting, or sharing with others.
>
> **B) Interactive review** *(⚠️ token-intensive — generates a full interactive artifact)* — Browse questions one at a time with the correct answer and per-option feedback shown immediately. Leave notes on any question as you go, then submit all your feedback to Claude at the end."
 
Wait for the user's choice before proceeding. If they choose **A**, deliver the static format below. If they choose **B**, generate the interactive React artifact below.
 
---
 
### Interactive Review (React Artifact)
 
Generate a React artifact that runs in **two phases**:
 
**Phase 1 — Review (one question at a time)**
- Display one question at a time; show all answer information immediately — no answering required
- Each option is rendered as a styled row:
  - The correct answer row is highlighted (e.g. green background/border) with a checkmark
  - Each incorrect option row shows the misconception it targets (drawn from the `distractors` data)
- Below the options, show a rationale block with a 1–2 sentence explanation of why the correct answer is correct
- **Inline note field**: A textarea labelled "Leave a note about this question (optional)" is always visible — pre-populated with a placeholder like "e.g. distractor B too obvious, stem is ambiguous…"
- Notes are saved silently and carried through to Phase 2
- Bloom's level badge visible on each question (e.g. "Bloom's level 3 — Apply")
- Progress bar and question counter (e.g. "Question 3 of 10")
- Previous / Next navigation buttons; on the last question the Next button becomes "Review feedback →"
**Phase 2 — Feedback Review**
- Shows each question in a card with:
  - The question stem
  - The note the user left, pre-populated in an editable textarea (empty if no note was left, so the user can still add one)
- A single **"Submit feedback to Claude ↗"** button at the bottom collects all notes and calls `sendPrompt()` with a structured summary
- Only include questions with non-empty notes in the `sendPrompt` message
The `sendPrompt` message format for review submission:
```
Please revise the following questions based on my feedback:
 
Q[N]: "[stem]"
Feedback: [user's note]
 
Q[N]: "[stem]"
Feedback: [user's note]
 
[Repeat for all questions that have a non-empty note. Skip questions with no note.]
 
Please regenerate only the flagged questions, applying the feedback, and present the revised items.
```
 
If **no questions have notes**, the button label should read "Finish — no feedback to submit ↗" and clicking it should call `sendPrompt("I've reviewed the questions — no revisions needed. Please show the static question bank and offer export options.")` instead.
 
### Static Question Bank Format
Present questions in this exact format:
 
---
 
**[Bloom's Level X – Level Name]**
 
**Q[N]. [Stem text]**
 
A) [Option]
B) [Option]
C) [Option]
D) [Option]
 
<details>
<summary>Answer & Rationale</summary>
**Correct answer: [Letter]**
 
**Why this is correct**: [1–2 sentences explaining the key concept tested]
 
**Why the distractors are wrong**:
- *[Incorrect option letter]*: [The specific misconception this distractor targets]
- *[Incorrect option letter]*: [The specific misconception this distractor targets]
- *[Incorrect option letter]*: [The specific misconception this distractor targets]
**Bloom's level justification**: [One sentence explaining what cognitive operation the student
must perform to answer correctly]
 
</details>
---
 
Repeat for each question. After all questions, include:
 
### Assessment Blueprint Summary
 
| Bloom's Level | Requested | Generated | Items |
|---|---|---|---|
| Remember | X | X | Q#, Q# |
| Understand | X | X | Q#, Q# |
| Apply | X | X | Q#, Q# |
| Analyse | X | X | Q#, Q# |
| **Total** | **N** | **N** | |
 
## Step 6 — Export Options
 
After generating questions (in either static or interactive mode), offer the user the following export formats. Ask: "Would you like to export these questions? I can produce a Word document, a JSON object, or a SCORM 1.2 package ready to upload to an LMS."
 
Generate only the format(s) the user requests.
 
---
 
### Export A — Word Document (.docx)
 
Use the `docx` npm library. Install with `npm install -g docx` if not already available.
 
**Document structure:**
- Title: "MCQ Assessment — [topic]"
- Subtitle: date generated
- One section per Bloom's level, with a Heading 1 for the level name
- Each question as a numbered block:
  - Question stem in bold
  - Options A–D as a lettered list (use `LevelFormat.DECIMAL` with letter override — or plain paragraphs with indentation)
  - Answer key and rationale in a shaded table row beneath (light grey, `ShadingType.CLEAR`), collapsed visually from the question body
- Assessment Blueprint Summary table at the end
**Key docx rules to follow:**
- Set page size explicitly to US Letter (12240 × 15840 DXA), 1-inch margins (1440 DXA each side)
- Never use `\n` — use separate `Paragraph` elements
- Never use unicode bullets — use `LevelFormat` numbering config
- Tables need dual widths: `columnWidths` on the table AND `width` on each cell, both in DXA
- Use `ShadingType.CLEAR` (never SOLID) for shaded cells
- Use Arial as default font, 12pt body, 14pt bold for question stems
- Validate with `python scripts/office/validate.py` after generation; fix any errors before presenting
**After creating the file**, copy to `/mnt/user-data/outputs/` and call `present_files`.
 
---
 
### Export B — JSON
 
Output a single well-formed JSON object. Do not wrap in markdown code fences when writing to a file — write raw JSON. Present as a downloadable `.json` file.
 
**Schema:**
 
```json
{
  "title": "string — topic or course name",
  "generated": "ISO 8601 date string",
  "bloom_distribution": {
    "remember": 0,
    "understand": 0,
    "apply": 0,
    "analyse": 0
  },
  "questions": [
    {
      "id": "Q1",
      "bloom_level": 1,
      "bloom_label": "Remember",
      "stem": "string — full question text, HTML stripped",
      "options": [
        { "letter": "A", "text": "string" },
        { "letter": "B", "text": "string" },
        { "letter": "C", "text": "string" },
        { "letter": "D", "text": "string" }
      ],
      "correct_answer": "A",
      "rationale": "string — why the correct answer is correct",
      "distractors": [
        { "letter": "B", "misconception": "string — what error this distractor targets" },
        { "letter": "C", "misconception": "string" },
        { "letter": "D", "misconception": "string" }
      ]
    }
  ]
}
```
 
Strip any HTML tags from stem and option text in the JSON output. Write to `/mnt/user-data/outputs/mcq-export.json` and call `present_files`.
 
---
 
### Export C — SCORM 1.2 Package (.zip)
 
Produce a valid SCORM 1.2 ZIP package that can be uploaded directly to any SCORM-compliant LMS (Moodle, Canvas, Blackboard, SCORM Cloud, etc.).
 
**Package structure:**
```
mcq-scorm.zip
├── imsmanifest.xml          # SCORM manifest — required at root
├── index.html               # SCO entry point
├── scorm_api.js             # SCORM 1.2 API wrapper
└── style.css                # Quiz styles
```
 
**imsmanifest.xml** — minimum valid SCORM 1.2 manifest:
```xml
<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="MCQ_ASSESSMENT" version="1.0"
  xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"
  xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd
                      http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd">
  <metadata>
    <schema>ADL SCORM</schema>
    <schemaversion>1.2</schemaversion>
  </metadata>
  <organizations default="MCQ_ORG">
    <organization identifier="MCQ_ORG">
      <title>[Assessment Title]</title>
      <item identifier="ITEM_1" identifierref="RES_1">
        <title>[Assessment Title]</title>
        <adlcp:prerequisites type="aicc_script"/>
        <adlcp:maxtimeallowed/>
        <adlcp:timelimitaction>exit,no message</adlcp:timelimitaction>
        <adlcp:masteryscore>80</adlcp:masteryscore>
      </item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="RES_1" type="webcontent" adlcp:scormtype="sco" href="index.html">
      <file href="index.html"/>
      <file href="scorm_api.js"/>
      <file href="style.css"/>
    </resource>
  </resources>
</manifest>
```
 
**scorm_api.js** — SCORM 1.2 API wrapper that must:
- Find the LMS's `API` object by walking up `window.parent` frames
- Implement `Initialize`, `Terminate` (calls `LMSFinish`), `SetValue`, `GetValue`, `Commit`
- On load: call `LMSInitialize("")`
- Track: `cmi.core.lesson_status` (passed/failed/incomplete), `cmi.core.score.raw`, `cmi.core.score.min` (0), `cmi.core.score.max` (100)
- On completion: set score, set `lesson_status` to "passed" if score ≥ 80 else "failed", call `LMSCommit("")` then `LMSFinish("")`
- Handle the case where no SCORM API is found (standalone browser preview) gracefully — log to console, do not throw
**index.html** — self-contained quiz SCO:
- Embeds all questions as a JavaScript array (same structure as the JSON export, HTML-safe)
- One question at a time UI with A–D radio buttons, a confirm button, and per-question feedback
- Progress bar and question counter
- Results screen showing score and pass/fail status
- On results screen, calls the SCORM API to report score and completion
- All styles in `style.css` (or inline — keep the package self-contained with no external CDN calls, since LMS environments may block external requests)
- Must work fully offline — no fetch calls, no external fonts, no CDN dependencies
**Packaging:** Use Python's `zipfile` module to assemble the package. The `imsmanifest.xml` must be at the root of the zip (not in a subfolder). Write to `/mnt/user-data/outputs/mcq-scorm.zip` and call `present_files`.
 
**After delivering the file**, add a note: "To use this package, upload the .zip file directly to your LMS using its SCORM import feature. The mastery score is set to 80% — adjust the `adlcp:masteryscore` value in `imsmanifest.xml` if needed."
 
---
 
### Offering exports after revision
 
If questions have been revised based on user feedback (Phase 3 review), re-offer the export options after presenting the revised items, so the user can export the final corrected version.
 
---
 
## Key Anti-Patterns to Actively Avoid
 
These are the most common AI generation failures. Check for each one explicitly:
 
| Flaw | Description | Fix |
|---|---|---|
| Straw-man distractors | Obviously wrong options that don't represent real errors | Replace with misconception-anchored distractors |
| Length-keyed key | Correct answer is visibly longer than distractors | Expand distractors to match key length — never shorten the key |
| Hedged correct answer | Key contains "generally," "typically," "in most cases" | Remove hedges from key or distribute them equally across all options |
| Absolute-term distractor | Distractor uses "always," "never," "all," "none," etc. while other options don't — test-wise students eliminate these reflexively | Reword to a qualified claim, or ensure all options use the same register |
| Clustered key position | Correct answer lands on B or C far more often than A or D | Track A/B/C/D tally as you write; assign each new key to the most underrepresented position |
| False higher-order | "Apply" verb in stem but recall is sufficient to answer | Redesign with a novel scenario |
| Formulaic stems | Every stem starts "Which of the following…" | Vary stem openings |
| Homogeneous difficulty | All items feel the same level of challenge | Vary difficulty within each Bloom's level |
| Hallucinated specifics | Invented statistics, citations, dates | Anchor every specific claim to source material |
| Decontextualised items | Questions have no connection to the actual source | Every item must be traceable to the source material |
| Weak fourth distractor | Adding a fourth option that is obviously wrong | Use 3 options rather than include a non-functional fourth distractor |
 
---
 
## Notes on Validity and Fit-for-Purpose
 
- **Content validity**: Every item generated must be traceable to a concept present in the
  provided source material. Do not invent content.
- **Formative vs summative use**: For high-stakes use, advise the user to have items reviewed
  by a subject-matter expert and to conduct item analysis (facility index, discrimination index)
  after administration.
- **Inaccessible URLs**: If a URL cannot be fetched (paywalled, login required, blocked),
  inform the user and ask for an alternative source or pasted text.
- **Insufficient source material**: If the source material is too thin to support the
  requested number of questions at the requested cognitive levels without repetition or
  fabrication, say so and recommend either reducing the count or providing additional material.
