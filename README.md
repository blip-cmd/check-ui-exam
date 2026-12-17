# check-ui-exam: UI Skill Optical Bench

> Test UI skills. Pick the right one for your project.

**Live Static Site (zero server):** https://blip-cmd.github.io/check-ui-exam/ · **Full Optical Bench:** https://blip-cmd.github.io/check-ui-exam/viewer/

`check-ui-exam` is an open-source, zero-dependency visual evaluation studio and task harness for AI coding agent UI skills. Instead of guessing from cherry-picked screenshots, you can compare live interactive builds across `1440px`, `768px`, and `390px` viewports, sweep a pixel-accurate curtain diff slider across any two skills, and score every run against a single 100-point rubric record.

## Exam 01 Results (Pulseledger Release & Incident Studio)

All five isolated runs used the exact same model and prompt ([tasks/exam-01-pulseledger/PROMPT.md](tasks/exam-01-pulseledger/PROMPT.md)), verified in a live browser across `1440px`, `768px`, and `390px` viewports with zero runtime console errors and zero horizontal overflow:

| Rank | Skill Package | Source | Score | Hygiene Checks | Best Fit |
| :---: | :--- | :--- | :---: | :---: | :--- |
| 1 | **Emil Kowalski** | [emilkowalski/skills](https://github.com/emilkowalski/skills) | **93/100** | 8/8 | Interactive product UIs and tactile motion (`20/20` motion, instant `Escape` dismissal, zero layout shift) |
| 2 | **Taste Skill** | [tasteskill.dev](https://www.tasteskill.dev/) | **91/100** | 8/8 | Bold product showcase framing, one-section-per-screen discipline, and inline SVG pipeline diagrams |
| 3 | **Impeccable** | [impeccable.style](https://impeccable.style/) | **90/100** | 7/8 | Cohesive anti-slop art direction (`20/20` visual identity, warm daylight OKLCH palette) |
| 4 | **UI Skills** | [ui-skills.com](https://www.ui-skills.com/) | **88/100** | 8/8 | Strict accessibility and design-system hygiene (`20/20` accessibility, 66 ARIA attributes) |
| 5 | **Baseline (No Skill)** | Control run | **74/100** | 4/8 | Functional control; missed `tabular-nums`, `prefers-reduced-motion`, `:active` states, and used `transition: all` |

## Exam 02 Results (Kestrel Roasters Minimal Open Brief)

A deliberately vague two-sentence brief with no PRD ([tasks/exam-02-open-brief/PROMPT.md](tasks/exam-02-open-brief/PROMPT.md)) so each skill had to invent the layout, visual world, copy voice, and interactive scope autonomously:

| Rank | Skill Package | Score | Hygiene Checks | Observed Highlights |
| :---: | :--- | :---: | :---: | :--- |
| 1 | **Emil Kowalski** | **94/100** | 8/8 | Cleanest `390px` mobile framing (`20/20` spatial, `20/20` motion), Loring S15 curve, roast comparator slider, clip-path tabs |
| 2 | **Impeccable** | **91/100** | 7/8 | Top visual art direction (`20/20` identity), warm OKLCH parchment-to-espresso brew lab, live-switching SVG roast curve plot |
| 3 | **Taste Skill** | **88/100** | 7/8 | Disciplined Finnieston `place` aesthetic, arched-window architectural SVG scene, single primary CTA |
| 4 | **UI Skills** | **85/100** | 8/8 | Top ARIA accessibility (`69` attributes, `alertdialog` clear confirmation), penalized by an observed `75px` mobile overflow at `390px` |
| 5 | **Baseline (No Skill)** | **79/100** | 5/8 | Warm coffee palette with zero mobile overflow, but omitted `tabular-nums`, `prefers-reduced-motion`, and used `transition: all` |

## Try It Locally in 10 Seconds

Requires Node.js 20+ (zero external `npm` dependencies to install).

```bash
git clone https://github.com/blip-cmd/check-ui-exam.git
cd check-ui-exam
npm run preview
# Open http://127.0.0.1:4173
```

Other built-in commands:

```bash
npm run list    # List registered skills, tasks, and run coverage
npm run audit   # Print static anti-slop & hygiene telemetry across all runs
npm test        # Run unit tests for the auditor and task/rubric schemas
```

## What You Can Do in the Studio

* **Side-by-Side Split:** Compare any two skills at proportionally scaled `1440px`, `768px`, `390px`, or `Fluid` widths so true desktop and mobile breakpoints render side by side without collapsing into tablet widths.
* **Curtain Diff:** Drag a calibrated vertical divider across Pane A and Pane B at identical pixel coordinates.
* **5-Up Arena:** View all five live builds at once and promote any run to Pane A or Pane B in one click.
* **Single-Record Rubric:** Inspect the 5-axis radar overlay, edit criterion scores live (persisted in `localStorage` with JSON export), review automated code telemetry, and read each run's build notes.
* **Exam Prompt & Skills:** Copy exam briefs and inspect the vendored upstream skill packages.

## Repository Layout

```text
check-ui-exam/
├── bin/ui-exam.mjs           # Local HTTP server, static hygiene auditor, and run scaffolder CLI
├── viewer/                   # Optical Bench UI (HTML, CSS, vanilla ES modules)
├── skills/                   # Vendored upstream Markdown skills and manifest.json
├── tasks/                    # Single-record rubric, Exam 01, Exam 02 (TODO), and reserve task bank
├── runs/                     # Isolated self-contained builds (index.html, NOTES.md, evaluations.json)
├── tests/                    # Node test suite for auditor and schema integrity
├── TODO.md                   # Queued Exam 02 open-ended evaluation and roadmap
├── CONTRIBUTING.md           # How to add skills, tasks, and controlled runs
├── CLA.md                    # Contributor License Agreement
├── LICENSE                   # GNU AGPL-3.0 (code)
└── LICENSE-CONTENT.md        # Creative Commons BY-NC-ND 4.0 (exam briefs, rubric, reports)
```

## Agent Discovery, SEO & Site Analytics

* **For AI Agents & Crawlers:** Machine-readable summaries live at [llms.txt](https://blip-cmd.github.io/check-ui-exam/llms.txt), [llms-full.txt](https://blip-cmd.github.io/check-ui-exam/llms-full.txt), and [data/state.json](https://blip-cmd.github.io/check-ui-exam/data/state.json), alongside `robots.txt`, `sitemap.xml`, and JSON-LD structured data.
* **Privacy-Friendly Site Tracking:** Set your `goatcounterCode`, `ga4MeasurementId`, or `plausibleDomain` in [analytics.config.json](analytics.config.json) to activate zero-server pageview and event tracking (`get_picks`, `copy_install_cmd`) across all pages.

## License & Attribution

* **Code** (`bin/`, `viewer/`, `tests/`, and tooling) is licensed under the [GNU Affero General Public License v3.0 (AGPL-3.0)](LICENSE). You may use, study, and modify it, and if you distribute or run a modified version as a hosted web service, you must publish your modified source under AGPL-3.0 with attribution.
* **Exam Briefs, Rubric & Evaluation Reports** (`tasks/`, `runs/*/evaluations.json`, `runs/*/NOTES.md`, and documentation) are licensed under [Creative Commons BY-NC-ND 4.0](LICENSE-CONTENT.md). You may read and share them with credit, but may not sell them or publish modified commercial derivatives.
* **Contributions & Commercial Licensing:** All pull requests require agreement to the [Contributor License Agreement](CLA.md), which preserves public availability while granting `blip-cmd` dual-licensing and commercial rights.
* **Vendored Upstream Skills:** Files in `skills/` retain their respective upstream licenses and authorship: [Impeccable](https://github.com/pbakaus/impeccable) (Apache-2.0, Paul Bakaus), [UI Skills](https://github.com/ibelick/skills) (MIT, Julien Thibeaut), [Emil Kowalski Skills](https://github.com/emilkowalski/skills) (Emil Kowalski), and [Taste Skill](https://github.com/Leonxlnx/taste-skill) (MIT, Leonxlnx).

Copyright (c) 2026 blip-cmd. All rights reserved where applicable.
