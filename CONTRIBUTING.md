# Contributing to check-ui-exam

Contributions are welcome for new UI skill packages, discriminative exam briefs, isolated model runs, and viewer improvements.

## Core Evaluation Rules

To keep comparisons fair and repeatable across skills:

1. **Hold the model and prompt constant:** Every run inside `runs/<task-id>/` must use the exact same base model and the exact same prompt file from `tasks/`.
2. **Enforce strict workspace isolation:** Each skill run may read only its assigned directory under `skills/<skill-id>/` and the target `PROMPT.md`. The `baseline` run must read no skill files at all.
3. **Deliver self-contained builds:** Each run outputs a standalone `runs/<task-id>/<skill-id>/index.html` (no build step required, no fragile external image URLs) plus a concise `NOTES.md` documenting how the skill shaped the output.
4. **Score against one rubric:** Record all 20 criterion scores (`0` to `5` points each) in `runs/<task-id>/evaluations.json` matching `tasks/rubric.json`.

## Adding a New UI Skill

1. Vendor the skill's Markdown files under `skills/<skill-id>/` with a clear `SKILL.md` entry point.
2. Register the skill in `skills/manifest.json` with its `id`, `name`, `shortName`, `author`, `website`, `repo`, `installCmd`, `entryFiles`, and `focus`.
3. Run `npm test` to confirm schema validity.

## Adding a New Exam Task

1. Create `tasks/<task-id>/PROMPT.md` (or place reserve tasks under `tasks/bank/<task-id>/PROMPT.md`).
2. Register the task in `tasks/index.json` with its `id`, `kind`, `title`, `badge`, `summary`, `promptPath`, and `whyItDiscriminates`.
3. Scaffold run folders with:
   ```bash
   node bin/ui-exam.mjs init-run <task-id>
   ```

## Verifying and Committing

Before opening a pull request or sharing a branch:

```bash
npm test
npm run audit
```

* Verify all modified or newly added `index.html` runs load with zero console errors and zero horizontal overflow at `1440px`, `768px`, and `390px`.
* Use atomic Conventional Commits (`feat(tasks): ...`, `feat(runs): ...`, `fix(viewer): ...`, `docs(readme): ...`).
* Never commit secrets, `.env` files, or `node_modules/`.
* By opening a pull request, you confirm that you agree to the [Contributor License Agreement](CLA.md) (`GNU AGPL-3.0` for code, `CC BY-NC-ND 4.0` for exam briefs and reports, with dual-licensing rights granted to `blip-cmd`).
