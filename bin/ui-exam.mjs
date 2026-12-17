#!/usr/bin/env node
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

const ALLOWED_PREFIXES = ['viewer', 'runs', 'tasks', 'skills', 'data', 'assets'];

function readJsonSafe(relPath, fallback = null) {
  const full = path.resolve(ROOT_DIR, relPath);
  if (!full.startsWith(ROOT_DIR + path.sep) || !fs.existsSync(full)) {
    return fallback;
  }
  return JSON.parse(fs.readFileSync(full, 'utf8'));
}

function readTextSafe(relPath, fallback = '') {
  const full = path.resolve(ROOT_DIR, relPath);
  if (!full.startsWith(ROOT_DIR + path.sep) || !fs.existsSync(full)) {
    return fallback;
  }
  return fs.readFileSync(full, 'utf8');
}

export function auditHtmlSource(html) {
  const lines = html.split(/\r?\n/).length;
  const bytes = Buffer.byteLength(html, 'utf8');
  const cssVars = new Set((html.match(/--[a-zA-Z0-9_-]+\s*:/g) || []).map((m) => m.replace(':', '').trim())).size;
  const usesOklch = /oklch\s*\(/i.test(html);
  const usesTabularNums = /tabular-nums/i.test(html);
  const usesReducedMotion = /prefers-reduced-motion/i.test(html);
  const usesFocusVisible = /:focus-visible/i.test(html);
  const usesActiveState = /:active\b/i.test(html);
  const usesCustomBezier = /cubic-bezier\s*\(/i.test(html);
  const hasTransitionAll = /transition\s*:[^;{}]*\ball\b/i.test(html);
  const hasPurpleSlopGradient = /linear-gradient\s*\([^)]*(#8b5cf6|#6366f1|#a855f7|#9333ea|purple|violet)[^)]*\)/i.test(html);
  const hasEscapeHandler = /Escape/i.test(html);
  const ariaCount = (html.match(/\baria-[a-z-]+=/gi) || []).length;
  const mediaQueries = (html.match(/@media\b/gi) || []).length;
  const inlineSvgs = (html.match(/<svg\b/gi) || []).length;

  const signals = [
    { id: 'tabular_nums', label: 'Tabular numerals', pass: usesTabularNums },
    { id: 'reduced_motion', label: 'Reduced-motion query', pass: usesReducedMotion },
    { id: 'focus_visible', label: 'Keyboard focus-visible', pass: usesFocusVisible },
    { id: 'active_press', label: 'Active press feedback', pass: usesActiveState },
    { id: 'no_transition_all', label: 'Avoids transition: all', pass: !hasTransitionAll },
    { id: 'no_purple_slop', label: 'No purple SaaS gradient', pass: !hasPurpleSlopGradient },
    { id: 'escape_dismiss', label: 'Escape key dismissal', pass: hasEscapeHandler },
    { id: 'responsive_queries', label: 'Responsive media rules', pass: mediaQueries >= 2 }
  ];

  const passedSignals = signals.filter((s) => s.pass).length;

  return {
    bytes,
    kb: Number((bytes / 1024).toFixed(1)),
    lines,
    cssVars,
    usesOklch,
    usesCustomBezier,
    ariaCount,
    mediaQueries,
    inlineSvgs,
    passedSignals,
    totalSignals: signals.length,
    signals
  };
}

function buildState() {
  const skillManifest = readJsonSafe('skills/manifest.json', { skills: [] });
  const taskIndex = readJsonSafe('tasks/index.json', { defaultTaskId: '', tasks: [] });
  const rubric = readJsonSafe('tasks/rubric.json', { dimensions: [] });

  const tasks = taskIndex.tasks.map((task) => ({
    ...task,
    promptMarkdown: readTextSafe(task.promptPath, '')
  }));

  const runsByTask = {};
  for (const task of tasks) {
    const taskRunsDir = path.resolve(ROOT_DIR, 'runs', task.id);
    const evaluations = readJsonSafe(path.join('runs', task.id, 'evaluations.json'), null);
    const skillRuns = {};

    for (const skill of skillManifest.skills) {
      const htmlRel = path.join('runs', task.id, skill.id, 'index.html');
      const notesRel = path.join('runs', task.id, skill.id, 'NOTES.md');
      const fullHtml = path.resolve(ROOT_DIR, htmlRel);
      if (fs.existsSync(fullHtml)) {
        const html = fs.readFileSync(fullHtml, 'utf8');
        const notes = readTextSafe(notesRel, '');
        skillRuns[skill.id] = {
          skillId: skill.id,
          available: true,
          previewUrl: `/runs/${encodeURIComponent(task.id)}/${encodeURIComponent(skill.id)}/index.html`,
          notes,
          audit: auditHtmlSource(html),
          evaluation: evaluations && evaluations.scores ? evaluations.scores[skill.id] || null : null
        };
      } else {
        skillRuns[skill.id] = {
          skillId: skill.id,
          available: false,
          previewUrl: null,
          notes: '',
          audit: null,
          evaluation: null
        };
      }
    }

    runsByTask[task.id] = {
      taskId: task.id,
      hasRuns: fs.existsSync(taskRunsDir) && Object.values(skillRuns).some((r) => r.available),
      summary: evaluations ? evaluations.summary || null : null,
      runs: skillRuns
    };
  }

  return {
    generatedAt: new Date().toISOString(),
    defaultTaskId: taskIndex.defaultTaskId,
    skills: skillManifest.skills,
    tasks,
    rubric,
    runsByTask
  };
}

function resolveSafeStaticFile(urlPathname) {
  let decoded = '';
  try {
    decoded = decodeURIComponent(urlPathname);
  } catch {
    return null;
  }
  if (decoded.includes('\0')) {
    return null;
  }
  if (decoded === '/' || decoded === '/index.html') {
    return path.resolve(ROOT_DIR, 'index.html');
  }
  if (
    decoded === '/landing.css' ||
    decoded === '/landing.js' ||
    decoded === '/roadmap.html' ||
    decoded === '/analytics.js' ||
    decoded === '/analytics.config.json' ||
    decoded === '/llms.txt' ||
    decoded === '/llms-full.txt' ||
    decoded === '/robots.txt' ||
    decoded === '/sitemap.xml' ||
    decoded === '/LICENSE' ||
    decoded === '/LICENSE-CONTENT.md' ||
    decoded === '/CLA.md'
  ) {
    const rootFile = path.resolve(ROOT_DIR, decoded.slice(1));
    if (rootFile.startsWith(ROOT_DIR + path.sep) && fs.existsSync(rootFile) && fs.statSync(rootFile).isFile()) {
      return rootFile;
    }
  }
  const trimmed = decoded.replace(/^\/+/, '');
  const topSegment = trimmed.split('/')[0];
  if (!ALLOWED_PREFIXES.includes(topSegment)) {
    const viewerCandidate = path.resolve(ROOT_DIR, 'viewer', trimmed);
    const viewerRoot = path.resolve(ROOT_DIR, 'viewer');
    if (viewerCandidate.startsWith(viewerRoot + path.sep) && fs.existsSync(viewerCandidate) && fs.statSync(viewerCandidate).isFile()) {
      return viewerCandidate;
    }
    return null;
  }

  const candidate = path.resolve(ROOT_DIR, trimmed);
  if (!candidate.startsWith(ROOT_DIR + path.sep)) {
    return null;
  }
  if (!fs.existsSync(candidate) || !fs.statSync(candidate).isFile()) {
    return null;
  }
  return candidate;
}

function startServer(port = 4173) {
  const server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url || '/', `http://127.0.0.1:${port}`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'Method not allowed' }));
      return;
    }

    if (reqUrl.pathname === '/api/state') {
      const payload = JSON.stringify(buildState());
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store'
      });
      res.end(req.method === 'HEAD' ? undefined : payload);
      return;
    }

    const filePath = resolveSafeStaticFile(reqUrl.pathname);
    if (!filePath) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': 'no-cache'
    });
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    fs.createReadStream(filePath).pipe(res);
  });

  server.listen(port, '127.0.0.1', () => {
    console.log(`UI Skill Preview Studio running at http://127.0.0.1:${port}`);
  });
}

function runList() {
  const state = buildState();
  console.log('=== Skills ===');
  for (const s of state.skills) {
    console.log(`  - ${s.id.padEnd(14)} ${s.name}${s.website ? ` (${s.website})` : ''}`);
  }
  console.log('\n=== Tasks ===');
  for (const t of state.tasks) {
    const taskRuns = state.runsByTask[t.id]?.runs || {};
    const ready = Object.values(taskRuns).filter((r) => r.available).length;
    console.log(`  - ${t.id.padEnd(28)} [${ready}/${state.skills.length} runs] ${t.title}`);
  }
}

function runAudit(targetTaskId) {
  const state = buildState();
  const taskId = targetTaskId || state.defaultTaskId;
  const bundle = state.runsByTask[taskId];
  if (!bundle) {
    console.error(`Unknown task: ${taskId}`);
    process.exit(1);
  }
  console.log(`Audit for task: ${taskId}\n`);
  console.log(
    `${'Skill'.padEnd(15)} ${'Size'.padStart(7)} ${'Lines'.padStart(6)} ${'CSSVars'.padStart(8)} ${'OKLCH'.padStart(6)} ${'Bezier'.padStart(7)} ${'ARIA'.padStart(5)} ${'Checks'.padStart(8)} ${'Rubric'.padStart(8)}`
  );
  console.log('-'.repeat(78));
  for (const skill of state.skills) {
    const run = bundle.runs[skill.id];
    if (!run || !run.available) {
      console.log(`${skill.id.padEnd(15)} ${'MISSING'.padStart(7)}`);
      continue;
    }
    const a = run.audit;
    const scoreStr = run.evaluation ? `${run.evaluation.total}/100` : 'pending';
    console.log(
      `${skill.id.padEnd(15)} ${(a.kb + 'KB').padStart(7)} ${String(a.lines).padStart(6)} ${String(a.cssVars).padStart(8)} ${(a.usesOklch ? 'yes' : 'no').padStart(6)} ${(a.usesCustomBezier ? 'yes' : 'no').padStart(7)} ${String(a.ariaCount).padStart(5)} ${(a.passedSignals + '/' + a.totalSignals).padStart(8)} ${scoreStr.padStart(8)}`
    );
  }
}

function runInit(taskId, skillId) {
  const state = buildState();
  const task = state.tasks.find((t) => t.id === taskId);
  if (!task) {
    console.error(`Task not found: ${taskId}`);
    process.exit(1);
  }
  const targets = skillId ? state.skills.filter((s) => s.id === skillId) : state.skills;
  if (targets.length === 0) {
    console.error(`Skill not found: ${skillId}`);
    process.exit(1);
  }
  for (const s of targets) {
    const dir = path.resolve(ROOT_DIR, 'runs', task.id, s.id);
    fs.mkdirSync(dir, { recursive: true });
    console.log(`Prepared run folder: runs/${task.id}/${s.id}/`);
  }
}

export function buildStaticState() {
  const state = buildState();
  for (const taskBundle of Object.values(state.runsByTask)) {
    for (const run of Object.values(taskBundle.runs)) {
      if (run.previewUrl && run.previewUrl.startsWith('/')) {
        run.previewUrl = run.previewUrl.slice(1);
      }
    }
  }
  const dataDir = path.resolve(ROOT_DIR, 'data');
  fs.mkdirSync(dataDir, { recursive: true });
  const outPath = path.join(dataDir, 'state.json');
  fs.writeFileSync(outPath, JSON.stringify(state, null, 2) + '\n', 'utf8');
  return outPath;
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isDirectRun) {
  const args = process.argv.slice(2);
  const cmd = args[0] || 'serve';

  if (cmd === 'serve') {
    const portIdx = args.indexOf('--port');
    const port = portIdx !== -1 && args[portIdx + 1] ? Number(args[portIdx + 1]) : Number(process.env.PORT || 4173);
    startServer(port);
  } else if (cmd === 'list') {
    runList();
  } else if (cmd === 'audit') {
    runAudit(args[1]);
  } else if (cmd === 'build-static') {
    const out = buildStaticState();
    console.log(`Static state written to ${path.relative(ROOT_DIR, out)}`);
  } else if (cmd === 'init-run') {
    if (!args[1]) {
      console.error('Usage: node bin/ui-exam.mjs init-run <task-id> [skill-id]');
      process.exit(1);
    }
    runInit(args[1], args[2]);
  } else {
    console.log('Commands: serve [--port 4173] | list | audit [task-id] | build-static | init-run <task-id> [skill-id]');
  }
}
