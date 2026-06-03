/**
 * SAQ AI Feedback Artifact — Style A (spacious)
 *
 * HOW TO USE THIS TEMPLATE
 * ─────────────────────────
 * 1. Replace the QUESTIONS array with the actual questions for this assessment.
 *    Each question object follows the schema documented below.
 * 2. Set bloomCls per question: "bl2" (Understand), "bl3" (Apply), "bl4" (Analyse).
 * 3. Leave everything else — CSS, component logic, API call, score helpers — unchanged.
 *
 * QUESTIONS schema
 * ─────────────────
 * {
 *   id:       number        — question number (1-based)
 *   bloom:    string        — display label, e.g. "L2 – Understand"
 *   bloomCls: "bl2"|"bl3"|"bl4"
 *   marks:    number        — total marks available for this question
 *   stem:     string        — the question text shown to the student
 *   ideal:    string        — model answer used by the grader (not shown to student)
 *   rubric:   Array<{
 *     c: string             — criterion description
 *     m: number             — marks available for this criterion
 *     p: string             — partial credit note, e.g. "0.5 pt if X but not Y"
 *   }>
 * }
 */

import { useState } from "react";

// ─── REPLACE THIS ARRAY WITH YOUR QUESTIONS ───────────────────────────────────
const QUESTIONS = [
  {
    id: 1, bloom: "L2 – Understand", bloomCls: "bl2", marks: 3,
    stem: "Example question stem here.",
    ideal: "Example ideal answer here.",
    rubric: [
      { c: "First criterion description.", m: 1, p: "0.5 pt if partially correct" },
      { c: "Second criterion description.", m: 1, p: "0.5 pt if partially correct" },
      { c: "Third criterion description.", m: 1, p: "0.5 pt if partially correct" },
    ]
  },
];
// ──────────────────────────────────────────────────────────────────────────────

// ─── CSS ──────────────────────────────────────────────────────────────────────
// Injected as a <style> tag — do not convert these to inline style={{}} objects.
// Key rule: .saq-wrap must keep horizontal padding so content is never flush
// with the artifact edge.
const CSS = `
  .saq-wrap { padding: 1.5rem 1.5rem 2rem; max-width: 620px; font-family: var(--font-sans, sans-serif); }
  .saq-progress-row { display: flex; align-items: center; gap: 10px; margin-bottom: 2rem; }
  .saq-progress-track { flex: 1; height: 2px; background: var(--color-border-tertiary, #e5e5e5); }
  .saq-progress-fill { height: 100%; background: var(--color-text-tertiary, #aaa); transition: width 0.4s ease; }
  .saq-progress-label { font-size: 12px; color: var(--color-text-secondary, #888); white-space: nowrap; }

  .saq-bloom { display: inline-block; font-size: 11px; font-weight: 500; padding: 2px 9px; border-radius: 99px; margin-bottom: 10px; }
  .saq-bloom.bl2 { background: #E6F1FB; color: #0C447C; }
  .saq-bloom.bl3 { background: #E1F5EE; color: #085041; }
  .saq-bloom.bl4 { background: #EEEDFE; color: #3C3489; }

  .saq-stem { font-size: 15px; line-height: 1.7; color: var(--color-text-primary, #111); padding-bottom: 18px; border-bottom: 0.5px solid var(--color-border-tertiary, #e5e5e5); margin-bottom: 18px; }

  .saq-textarea { display: block; width: 100%; font-size: 14px; font-family: inherit; line-height: 1.65; padding: 11px 0; background: transparent; border: none; border-bottom: 0.5px solid var(--color-border-tertiary, #e5e5e5); color: var(--color-text-primary, #111); resize: none; min-height: 110px; outline: none; }
  .saq-textarea::placeholder { color: var(--color-text-tertiary, #bbb); }
  .saq-textarea:focus { border-bottom-color: var(--color-border-primary, #999); }

  .saq-error { font-size: 13px; color: var(--color-text-danger, #c00); margin-top: 8px; }

  .saq-btn { display: inline-flex; align-items: center; gap: 6px; padding: 7px 16px; font-size: 13px; font-weight: 500; font-family: inherit; border-radius: 8px; border: 0.5px solid var(--color-border-secondary, #ccc); background: var(--color-background-primary, #fff); color: var(--color-text-primary, #111); cursor: pointer; margin-top: 14px; }
  .saq-btn:hover { background: var(--color-background-secondary, #f5f5f5); }
  .saq-btn:disabled { opacity: 0.35; cursor: not-allowed; }

  .saq-answer-label { font-size: 11px; font-weight: 500; text-transform: uppercase; letter-spacing: 0.06em; color: var(--color-text-secondary, #888); margin-bottom: 7px; }
  .saq-answer-text { font-size: 13px; line-height: 1.65; color: var(--color-text-primary, #111); margin-bottom: 16px; }

  .saq-score-row { display: flex; align-items: baseline; gap: 10px; padding-bottom: 18px; border-bottom: 0.5px solid var(--color-border-tertiary, #e5e5e5); margin-bottom: 18px; }
  .saq-score-num { font-size: 26px; font-weight: 500; color: var(--color-text-primary, #111); line-height: 1; }
  .saq-score-denom { font-size: 16px; color: var(--color-text-secondary, #888); }

  .saq-grade { font-size: 13px; font-weight: 500; padding: 2px 10px; border-radius: 99px; }
  .saq-grade.high { background: #E1F5EE; color: #0F6E56; }
  .saq-grade.mid  { background: #FAEEDA; color: #633806; }
  .saq-grade.low  { background: #FCEBEB; color: #791F1F; }

  /* Criteria rows: dot + body + floating chip. No card backgrounds. */
  .saq-criterion { padding: 12px 0; border-bottom: 0.5px solid var(--color-border-tertiary, #e5e5e5); display: flex; gap: 12px; }
  .saq-criterion:last-child { border-bottom: none; }
  .saq-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; margin-top: 6px; }
  .saq-crit-body { flex: 1; }
  .saq-chip { float: right; font-size: 11px; font-weight: 500; padding: 1px 7px; border-radius: 99px; margin-left: 10px; }
  .saq-chip.high { background: #E1F5EE; color: #085041; }
  .saq-chip.mid  { background: #FAEEDA; color: #633806; }
  .saq-chip.low  { background: #FCEBEB; color: #791F1F; }
  .saq-crit-title { font-size: 13px; font-weight: 500; color: var(--color-text-primary, #111); line-height: 1.45; margin-bottom: 4px; }
  .saq-crit-feedback { font-size: 12px; color: var(--color-text-secondary, #888); line-height: 1.55; }

  /* Suggestion: plain text with icon prefix, no card wrapper */
  .saq-suggestion { display: flex; gap: 9px; align-items: flex-start; padding-top: 16px; margin-top: 4px; }
  .saq-suggestion-text { font-size: 13px; color: var(--color-text-secondary, #888); line-height: 1.6; }

  /* Summary screen */
  .saq-summary-score-row { display: flex; align-items: baseline; gap: 10px; padding-bottom: 18px; border-bottom: 0.5px solid var(--color-border-tertiary, #e5e5e5); margin-bottom: 20px; }
  .saq-summary-big { font-size: 36px; font-weight: 500; color: var(--color-text-primary, #111); line-height: 1; }
  .saq-summary-denom { font-size: 20px; color: var(--color-text-secondary, #888); font-weight: 400; }
  .saq-q-grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 10px; margin-bottom: 20px; }
  .saq-q-tile { padding: 12px 8px; border-bottom: 0.5px solid var(--color-border-tertiary, #e5e5e5); text-align: center; }
  .saq-q-tile-num { font-size: 11px; color: var(--color-text-secondary, #888); margin-bottom: 5px; }
  .saq-q-tile-score { font-size: 18px; font-weight: 500; color: var(--color-text-primary, #111); line-height: 1; margin-bottom: 4px; }
  .saq-q-tile-denom { font-size: 12px; color: var(--color-text-secondary, #888); font-weight: 400; }
`;

// ─── HELPERS ─────────────────────────────────────────────────────────────────
function fmt(n) { return n % 1 === 0 ? String(n) : n.toFixed(1); }

function gradeInfo(pct) {
  if (pct >= 80) return { text: "Strong",     cls: "high", dot: "#1D9E75" };
  if (pct >= 50) return { text: "Partial",    cls: "mid",  dot: "#BA7517" };
  return           { text: "Needs work", cls: "low",  dot: "#E24B4A" };
}

// ─── GRADER API CALL ─────────────────────────────────────────────────────────
async function callGrader(q, answer) {
  const rubricText = q.rubric.map((r, i) =>
    `Criterion ${i + 1} (${r.m} mark max, partial credit: ${r.p}): ${r.c}`
  ).join("\n");

  const sys = `You are an academic marker for a university course. Grade strictly against the rubric. Partial credit is allowed as described.
Respond ONLY with valid JSON, no preamble or markdown fences:
{"criteria":[{"criterion":"short label 5-8 words","marksAwarded":1,"marksAvailable":1,"feedback":"one specific sentence"}],"suggestion":"one sentence of overall improvement advice"}
marksAwarded must be 0, 0.5, or 1 per criterion.`;

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: sys,
      messages: [{
        role: "user",
        content: `Question: ${q.stem}\nIdeal answer: ${q.ideal}\nRubric:\n${rubricText}\nStudent answer: ${answer}`
      }]
    })
  });

  const data = await res.json();
  const raw = data.content.map(b => b.text || "").join("").replace(/```json|```/g, "").trim();
  return JSON.parse(raw);
}

// ─── QUESTION VIEW ────────────────────────────────────────────────────────────
function QuestionView({ q, qIndex, total, onDone }) {
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(false);

  const pct = Math.round((qIndex / total) * 100);
  // Score is summed from criteria — never trust a top-level model score
  const awarded = result ? result.criteria.reduce((s, c) => s + c.marksAwarded, 0) : 0;
  const grade = result ? gradeInfo(Math.round((awarded / q.marks) * 100)) : null;

  async function submit() {
    if (!answer.trim() || loading) return;
    setLoading(true); setError(false);
    try { setResult(await callGrader(q, answer)); }
    catch { setError(true); }
    finally { setLoading(false); }
  }

  return (
    <div className="saq-wrap">
      <div className="saq-progress-row">
        <div className="saq-progress-track">
          <div className="saq-progress-fill" style={{ width: pct + "%" }} />
        </div>
        <span className="saq-progress-label">{qIndex + 1} of {total}</span>
      </div>

      <span className={`saq-bloom ${q.bloomCls}`}>{q.bloom}</span>
      <p className="saq-stem">{q.stem}</p>

      {!result ? (
        <>
          <textarea
            className="saq-textarea"
            placeholder="Write your answer here…"
            rows={5}
            value={answer}
            onChange={e => setAnswer(e.target.value)}
          />
          {error && <p className="saq-error">Grading failed — please try again.</p>}
          <button className="saq-btn" disabled={!answer.trim() || loading} onClick={submit}>
            {loading ? "Grading…" : "Submit"}
          </button>
        </>
      ) : (
        <>
          <p className="saq-answer-label">Your answer</p>
          <p className="saq-answer-text">{answer}</p>

          <div className="saq-score-row">
            <span className="saq-score-num">{fmt(awarded)}</span>
            <span className="saq-score-denom">/ {q.marks} marks</span>
            <span className={`saq-grade ${grade.cls}`}>{grade.text}</span>
          </div>

          {result.criteria.map((c, i) => {
            const r = c.marksAwarded / c.marksAvailable;
            const g = gradeInfo(Math.round(r * 100));
            return (
              <div key={i} className="saq-criterion">
                <div className="saq-dot" style={{ background: g.dot }} />
                <div className="saq-crit-body">
                  <span className={`saq-chip ${g.cls}`}>{fmt(c.marksAwarded)} / {c.marksAvailable}</span>
                  <p className="saq-crit-title">{c.criterion}</p>
                  <p className="saq-crit-feedback">{c.feedback}</p>
                </div>
              </div>
            );
          })}

          {result.suggestion && (
            <div className="saq-suggestion">
              <span style={{ fontSize: 14, color: "var(--color-text-secondary, #888)", flexShrink: 0, marginTop: 2 }}>✦</span>
              <p className="saq-suggestion-text">{result.suggestion}</p>
            </div>
          )}

          <button className="saq-btn" onClick={() => onDone(awarded)}>
            {qIndex === total - 1 ? "See results" : "Next question →"}
          </button>
        </>
      )}
    </div>
  );
}

// ─── SUMMARY VIEW ─────────────────────────────────────────────────────────────
function SummaryView({ scores }) {
  const total = scores.reduce((s, r) => s + r, 0);
  const max = QUESTIONS.length * 3;
  const grade = gradeInfo(Math.round((total / max) * 100));

  return (
    <div className="saq-wrap">
      <div className="saq-progress-row">
        <div className="saq-progress-track">
          <div className="saq-progress-fill" style={{ width: "100%" }} />
        </div>
        <span className="saq-progress-label">Complete</span>
      </div>

      <div className="saq-summary-score-row">
        <span className="saq-summary-big">
          {fmt(total)}
          <span className="saq-summary-denom"> / {max} marks</span>
        </span>
        <span className={`saq-grade ${grade.cls}`}>{grade.text}</span>
      </div>

      <div className="saq-q-grid">
        {scores.map((s, i) => {
          const q = QUESTIONS[i];
          const g = gradeInfo(Math.round((s / q.marks) * 100));
          return (
            <div key={i} className="saq-q-tile">
              <p className="saq-q-tile-num">Q{i + 1}</p>
              <p className="saq-q-tile-score">
                {fmt(s)}<span className="saq-q-tile-denom">/3</span>
              </p>
              <span className={`saq-bloom ${q.bloomCls}`} style={{ fontSize: 10, padding: "1px 6px", marginTop: 6 }}>
                {q.bloom.split(" ")[0]}
              </span>
            </div>
          );
        })}
      </div>

      <p style={{ fontSize: 13, color: "var(--color-text-secondary, #888)", lineHeight: 1.65 }}>
        Review the feedback on each question to see where you can improve.
      </p>
    </div>
  );
}

// ─── ROOT ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [current, setCurrent] = useState(0);
  const [scores, setScores] = useState([]);
  const [done, setDone] = useState(false);

  function handleDone(score) {
    const next = [...scores, score];
    setScores(next);
    if (current >= QUESTIONS.length - 1) setDone(true);
    else setCurrent(current + 1);
  }

  return (
    <>
      <style>{CSS}</style>
      {done
        ? <SummaryView scores={scores} />
        : <QuestionView key={current} q={QUESTIONS[current]} qIndex={current} total={QUESTIONS.length} onDone={handleDone} />
      }
    </>
  );
}