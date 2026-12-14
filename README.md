# check-ui-exam: Controlled UI Skill Optical Bench

A local visual evaluation studio and task harness for comparing AI coding agent UI skills under controlled conditions: identical base model, identical exam brief, isolated workspaces, and one unified 100-point rubric record.

## Exam 01 Results (Pulseledger Release & Incident Studio)

All five runs used the same model and prompt ([tasks/exam-01-pulseledger/PROMPT.md](tasks/exam-01-pulseledger/PROMPT.md)), verified in a live browser across `1440px`, `768px`, and `390px` viewports with zero runtime console errors and zero horizontal overflow:

| Rank | Skill Package | Source | Score | Hygiene Checks | Primary Strength |
| :---: | :--- | :--- | :---: | :---: | :--- |
| 1 | **Emil Kowalski** | [emilkowalski/skills](https://github.com/emilkowalski/skills) | **93/100** | 8/8 | Interactive product UIs and tactile motion (`20/20` motion, instant `Escape` dismissal, zero layout shift) |
| 2 | **Taste Skill** | [tasteskill.dev](https://www.tasteskill.dev/) | **91/100** | 8/8 | Bold product showcase framing, one-section-per-screen discipline, and inline SVG pipeline diagrams |
| 3 | **Impeccable** | [impeccable.style](https://impeccable.style/) | **90/100** | 7/8 | Cohesive anti-slop art direction (`20/20` visual identity, warm daylight OKLCH palette) |
| 4 | **UI Skills** | [ui-skills.com](https://www.ui-skills.com/) | **88/100** | 8/8 | Strict accessibility and design-system hygiene (`20/20` accessibility, 66 ARIA attributes) |
| 5 | **Baseline (No Skill)** | Control run | **74/100** | 4/8 | Functional control; missed `tabular-nums`, `prefers-reduced-motion`, `:active` states, and used `transition: all` |

## Quick Start

Requires Node.js 20+ (no external npm dependencies needed).

```bash
# Launch the Visual Comparison Studio at http://127.0.0.1:4173
npm run preview

# List all registered tasks, vendored skills, and run coverage
npm run list

# Run deterministic static and anti-slop hygiene audit on Exam 01
npm run audit

# Run harness unit tests
npm test
```

## Studio Views

* **Side-by-Side:** Compare any two skills at proportionally scaled `1440px`, `768px`, `390px`, or `Fluid` widths so true desktop and mobile breakpoints render accurately on one screen.
* **Curtain Diff:** Sweep a calibrated vertical split slider across Pane A and Pane B at identical pixel coordinates.
* **5-Up Arena:** Inspect all five builds simultaneously and promote any build to Pane A or Pane B in one click.
* **Single-Record Rubric:** View the 5-axis radar chart, editable 100-point rubric matrix (persisted in `localStorage` with JSON export), automated code telemetry, and build notes.
* **Exam Prompt & Skills:** Inspect or copy task briefs and browse all vendored skill packages.

## Repository Structure

```text
check-ui-exam/
├── bin/ui-exam.mjs           # Local HTTP server, static hygiene auditor, and run scaffolder CLI
├── viewer/                   # Optical Bench UI (HTML, CSS, vanilla ES modules)
├── skills/                   # Vendored upstream Markdown skills and manifest.json
├── tasks/                    # Single-record rubric, Exam 01, Exam 02 (TODO), and reserve task bank
├── runs/                     # Isolated self-contained builds (index.html, NOTES.md, evaluations.json)
├── tests/                    # Node test suite for auditor and schema integrity
├── TODO.md                   # Queued Exam 02 open-ended evaluation and next milestones
└── CONTRIBUTING.md           # Guide for adding skills, tasks, and controlled runs
```

## Upcoming: Exam 02 (Open-Ended Brief)

See [TODO.md](TODO.md) and [tasks/exam-02-open-brief/PROMPT.md](tasks/exam-02-open-brief/PROMPT.md) for the queued second exam: a deliberately vague two-sentence brief with minimal PRD so each skill's autonomous taste, structure, and product thinking can be compared directly.
