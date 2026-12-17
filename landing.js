const FALLBACK_SKILLS = [
  {
    id: 'emilkowalski',
    name: 'Emil Kowalski',
    score: 93,
    dims: [18, 18, 20, 19, 18],
    hygiene: '8/8',
    installCmd: 'npx skills@latest add emilkowalski/skills',
    website: 'https://github.com/emilkowalski/skills',
    previewUrl: './runs/exam-01-pulseledger/emilkowalski/index.html'
  },
  {
    id: 'taste-skill',
    name: 'Taste Skill',
    score: 91,
    dims: [19, 19, 17, 19, 17],
    hygiene: '8/8',
    installCmd: 'npx skills add Leonxlnx/taste-skill',
    website: 'https://www.tasteskill.dev/',
    previewUrl: './runs/exam-01-pulseledger/taste-skill/index.html'
  },
  {
    id: 'impeccable',
    name: 'Impeccable',
    score: 90,
    dims: [20, 19, 15, 18, 18],
    hygiene: '7/8',
    installCmd: 'npx impeccable install',
    website: 'https://impeccable.style/',
    previewUrl: './runs/exam-01-pulseledger/impeccable/index.html'
  },
  {
    id: 'ui-skills',
    name: 'UI Skills',
    score: 88,
    dims: [15, 18, 17, 18, 20],
    hygiene: '8/8',
    installCmd: 'npx ui-skills start',
    website: 'https://www.ui-skills.com/',
    previewUrl: './runs/exam-01-pulseledger/ui-skills/index.html'
  },
  {
    id: 'baseline',
    name: 'Baseline (No Skill)',
    score: 74,
    dims: [14, 17, 11, 17, 15],
    hygiene: '4/8',
    installCmd: 'None',
    website: null,
    previewUrl: './runs/exam-01-pulseledger/baseline/index.html'
  }
];

let activeMode = 'prd';
let hasSubmitted = false;
let skillsCatalog = FALLBACK_SKILLS;
let reportSummary =
  'Every UI skill outperformed the raw baseline (+14 to +19 points) on the exact same model and prompt. Emil Kowalski led overall (93/100), Taste Skill led showcase storytelling (91/100), Impeccable led visual art direction (90/100), and UI Skills led accessibility (88/100).';

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined) continue;
    if (k === 'className') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') {
      node.addEventListener(k.slice(2).toLowerCase(), v);
    } else {
      node.setAttribute(k, String(v));
    }
  }
  for (const child of children) {
    if (child === null || child === undefined) continue;
    node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
  }
  return node;
}

function selectPicks(mode, rawText) {
  const q = (rawText || '').toLowerCase();
  const scores = {
    emilkowalski: mode === 'prd' ? 10 : 10,
    'ui-skills': mode === 'prd' ? 8 : 3,
    'taste-skill': mode === 'vision' ? 8 : 5,
    impeccable: mode === 'vision' ? 9 : 6
  };

  if (/(dashboard|console|app|drawer|modal|motion|animate|transition|micro|filter|table|saas|workflow|tool)/.test(q)) {
    scores.emilkowalski += 5;
  }
  if (/(a11y|accessib|wcag|aria|compliance|enterprise|government|form|keyboard|audit|refactor)/.test(q)) {
    scores['ui-skills'] += 6;
  }
  if (/(landing|launch|marketing|showcase|hero|startup|diagram|product page|convert|pricing|place|shop|cafe)/.test(q)) {
    scores['taste-skill'] += 5;
  }
  if (/(brand|editorial|portfolio|luxury|magazine|gallery|art|aesthetic|palette|typography|roaster|coffee|studio|hotel)/.test(q)) {
    scores.impeccable += 6;
  }

  return Object.entries(scores)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([id]) => {
      const base = skillsCatalog.find((s) => s.id === id);
      if (!base) return null;
      const exam2Url = `./runs/exam-02-open-brief/${id}/index.html`;
      return {
        ...base,
        previewUrl: mode === 'vision' ? exam2Url : base.previewUrl
      };
    })
    .filter(Boolean);
}

function renderPicks() {
  const wrap = document.getElementById('picksWrap');
  if (wrap) {
    wrap.hidden = false;
  }
  const inputVal = document.getElementById('briefInput').value.trim();
  const picks = selectPicks(activeMode, inputVal);
  const grid = document.getElementById('picksGrid');
  grid.replaceChildren();

  const modeLabel = activeMode === 'prd' ? 'PRD Mode' : 'Vision Mode';
  document.getElementById('picksModeTag').textContent = inputVal ? `${modeLabel} · Matched` : modeLabel;

  picks.forEach((skill, idx) => {
    const copyBtn = el('button', {
      type: 'button',
      className: 'copy-btn',
      text: 'Copy',
      onClick: async () => {
        try {
          await navigator.clipboard.writeText(skill.installCmd);
          if (typeof window.trackUiExamEvent === 'function') {
            window.trackUiExamEvent('copy_install_cmd', { skill: skill.id, mode: activeMode });
          }
          copyBtn.textContent = 'Copied';
          setTimeout(() => {
            copyBtn.textContent = 'Copy';
          }, 1200);
        } catch {
          copyBtn.textContent = 'Copy';
        }
      }
    });

    const card = el('article', { className: `pick-card${idx === 0 ? ' primary-pick' : ''}` }, [
      el('div', { className: 'pick-top' }, [
        el('span', { className: 'pick-rank', text: idx === 0 ? '#1 Pick' : '#2 Pick' }),
        el('span', { className: 'pick-score', text: `${skill.score}/100` })
      ]),
      el('h2', { className: 'pick-name', text: skill.name }),
      el('div', { className: 'pick-cmd-row' }, [
        el('code', { className: 'pick-cmd', text: skill.installCmd }),
        copyBtn
      ]),
      el('div', { className: 'pick-links' }, [
        el('a', { className: 'pick-link', href: skill.previewUrl, target: '_blank', rel: 'noopener', text: 'Preview Build' }),
        skill.website
          ? el('a', { className: 'pick-link muted', href: skill.website, target: '_blank', rel: 'noopener', text: 'Source' })
          : null
      ])
    ]);
    grid.appendChild(card);
  });
}

function renderReportTable() {
  document.getElementById('reportSummaryText').textContent = reportSummary;
  const tbody = document.getElementById('reportTableBody');
  tbody.replaceChildren();

  const sorted = [...skillsCatalog].sort((a, b) => b.score - a.score);
  sorted.forEach((s, idx) => {
    tbody.appendChild(
      el('tr', {}, [
        el('td', { text: `#${idx + 1}` }),
        el('td', { text: s.name }),
        el('td', { className: 'num', text: `${s.score}/100` }),
        el('td', { className: 'num', text: String(s.dims[0]) }),
        el('td', { className: 'num', text: String(s.dims[1]) }),
        el('td', { className: 'num', text: String(s.dims[2]) }),
        el('td', { className: 'num', text: String(s.dims[3]) }),
        el('td', { className: 'num', text: String(s.dims[4]) }),
        el('td', { className: 'num', text: s.hygiene }),
        el('td', {}, [
          el('a', {
            className: 'pick-link',
            href: s.previewUrl,
            target: '_blank',
            rel: 'noopener',
            text: 'Open'
          })
        ])
      ])
    );
  });
}

function setMode(nextMode) {
  activeMode = nextMode;
  const prdBtn = document.getElementById('modePrdBtn');
  const visionBtn = document.getElementById('modeVisionBtn');
  const input = document.getElementById('briefInput');

  const isPrd = nextMode === 'prd';
  prdBtn.classList.toggle('active', isPrd);
  prdBtn.setAttribute('aria-selected', String(isPrd));
  visionBtn.classList.toggle('active', !isPrd);
  visionBtn.setAttribute('aria-selected', String(!isPrd));

  input.placeholder = isPrd
    ? 'Paste a short PRD, feature list, or product constraints...'
    : 'Describe your vibe, audience, or one-sentence vision...';

  if (hasSubmitted) {
    renderPicks();
  }
}

async function hydrateFromStaticState() {
  try {
    const res = await fetch('./data/state.json');
    if (!res.ok) return;
    const data = await res.json();
    const bundle = data.runsByTask?.[data.defaultTaskId];
    if (!bundle) return;
    if (bundle.summary) reportSummary = bundle.summary;

    const dims = data.rubric?.dimensions || [];
    const hydrated = data.skills.map((s) => {
      const run = bundle.runs?.[s.id];
      const crit = run?.evaluation?.criteria || {};
      const dimTotals = dims.map((d) =>
        d.criteria.reduce((acc, c) => acc + (typeof crit[c.id] === 'number' ? crit[c.id] : 0), 0)
      );
      return {
        id: s.id,
        name: s.shortName === 'Baseline' ? 'Baseline (No Skill)' : s.name.replace(' Design Eng', ''),
        score: run?.evaluation?.total ?? 0,
        dims: dimTotals.length === 5 ? dimTotals : [0, 0, 0, 0, 0],
        hygiene: run?.audit ? `${run.audit.passedSignals}/${run.audit.totalSignals}` : '-',
        installCmd: s.installCmd || 'None',
        website: s.website || s.repo || null,
        previewUrl: run?.previewUrl ? `./${run.previewUrl.replace(/^\/+/, '')}` : './viewer/index.html'
      };
    });
    if (hydrated.length >= 4) {
      skillsCatalog = hydrated;
    }
  } catch {
    // Keep embedded fallback data when opened directly via file://
  }
}

const THEME_KEY = 'check_ui_exam_theme_v1';

function applyTheme(theme) {
  const isDark = theme === 'dark';
  document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  const btn = document.getElementById('themeToggleBtn');
  if (btn) {
    btn.textContent = isDark ? 'Light' : 'Dark';
    btn.setAttribute('aria-pressed', String(isDark));
  }
}

function initTheme() {
  let saved = 'light';
  try {
    saved = window.localStorage.getItem(THEME_KEY) || 'light';
  } catch {
    saved = 'light';
  }
  applyTheme(saved);
  const btn = document.getElementById('themeToggleBtn');
  if (btn) {
    btn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        window.localStorage.setItem(THEME_KEY, next);
      } catch {
        // Ignore storage errors
      }
    });
  }
}

async function init() {
  initTheme();
  await hydrateFromStaticState();

  document.getElementById('modePrdBtn').addEventListener('click', () => setMode('prd'));
  document.getElementById('modeVisionBtn').addEventListener('click', () => setMode('vision'));

  document.getElementById('pickerForm').addEventListener('submit', (e) => {
    e.preventDefault();
    hasSubmitted = true;
    renderPicks();
    if (typeof window.trackUiExamEvent === 'function') {
      window.trackUiExamEvent('get_picks', { mode: activeMode });
    }
    const wrap = document.getElementById('picksWrap');
    if (wrap) {
      wrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });

  const reportSection = document.getElementById('fullReportSection');
  const readReportBtn = document.getElementById('readReportBtn');
  const closeReportBtn = document.getElementById('closeReportBtn');

  function toggleReport(open) {
    reportSection.hidden = !open;
    readReportBtn.setAttribute('aria-expanded', String(open));
    readReportBtn.textContent = open ? 'Hide Full Report' : 'Read Full Report';
    if (open) {
      reportSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  readReportBtn.addEventListener('click', () => toggleReport(reportSection.hidden));
  closeReportBtn.addEventListener('click', () => toggleReport(false));

  renderReportTable();
}

init();
