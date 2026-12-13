# check-ui-exam: Controlled UI Skill Optical Bench

A side-by-side visual evaluation studio and task suite for comparing AI coding agent UI skills under controlled conditions (identical model, identical task prompt, isolated workspaces, and one unified 100-point rubric record).

## Evaluated UI Skill Packages

| ID | Source | Website | Core Strength |
| :--- | :--- | :--- | :--- |
| `baseline` | Raw model control | None | Unskilled baseline using the exact same model and prompt |
| `impeccable` | `pbakaus/impeccable` | https://impeccable.style/ | Anti-slop guardrails, OKLCH color worlds, typographic authority, critique/audit |
| `ui-skills` | `ibelick/skills` | https://www.ui-skills.com/ | Opinionated baseline constraints, tabular numerals, motion hygiene, WCAG checks |
| `emilkowalski` | `emilkowalski/skills` | https://github.com/emilkowalski/skills | Micro-interaction curves, sub-250ms transitions, tactile press states, zero layout shift |
| `taste-skill` | `Leonxlnx/taste-skill` | https://www.tasteskill.dev/ | Software-register voice, equal content edges, procedural diagrams, 1440/768/390px checks |

## Quick Start

```bash
# Start the Visual Comparison Studio at http://127.0.0.1:4173
npm run preview

# List all tasks, vendored skills, and completed runs
npm run list

# Run deterministic static & hygiene audit across all runs of a task
npm run audit
```

## Repository Layout

* `skills/`: Vendored upstream Markdown skill packages and `manifest.json`.
* `tasks/`: Unified 100-point rubric (`rubric.json`, `RUBRIC.md`), flagship exam (`exam-01-pulseledger/PROMPT.md`), and reserve task bank (`tasks/bank/`).
* `runs/<task-id>/<skill-id>/`: Isolated single-file `index.html` builds, builder `NOTES.md`, and `evaluations.json`.
* `viewer/`: Precision Optical Bench web viewer (Side-by-Side Split, Curtain Diff Slider, 5-Up Arena, Single-Record Rubric & Radar, and Prompt/Skill Inspector).
* `bin/ui-exam.mjs`: Zero-dependency local preview server, static hygiene auditor, and run scaffolder.
