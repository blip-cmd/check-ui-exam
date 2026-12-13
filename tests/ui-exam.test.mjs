import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditHtmlSource } from '../bin/ui-exam.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

test('auditHtmlSource detects hygiene and anti-slop signals accurately', () => {
  const cleanHtml = `<!DOCTYPE html>
  <html><head><style>
    :root { --bg: oklch(0.18 0.01 250); --ink: oklch(0.95 0.01 250); }
    .num { font-variant-numeric: tabular-nums; }
    button { transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1); }
    button:active { transform: scale(0.97); }
    button:focus-visible { outline: 2px solid currentColor; }
    @media (max-width: 768px) { .grid { display: block; } }
    @media (prefers-reduced-motion: reduce) { button { transition: none; } }
  </style></head>
  <body>
    <button aria-expanded="false">Inspect</button>
    <svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="4"/></svg>
    <script>window.addEventListener('keydown', (e) => { if (e.key === 'Escape') {} });</script>
  </body></html>`;

  const res = auditHtmlSource(cleanHtml);
  assert.equal(res.usesOklch, true);
  assert.equal(res.usesCustomBezier, true);
  assert.equal(res.passedSignals, 8);
  assert.equal(res.totalSignals, 8);
});

test('auditHtmlSource flags purple gradient slop and transition: all', () => {
  const sloppyHtml = `<!DOCTYPE html>
  <html><head><style>
    .hero { background: linear-gradient(135deg, #6366f1, #a855f7); transition: all 0.4s ease-in; }
  </style></head><body><div>Hello</div></body></html>`;

  const res = auditHtmlSource(sloppyHtml);
  const byId = Object.fromEntries(res.signals.map((s) => [s.id, s.pass]));
  assert.equal(byId.no_purple_slop, false);
  assert.equal(byId.no_transition_all, false);
  assert.equal(byId.tabular_nums, false);
});

test('manifest, rubric, and task index schemas are valid and synchronized', () => {
  const skills = JSON.parse(fs.readFileSync(path.join(ROOT, 'skills', 'manifest.json'), 'utf8'));
  const rubric = JSON.parse(fs.readFileSync(path.join(ROOT, 'tasks', 'rubric.json'), 'utf8'));
  const tasks = JSON.parse(fs.readFileSync(path.join(ROOT, 'tasks', 'index.json'), 'utf8'));

  assert.equal(skills.skills.length, 5);
  assert.equal(rubric.maxScore, 100);
  const totalPts = rubric.dimensions.reduce(
    (acc, d) => acc + d.criteria.reduce((s, c) => s + c.points, 0),
    0
  );
  assert.equal(totalPts, 100);
  assert.ok(tasks.tasks.length >= 4);
  for (const t of tasks.tasks) {
    assert.ok(fs.existsSync(path.join(ROOT, t.promptPath)), `Missing prompt file: ${t.promptPath}`);
  }
});
