---
name: scorm-wrapper 
description: >
  Wraps a completed HTML learning artifact in a SCORM 1.2 package for LMS deployment. Invoke after any resource skill (concept-explainer, worked-example, data-visualisation, scenario-case-study, knowledge-check, branching-simulation, parameter-simulation, systems-simulation) has produced a Content Brief with DEPLOYMENT of lms-embedded. Produces a valid .zip SCORM package with LMS communication and score reporting. Optionally includes full learner state persistence via cmi.suspend_data and review/retake functionality, based on instructor preference. Tailors packaging and provides upload instructions for the instructor's specific LMS (D2L Brightspace or other). Always invoke this skill when the user mentions SCORM, LMS packaging, LMS upload, embedding in Brightspace/D2L, or wants a learning activity delivered inside their LMS rather than as a standalone web page.
---

# SCORM Wrapper

Wraps a self-contained HTML learning artifact in a SCORM 1.2 package ready for
upload to the instructor's LMS.

---

## Step 1 — Configuration

Before generating any files, ask the instructor the following:

**Which LMS will this package be uploaded to?**

| LMS | Key Considerations |
|---|---|
| D2L Brightspace | Content > Add Existing > SCORM / xAPI Object. |
| Other | Use generic SCORM 1.2 defaults. Ask the instructor for any known constraints. |

**Should learners be able to review and retake the activity?**
If yes, the completion screen will include Review (read-only walkthrough of
submitted answers) and Retake (clears all progress and restarts) buttons.

**Should learner progress be saved so they can continue where they left off?**
If yes, state persistence is implemented via `cmi.suspend_data` — the learner
can close the activity and resume later without losing their position or
answers.

Store all three choices — they determine what gets generated in Step 3.

---

## Step 2 — Validate the Brief

Confirm the Content Brief includes:

- A defined resource type
- DEPLOYMENT set to lms-embedded
- Sufficient content specification to generate the HTML

All resource types produced by the upstream skills are compatible with SCORM
wrapping. No redirects to build-web-app are required from this skill.

---

## Step 3 — Generate Content Files

Generate three files: `index.html`, `scorm.js`, and `imsmanifest.xml`.

### scorm.js — SCORM 1.2 API Wrapper with State Persistence

This wrapper handles LMS communication, completion tracking, score reporting,
and learner state persistence. Adapt the `suspendKeys` array to match the
state variables used in the specific index.html being wrapped, but keep the
API surface and persistence logic intact.

```javascript
var SCORM = (function () {
  var API = null;

  function findAPI(win) {
    var attempts = 0;
    while (!win.API && win.parent && win.parent !== win && attempts < 10) {
      win = win.parent;
      attempts++;
    }
    return win.API || null;
  }

  function init() {
    API = findAPI(window);
    if (!API) return false;
    API.LMSInitialize("");
    return true;
  }

  // --- State Persistence via cmi.suspend_data ---

  /**
   * Save learner state so they can exit and resume later.
   * Pass a plain object — it will be JSON-stringified and stored in
   * cmi.suspend_data (4096-char limit in SCORM 1.2).
   */
  function saveState(stateObj) {
    if (!API) return false;
    try {
      var json = JSON.stringify(stateObj);
      API.LMSSetValue("cmi.suspend_data", json);
      API.LMSCommit("");
      return true;
    } catch (e) {
      console.warn("SCORM saveState failed:", e);
      return false;
    }
  }

  /**
   * Restore previously saved learner state.
   * Returns the parsed object, or null if no saved state exists.
   */
  function loadState() {
    if (!API) return null;
    try {
      var raw = API.LMSGetValue("cmi.suspend_data");
      if (!raw || raw === "") return null;
      return JSON.parse(raw);
    } catch (e) {
      console.warn("SCORM loadState failed:", e);
      return null;
    }
  }

  // --- Completion and Scoring ---

  function finish(score) {
    if (!API) return;
    if (score !== undefined) {
      API.LMSSetValue("cmi.core.score.raw", score);
      API.LMSSetValue("cmi.core.score.min", "0");
      API.LMSSetValue("cmi.core.score.max", "100");
      API.LMSSetValue(
        "cmi.core.lesson_status",
        score >= 80 ? "passed" : "failed"
      );
    } else {
      API.LMSSetValue("cmi.core.lesson_status", "completed");
    }
    API.LMSCommit("");
    // LMSFinish intentionally omitted — calling it hands control to the LMS,
    // which replaces the content with a platform completion screen. Omitting
    // it keeps the artifact visible while still recording status correctly.
  }

  function setStatus(status) {
    if (!API) return;
    API.LMSSetValue("cmi.core.lesson_status", status);
    API.LMSCommit("");
  }

  function retake() {
    if (API) {
      API.LMSInitialize("");
      API.LMSSetValue("cmi.core.lesson_status", "incomplete");
      API.LMSSetValue("cmi.suspend_data", "");
      API.LMSCommit("");
    }
  }

  return {
    init: init,
    finish: finish,
    setStatus: setStatus,
    retake: retake,
    saveState: saveState,
    loadState: loadState,
  };
})();

window.addEventListener("load", function () { SCORM.init(); });
```

### index.html — Content

Generate the full content as a self-contained HTML file. Follow the same
content design rules as `build-web-app` for the given resource type, with
the additions below.

#### SCORM integration points (required in every index.html)

1. **Load the wrapper:** `<script src="scorm.js"></script>`

2. **Restore state on load (if state persistence is enabled).** Immediately
   after the DOM is ready, call `SCORM.loadState()`. If it returns a non-null
   object, use it to restore the learner's position, answers, and UI state
   instead of starting from scratch. Skip this if the instructor opted out of
   state persistence.

   ```javascript
   document.addEventListener("DOMContentLoaded", function () {
     var saved = SCORM.loadState();
     if (saved) {
       restoreFromState(saved); // your function to rehydrate UI
     }
   });
   ```

3. **Save state on every meaningful interaction (if state persistence is
   enabled).** After each answer submission, screen navigation, or parameter
   change, call `SCORM.saveState(stateObj)` with the current application
   state. The state object should capture everything needed to fully
   reconstruct the learner's position — at minimum:

   | Key | Purpose |
   |---|---|
   | `currentIndex` | Which screen or question the learner is on |
   | `answers` | Array of submitted answers (by index or ID) |
   | `score` | Running score if applicable |
   | `completed` | Whether the activity has been finished |
   | `screenStates` | Any per-screen state (expanded sections, selections) |

   Keep the total JSON under 4096 characters (SCORM 1.2 limit for
   suspend_data). For most learning activities this is well within range.
   Skip this if the instructor opted out of state persistence.

4. **Mark incomplete on first interaction:**
   `SCORM.setStatus("incomplete")` — call once when the learner begins.

5. **Mark complete on finish:**
   - Knowledge Check → `SCORM.finish(score)` with a 0–100 integer.
   - All other types → `SCORM.finish()` (no score) when the learner reaches
     the final screen or clicks "Finish".

6. **Review and Retake buttons (if enabled by the instructor):**

   Include these on the completion screen only if the instructor opted in
   during Step 1.

   **Review behaviour:**
   - Returns the learner to the first screen in read-only mode.
   - All answers/selections shown as submitted; inputs disabled.
   - Does not call any SCORM function — existing status and score preserved.
   - A persistent "Exit Review" button returns to the results screen.

   **Retake behaviour:**
   - Calls `SCORM.retake()` (which also clears suspend_data) before resetting
     UI state.
   - Resets all answers, progress, and screen state to initial values.
   - The learner works through the full activity again; `SCORM.finish()` is
     called as normal at the end.

   ```javascript
   reviewBtn.addEventListener("click", function () {
     isReviewMode = true;
     currentIndex = 0;
     renderScreen(currentIndex); // render with inputs disabled
     reviewExitBtn.style.display = "block";
   });

   retakeBtn.addEventListener("click", function () {
     SCORM.retake();
     resetAllState();
     showScreen(0);
   });
   ```

   For Knowledge Checks, store each submitted answer so Review can render
   every question with the original selection highlighted and feedback visible.

When review/retake is enabled, every resource type receives both buttons on
its completion screen — not just scored activities.

#### Completion triggers by resource type

| Resource Type | Completion Trigger |
|---|---|
| Knowledge Check | Final results screen rendered |
| Concept Explainer | Last slide viewed |
| Branching Simulation | End screen / key takeaways reached |
| Worked Example with Self-Check | Final reflection screen viewed |
| Scenario-Based Case Study | Final screen of any path reached |
| Parameter-Driven Simulation | "Finish" button clicked after exploration |
| Systems Simulation | "Finish" button clicked after exploration |
| Data Visualisation | "Finish" button clicked after exploration |

---

## Step 4 — Package as SCORM 1.2

### imsmanifest.xml

Generate this manifest. Replace bracketed values from the Content Brief.
Use a UUID for `[unique-identifier]`.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="[unique-identifier]" version="1.0"
  xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"
  xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="
    http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd
    http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd">
  <metadata>
    <schema>ADL SCORM</schema>
    <schemaversion>1.2</schemaversion>
  </metadata>
  <organizations default="org1">
    <organization identifier="org1">
      <title>[Title from Brief]</title>
      <item identifier="item1" identifierref="res1">
        <title>[Title from Brief]</title>
        <adlcp:masteryscore>80</adlcp:masteryscore>
      </item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="res1" type="webcontent"
              adlcp:scormtype="sco" href="index.html">
      <file href="index.html"/>
      <file href="scorm.js"/>
    </resource>
  </resources>
</manifest>
```

### Build the zip

```bash
ARTIFACT="[artifact-name]"
BUILD="/tmp/scorm-build-${ARTIFACT}"

mkdir -p "${BUILD}"

# Write imsmanifest.xml, index.html, scorm.js to ${BUILD}

cd "${BUILD}"
zip -r "/mnt/user-data/outputs/${ARTIFACT}.zip" .
```

The output file must use the `.zip` extension. Do not rename to `.scorm`.

---

## Step 5 — Present Output and Upload Instructions

Present the `.zip` file for download.

Then provide LMS-specific upload instructions based on the platform identified
in Step 1. Use the appropriate section below.

### D2L Brightspace

1. Go to **Content** in your course.
2. In the target module, click **Add Existing** → **SCORM / xAPI Object**.
3. Upload the `.zip` file.
4. Set the title and configure grade item association if scored.
5. Click **Save**.

### Other LMS

1. Locate the SCORM import feature in your LMS — typically found under
   course content, modules, or external tools settings.
2. Upload the `.zip` file and set a title.
3. Configure scoring and grading if applicable.
4. Test the package by launching it as a student (or using student preview).
5. If you encounter display or state issues, check that your LMS supports
   SCORM 1.2 and that popup blockers are disabled.

---

## Handoff Note

End every delivery with a brief handoff covering:

- The resource type and interaction pattern used.
- Whether state persistence is enabled (learners can exit and resume without
  losing progress) or disabled.
- Whether Review and Retake buttons are included on the completion screen.
- Any assumptions made about content or structure.
- A reminder to test the package using student preview or a test student
  account before publishing to learners.