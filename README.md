# NYU Creating Connections — Navon Task

A browser-based global/local letter perception task for research participants, designed for use on iPad with accessibility in mind.

---

## What is the Navon Task

Participants see a large letter shape (the **global** level) composed entirely of smaller letters (the **local** level). They are shown a target letter and must respond **Yes** if it appears at either level, or **No** if it is absent from both.

For example: a large **H** made of small **E**s — if the target is **H**, the correct answer is Yes (global match). If the target is **E**, the correct answer is also Yes (local match). If the target is **O**, the correct answer is No.

This task measures global vs. local visual processing, which is relevant to attention and fine motor research in populations such as individuals with Parkinson's disease.

---

## Requirements

- Any modern browser — Safari on iPad is the intended deployment target
- No installation or build step required

---

## Running Locally

```bash
cd nyu-creating-connections-navon
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser. Press `Ctrl+C` to stop.

---

## Using the App

### Start screen

1. Enter the **participant name** — used in the CSV filename and in every data row
2. Set the **number of trials** (5–100, default 20)
3. Click **Demo** for a guided example, or **Start Test** to begin

### Each trial

| Phase | Duration | What happens |
|---|---|---|
| Blank gap | 500 ms | Screen clears between trials |
| Target prep | 2 s | Large animated letter: "Look for this letter: **H**" |
| Stimulus | Until response | Navon figure appears; Yes/No buttons activate |

The Yes/No buttons are disabled during the blank and prep phases so accidental early responses are not recorded.

### Results

After all trials, a summary page shows:
- Overall accuracy and average response time
- Breakdown by target position (Global / Local / Absent)
- Per-trial table (target, letters shown, response, correct, time)

Click **Download CSV** to save the session data as a `.csv` file. On iPad Safari this triggers a save-to-Files prompt. Click **Try Again** to return to the start screen.

---

## Data Format

Files are named `<participant>_<YYYYMMDD-HHmmss>.csv`.

| Column | Description |
|---|---|
| `participant` | Name entered on the start screen |
| `trial` | Trial number (1-indexed) |
| `target` | The letter participants were looking for |
| `global_letter` | The large composite letter shape |
| `local_letter` | The small letters making up the shape |
| `target_position` | `Global`, `Local`, or `Absent` |
| `response` | `Yes` or `No` |
| `correct` | `true` or `false` |
| `reaction_time_s` | Seconds from figure appearance to response (3 decimal places) |

Reaction time is measured from when the Navon figure appears — the prep phase duration is excluded.

---

## Project Structure

| File | Purpose |
|---|---|
| `index.html` | Page shell: three `<div>` sections (instructions, test-area, results) swapped in/out |
| `js/letters.js` | Letter alphabet (`H O E T`) and 11×10 binary grid patterns for each letter |
| `js/display.js` | All DOM rendering: figure creation, section switching, prep phase, button state |
| `js/test.js` | State machine: trial generation, response handling, demo and test modes |
| `js/results.js` | Stats calculation, CSV generation and download, results page HTML |
| `js/main.js` | Wires `onclick` handlers to `window.*`, fires `DOMContentLoaded` init |
| `css/styles.css` | Layout, Navon grid, accessibility sizing, prep-phase animation |

---

## Architecture

### Module system

Five plain JavaScript object singletons, loaded via `<script>` tags in dependency order:

```
letters.js → display.js → test.js → results.js → main.js
```

Each module is a `const` object with methods.

### Navon figure rendering

`display.createNavonFigure(global, local)` looks up the 11×10 binary grid for the `global` letter in `letterPatterns`. It iterates every cell: a `1` renders the `local` letter as text, a `0` renders nothing. CSS grid (10 columns × 11 rows) lays the cells out as the composite figure.

### Trial flow

```
startTest()
  └─ showTrial()
       ├─ generateTrial()       picks random target; 50% chance it's present
       ├─ disableButtons()
       ├─ showTargetPrep()      500 ms blank → 2 s animated letter → callback fires
       └─ [callback]            createNavonFigure() + enableButtons() + startTime

handleResponse(bool)
  ├─ calculates reactionTime = Date.now() - startTime
  ├─ pushes trial record to trialData[]
  └─ next trial OR results.showResults(trialData, participantName)
```

### Trial generation

Target letter is picked randomly from `['H', 'O', 'E', 'T']`. A coin flip decides whether the target is present:

- **Present**: target placed at global or local level (50/50); the other level gets a random non-target letter
- **Absent**: both levels independently pick random non-target letters; `targetPosition` recorded as `'Absent'`

---

## Deployment

Hosted on Vercel as a static site. No build configuration necessary