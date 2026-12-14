# Project TODO

## Next Evaluation Milestone

- [ ] **Run Exam 02 (`exam-02-open-brief`):** Execute five isolated builds (baseline + Impeccable + UI Skills + Emil Kowalski + Taste Skill) against the deliberately vague two-sentence brief in `tasks/exam-02-open-brief/PROMPT.md` with no detailed PRD, letting each skill drive architecture, art direction, copy, and interactions.
  - Initialize run folders with: `node bin/ui-exam.mjs init-run exam-02-open-brief`
  - Audit static hygiene with: `node bin/ui-exam.mjs audit exam-02-open-brief`
  - Record single-record scores in `runs/exam-02-open-brief/evaluations.json` and compare against Exam 01 to measure how each skill performs under high-specification vs. open-ended briefs.

## Optional Follow-Ups

- [ ] Execute reserve bank tasks (`task-02-saltmarsh-archive`, `task-03-kinetic-checkout`, `task-04-slop-remediation`) as needed.
- [ ] Add cross-model comparison runs (for example, running the same Exam 01 prompt on a second base model to separate model capability from skill lift).
