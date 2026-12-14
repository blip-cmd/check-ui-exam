const STORAGE_KEY = 'check_ui_exam_custom_scores_v1';

const SKILL_COLORS = {
  baseline: '#8b95a7',
  impeccable: '#f06837',
  'ui-skills': '#38bdf8',
  emilkowalski: '#a78bfa',
  'taste-skill': '#35c47c'
};

const appState = {
  data: null,
  taskId: '',
  mode: 'split',
  viewport: '1440',
  fitScale: true,
  skillA: 'impeccable',
  skillB: 'taste-skill',
  curtainPct: 50,
  customScores: loadSavedScores(),
  observers: []
};

function loadSavedScores() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveCustomScores() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(appState.customScores));
  } catch {
    // Ignore storage quota warnings
  }
}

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

function clearObservers() {
  for (const obs of appState.observers) {
    obs.disconnect();
  }
  appState.observers = [];
}

function getCriterionScore(taskId, skillId, criterionId) {
  const override = appState.customScores?.[taskId]?.[skillId]?.[criterionId];
  if (typeof override === 'number') return override;
  const evalObj = appState.data?.runsByTask?.[taskId]?.runs?.[skillId]?.evaluation;
  if (evalObj?.criteria && typeof evalObj.criteria[criterionId] === 'number') {
    return evalObj.criteria[criterionId];
  }
  return null;
}

function getDimensionTotal(taskId, skillId, dimension) {
  let sum = 0;
  let hasAny = false;
  for (const c of dimension.criteria) {
    const val = getCriterionScore(taskId, skillId, c.id);
    if (typeof val === 'number') {
      sum += val;
      hasAny = true;
    }
  }
  return hasAny ? sum : null;
}

function getTotalScore(taskId, skillId) {
  const dims = appState.data?.rubric?.dimensions || [];
  let sum = 0;
  let hasAny = false;
  for (const d of dims) {
    const dt = getDimensionTotal(taskId, skillId, d);
    if (typeof dt === 'number') {
      sum += dt;
      hasAny = true;
    }
  }
  return hasAny ? sum : null;
}

function setCriterionOverride(taskId, skillId, criterionId, value) {
  if (!appState.customScores[taskId]) appState.customScores[taskId] = {};
  if (!appState.customScores[taskId][skillId]) appState.customScores[taskId][skillId] = {};
  appState.customScores[taskId][skillId][criterionId] = value;
  saveCustomScores();
}

function attachScaledIframe(hostContainer, previewUrl, titleText) {
  const box = el('div', { className: 'iframe-scale-box' });
  const iframe = el('iframe', {
    className: 'preview-iframe',
    src: previewUrl,
    title: titleText,
    loading: 'eager'
  });
  box.appendChild(iframe);
  hostContainer.appendChild(box);

  function layoutFrame() {
    const rect = hostContainer.getBoundingClientRect();
    const availW = Math.max(260, rect.width - 24);
    const availH = Math.max(240, rect.height - 24);

    if (appState.viewport === 'fluid') {
      box.style.width = `${availW}px`;
      box.style.height = `${availH}px`;
      iframe.style.width = `${availW}px`;
      iframe.style.height = `${availH}px`;
      iframe.style.transform = 'none';
      return;
    }

    const targetW = Number(appState.viewport) || 1440;
    const scale = appState.fitScale ? Math.min(1, availW / targetW) : 1;
    const scaledW = Math.round(targetW * scale);
    const logicalH = Math.round(availH / scale);

    box.style.width = `${scaledW}px`;
    box.style.height = `${availH}px`;
    iframe.style.width = `${targetW}px`;
    iframe.style.height = `${logicalH}px`;
    iframe.style.transform = `scale(${scale})`;
  }

  const ro = new ResizeObserver(layoutFrame);
  ro.observe(hostContainer);
  appState.observers.push(ro);
  requestAnimationFrame(layoutFrame);
}

function renderEmptyTaskRuns(stage, task) {
  const card = el('div', { className: 'empty-run-banner' }, [
    el('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px;' }, [
      el('div', { className: 'eyebrow', text: task.badge || 'Reserve Bank Task' }),
      el('span', { className: 'badge-pill', text: 'Coming Soon' })
    ]),
    el('h2', { className: 'section-heading', text: task.title }),
    el('p', { text: task.summary }),
    el('p', {
      style: 'color:var(--text-secondary);',
      text: 'Server-side live runs for queued tasks are coming soon. You can inspect the prompt below or run it locally with the CLI harness.'
    }),
    el('p', {
      style: 'font-family:var(--font-mono);font-size:12px;color:var(--accent-b);',
      text: `node bin/ui-exam.mjs init-run ${task.id}`
    }),
    el('pre', { className: 'prompt-pre', text: task.promptMarkdown })
  ]);
  stage.appendChild(card);
}

function renderSplitView(stage, taskBundle) {
  const grid = el('div', { className: 'split-grid' });
  const pairs = [
    { slot: 'A', tagClass: 'slot-a', skillId: appState.skillA },
    { slot: 'B', tagClass: 'slot-b', skillId: appState.skillB }
  ];

  for (const item of pairs) {
    const skill = appState.data.skills.find((s) => s.id === item.skillId);
    const run = taskBundle.runs[item.skillId];
    const score = getTotalScore(appState.taskId, item.skillId);
    const auditStr = run?.audit ? `${run.audit.passedSignals}/${run.audit.totalSignals} checks · ${run.audit.kb} KB` : '';

    const canvas = el('div', { className: 'viewport-canvas' });
    const col = el('section', { className: 'pane-column' }, [
      el('div', { className: 'pane-header' }, [
        el('div', { className: 'pane-title-group' }, [
          el('span', { className: `slot-tag ${item.tagClass}`, text: `PANE ${item.slot}` }),
          el('span', { className: 'pane-skill-name', text: skill ? skill.name : item.skillId }),
          score !== null ? el('span', { className: 'badge-pill badge-pass', text: `${score}/100` }) : null
        ]),
        el('div', { className: 'pane-meta' }, [
          el('span', { text: auditStr }),
          skill?.website
            ? el('a', {
                className: 'icon-link',
                href: skill.website,
                target: '_blank',
                rel: 'noopener',
                text: 'Skill Site'
              })
            : null
        ])
      ]),
      canvas
    ]);
    grid.appendChild(col);

    if (run?.available && run.previewUrl) {
      attachScaledIframe(canvas, run.previewUrl, `${skill?.name || item.skillId} preview`);
    } else {
      canvas.appendChild(el('p', { text: 'Run not generated yet for this skill.' }));
    }
  }

  stage.appendChild(grid);
}

function renderCurtainView(stage, taskBundle) {
  const skillA = appState.data.skills.find((s) => s.id === appState.skillA);
  const skillB = appState.data.skills.find((s) => s.id === appState.skillB);
  const runA = taskBundle.runs[appState.skillA];
  const runB = taskBundle.runs[appState.skillB];

  const readout = el('span', {
    className: 'score-chip',
    text: `${appState.curtainPct}% split`
  });

  const layerB = el('div', { className: 'curtain-layer' });
  const divider = el('div', { className: 'curtain-divider-line' });

  function updateClip(pct) {
    appState.curtainPct = pct;
    readout.textContent = `${pct}% split`;
    layerB.style.clipPath = `inset(0 0 0 ${pct}%)`;
    divider.style.left = `${pct}%`;
  }

  const slider = el('input', {
    type: 'range',
    min: '0',
    max: '100',
    value: String(appState.curtainPct),
    'aria-label': 'Curtain split percentage',
    onInput: (e) => updateClip(Number(e.target.value))
  });

  const toolbar = el('div', { className: 'curtain-toolbar' }, [
    el('span', { className: 'slot-tag slot-a', text: `LEFT: ${skillA?.shortName || appState.skillA}` }),
    el('div', { className: 'curtain-slider-wrap' }, [slider, readout]),
    el('span', { className: 'slot-tag slot-b', text: `RIGHT: ${skillB?.shortName || appState.skillB}` })
  ]);

  const host = el('div', { className: 'curtain-viewport-host' });
  const pairBox = el('div', { className: 'curtain-frame-pair' });
  const layerA = el('div', { className: 'curtain-layer' });

  const iframeA = el('iframe', {
    className: 'preview-iframe',
    src: runA?.previewUrl || 'about:blank',
    title: 'Curtain Left Preview'
  });
  const iframeB = el('iframe', {
    className: 'preview-iframe',
    src: runB?.previewUrl || 'about:blank',
    title: 'Curtain Right Preview'
  });

  layerA.appendChild(iframeA);
  layerB.appendChild(iframeB);
  pairBox.appendChild(layerA);
  pairBox.appendChild(layerB);
  pairBox.appendChild(divider);
  host.appendChild(pairBox);

  const wrap = el('div', { className: 'curtain-stage' }, [toolbar, host]);
  stage.appendChild(wrap);

  function layoutCurtain() {
    const rect = host.getBoundingClientRect();
    const availW = Math.max(300, rect.width - 16);
    const availH = Math.max(280, rect.height - 12);
    const targetW = appState.viewport === 'fluid' ? availW : Number(appState.viewport) || 1440;
    const scale = appState.viewport === 'fluid' ? 1 : appState.fitScale ? Math.min(1, availW / targetW) : 1;
    const scaledW = Math.round(targetW * scale);
    const logicalH = Math.round(availH / scale);

    pairBox.style.width = `${scaledW}px`;
    pairBox.style.height = `${availH}px`;
    for (const frame of [iframeA, iframeB]) {
      frame.style.width = `${targetW}px`;
      frame.style.height = `${logicalH}px`;
      frame.style.transform = scale === 1 ? 'none' : `scale(${scale})`;
    }
  }

  updateClip(appState.curtainPct);
  const ro = new ResizeObserver(layoutCurtain);
  ro.observe(host);
  appState.observers.push(ro);
  requestAnimationFrame(layoutCurtain);
}

function renderMatrixView(stage, taskBundle) {
  const ranked = [...appState.data.skills].sort((a, b) => {
    const sa = getTotalScore(appState.taskId, a.id) ?? -1;
    const sb = getTotalScore(appState.taskId, b.id) ?? -1;
    return sb - sa;
  });
  const topId = ranked[0]?.id;

  const grid = el('div', { className: 'matrix-wrap' });
  for (const skill of appState.data.skills) {
    const run = taskBundle.runs[skill.id];
    const score = getTotalScore(appState.taskId, skill.id);
    const well = el('div', { className: 'matrix-preview-well' });

    const card = el('article', { className: `matrix-card${skill.id === topId && score ? ' top-ranked' : ''}` }, [
      el('div', { className: 'matrix-card-head' }, [
        el('div', { className: 'pane-title-group' }, [
          el('strong', { text: skill.name }),
          skill.id === topId && score ? el('span', { className: 'slot-tag slot-a', text: 'TOP SCORE' }) : null
        ]),
        el('div', { className: 'pane-meta' }, [
          run?.audit ? el('span', { text: `${run.audit.passedSignals}/${run.audit.totalSignals} hygiene` }) : null,
          score !== null ? el('span', { className: 'badge-pill badge-pass', text: `${score}/100` }) : null
        ])
      ]),
      well,
      el('div', { className: 'matrix-card-foot' }, [
        el('span', { text: skill.focus }),
        el('div', { className: 'mini-actions' }, [
          el('button', {
            type: 'button',
            className: 'mini-btn',
            text: 'Set Pane A',
            onClick: () => {
              appState.skillA = skill.id;
              appState.mode = 'split';
              syncControlsAndRender();
            }
          }),
          el('button', {
            type: 'button',
            className: 'mini-btn',
            text: 'Set Pane B',
            onClick: () => {
              appState.skillB = skill.id;
              appState.mode = 'split';
              syncControlsAndRender();
            }
          }),
          run?.previewUrl
            ? el('a', {
                className: 'mini-btn',
                href: run.previewUrl,
                target: '_blank',
                rel: 'noopener',
                text: 'Open'
              })
            : null
        ])
      ])
    ]);
    grid.appendChild(card);

    if (run?.available && run.previewUrl) {
      const box = el('div', {
        style: 'position:relative;width:100%;height:330px;overflow:hidden;background:#fff;'
      });
      const iframe = el('iframe', {
        className: 'preview-iframe',
        src: run.previewUrl,
        title: `${skill.name} miniature`,
        loading: 'lazy'
      });
      box.appendChild(iframe);
      well.appendChild(box);
      const ro = new ResizeObserver(() => {
        const w = Math.max(300, well.getBoundingClientRect().width);
        const targetW = appState.viewport === 'fluid' ? 1280 : Number(appState.viewport) || 1440;
        const scale = Math.min(1, w / targetW);
        box.style.width = `${Math.round(targetW * scale)}px`;
        iframe.style.width = `${targetW}px`;
        iframe.style.height = `${Math.round(330 / scale)}px`;
        iframe.style.transform = `scale(${scale})`;
      });
      ro.observe(well);
      appState.observers.push(ro);
    }
  }
  stage.appendChild(grid);
}

function buildRadarSvg(taskId) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 320 270');
  svg.setAttribute('width', '320');
  svg.setAttribute('height', '270');

  const cx = 160;
  const cy = 136;
  const maxR = 92;
  const dims = appState.data.rubric.dimensions;
  const count = dims.length;

  for (const ring of [0.25, 0.5, 0.75, 1]) {
    const poly = document.createElementNS(ns, 'polygon');
    const pts = dims.map((_, i) => {
      const angle = (Math.PI * 2 * i) / count - Math.PI / 2;
      return `${(cx + Math.cos(angle) * maxR * ring).toFixed(1)},${(cy + Math.sin(angle) * maxR * ring).toFixed(1)}`;
    });
    poly.setAttribute('points', pts.join(' '));
    poly.setAttribute('fill', 'none');
    poly.setAttribute('stroke', 'rgba(255,255,255,0.1)');
    poly.setAttribute('stroke-width', '1');
    svg.appendChild(poly);
  }

  const shortLabels = ['Identity', 'Spatial', 'Motion', 'States', 'A11y'];
  dims.forEach((_, i) => {
    const angle = (Math.PI * 2 * i) / count - Math.PI / 2;
    const x2 = cx + Math.cos(angle) * maxR;
    const y2 = cy + Math.sin(angle) * maxR;
    const line = document.createElementNS(ns, 'line');
    line.setAttribute('x1', String(cx));
    line.setAttribute('y1', String(cy));
    line.setAttribute('x2', x2.toFixed(1));
    line.setAttribute('y2', y2.toFixed(1));
    line.setAttribute('stroke', 'rgba(255,255,255,0.1)');
    svg.appendChild(line);

    const lx = cx + Math.cos(angle) * (maxR + 22);
    const ly = cy + Math.sin(angle) * (maxR + 18);
    const label = document.createElementNS(ns, 'text');
    label.setAttribute('x', lx.toFixed(1));
    label.setAttribute('y', ly.toFixed(1));
    label.setAttribute('text-anchor', 'middle');
    label.setAttribute('dominant-baseline', 'middle');
    label.setAttribute('fill', '#a2aab8');
    label.setAttribute('font-size', '11');
    label.setAttribute('font-family', 'JetBrains Mono, monospace');
    label.textContent = shortLabels[i] || `D${i + 1}`;
    svg.appendChild(label);
  });

  for (const skill of appState.data.skills) {
    const values = dims.map((d) => getDimensionTotal(taskId, skill.id, d) ?? 0);
    if (values.every((v) => v === 0)) continue;
    const pts = values.map((v, i) => {
      const ratio = Math.max(0, Math.min(1, v / 20));
      const angle = (Math.PI * 2 * i) / count - Math.PI / 2;
      return `${(cx + Math.cos(angle) * maxR * ratio).toFixed(1)},${(cy + Math.sin(angle) * maxR * ratio).toFixed(1)}`;
    });
    const poly = document.createElementNS(ns, 'polygon');
    const color = SKILL_COLORS[skill.id] || '#ffffff';
    poly.setAttribute('points', pts.join(' '));
    poly.setAttribute('fill', color);
    poly.setAttribute('fill-opacity', '0.11');
    poly.setAttribute('stroke', color);
    poly.setAttribute('stroke-width', '1.8');
    svg.appendChild(poly);
  }

  return svg;
}

function renderRubricView(stage, taskBundle) {
  const container = el('div', { className: 'page-container' });
  const skills = appState.data.skills;

  const ranked = [...skills]
    .map((s) => ({
      skill: s,
      total: getTotalScore(appState.taskId, s.id) ?? 0,
      verdict: taskBundle.runs[s.id]?.evaluation?.verdict || s.focus
    }))
    .sort((a, b) => b.total - a.total);

  const verdictRows = ranked.map((item, idx) =>
    el('div', { className: 'verdict-row' }, [
      el('div', {}, [
        el('strong', {
          text: `#${idx + 1} ${item.skill.name} `
        }),
        el('div', {
          style: 'font-size:12px;color:var(--text-secondary);margin-top:2px;',
          text: item.verdict
        })
      ]),
      el('span', {
        className: 'score-chip',
        style: `color:${SKILL_COLORS[item.skill.id] || '#fff'}`,
        text: `${item.total} / 100`
      })
    ])
  );

  const legend = el(
    'div',
    { style: 'display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:6px;font-size:11px;' },
    skills.map((s) =>
      el('span', { style: `color:${SKILL_COLORS[s.id] || '#fff'};font-family:var(--font-mono);`, text: `● ${s.shortName}` })
    )
  );

  const banner = el('section', { className: 'summary-banner' }, [
    el('div', {}, [
      el('div', { className: 'eyebrow', text: 'Single-Record Comparative Scorecard' }),
      el('h2', { className: 'section-heading', text: 'Which UI Skill Best Fits Which Job?' }),
      el('p', {
        style: 'color:var(--text-secondary);margin:0;',
        text:
          taskBundle.summary ||
          'All five runs used the exact same model and exam prompt, differing only by the vendored skill folder mounted in the isolated workspace.'
      }),
      el('div', { className: 'verdict-list' }, verdictRows)
    ]),
    el('div', { className: 'radar-box' }, [buildRadarSvg(appState.taskId), legend])
  ]);
  container.appendChild(banner);

  // Unified 1-record rubric table
  const table = el('table', { className: 'rubric-table' });
  const theadRow = el('tr', {}, [
    el('th', { text: 'Criterion (0-5 pts each)' }),
    ...skills.map((s) => el('th', { className: 'num', text: s.shortName }))
  ]);
  table.appendChild(el('thead', {}, [theadRow]));

  const tbody = el('tbody');
  for (const dim of appState.data.rubric.dimensions) {
    tbody.appendChild(
      el('tr', { className: 'dim-group-row' }, [
        el('td', { text: `${dim.title} (${dim.maxPoints} pts)` }),
        ...skills.map((s) => {
          const dt = getDimensionTotal(appState.taskId, s.id, dim);
          return el('td', { className: 'num', text: dt !== null ? `${dt}/${dim.maxPoints}` : '-' });
        })
      ])
    );

    for (const crit of dim.criteria) {
      tbody.appendChild(
        el('tr', {}, [
          el('td', { text: crit.label }),
          ...skills.map((s) => {
            const val = getCriterionScore(appState.taskId, s.id, crit.id);
            const input = el('input', {
              type: 'number',
              min: '0',
              max: String(crit.points),
              step: '1',
              className: 'score-input',
              value: val !== null ? String(val) : '0',
              'aria-label': `${s.name} score for ${crit.id}`,
              onChange: (e) => {
                const clamped = Math.max(0, Math.min(crit.points, Number(e.target.value) || 0));
                setCriterionOverride(appState.taskId, s.id, crit.id, clamped);
                renderStage();
                updateScoreChips();
              }
            });
            return el('td', { className: 'num' }, [input]);
          })
        ])
      );
    }
  }

  tbody.appendChild(
    el('tr', { className: 'dim-group-row' }, [
      el('td', { text: 'TOTAL SCORE (100 pts)' }),
      ...skills.map((s) => {
        const tot = getTotalScore(appState.taskId, s.id);
        return el('td', { className: 'num', text: tot !== null ? `${tot}/100` : '-' });
      })
    ])
  );
  table.appendChild(tbody);

  const resetBar = el('div', { style: 'display:flex;justify-content:flex-end;gap:10px;' }, [
    el('button', {
      type: 'button',
      className: 'ghost-btn',
      text: 'Reset Custom Score Edits',
      onClick: () => {
        delete appState.customScores[appState.taskId];
        saveCustomScores();
        renderStage();
        updateScoreChips();
      }
    }),
    el('button', {
      type: 'button',
      className: 'ghost-btn',
      text: 'Export Scorecard JSON',
      onClick: () => {
        const report = {};
        for (const s of skills) {
          report[s.id] = { total: getTotalScore(appState.taskId, s.id) };
        }
        const blob = new Blob([JSON.stringify({ taskId: appState.taskId, report }, null, 2)], {
          type: 'application/json'
        });
        const url = URL.createObjectURL(blob);
        const a = el('a', { href: url, download: `${appState.taskId}-scorecard.json` });
        a.click();
        URL.revokeObjectURL(url);
      }
    })
  ]);

  container.appendChild(el('div', { className: 'rubric-table-wrap' }, [table]));
  container.appendChild(resetBar);

  // Automated code & hygiene audit table
  const auditTable = el('table', { className: 'rubric-table' });
  auditTable.appendChild(
    el('thead', {}, [
      el('tr', {}, [
        el('th', { text: 'Automated Static & Hygiene Telemetry' }),
        ...skills.map((s) => el('th', { className: 'num', text: s.shortName }))
      ])
    ])
  );
  const auditRows = [
    ['Bundle Size (KB)', (a) => `${a.kb} KB`],
    ['Source Lines', (a) => String(a.lines)],
    ['CSS Custom Properties', (a) => String(a.cssVars)],
    ['OKLCH Color Tokens', (a) => (a.usesOklch ? 'Yes' : 'No')],
    ['Custom Cubic-Bezier Curves', (a) => (a.usesCustomBezier ? 'Yes' : 'No')],
    ['ARIA Attributes', (a) => String(a.ariaCount)],
    ['Inline SVG Visuals', (a) => String(a.inlineSvgs)],
    ['Hygiene Signals Passed', (a) => `${a.passedSignals}/${a.totalSignals}`]
  ];
  auditTable.appendChild(
    el(
      'tbody',
      {},
      auditRows.map(([label, fn]) =>
        el('tr', {}, [
          el('td', { text: label }),
          ...skills.map((s) => {
            const audit = taskBundle.runs[s.id]?.audit;
            return el('td', { className: 'num', text: audit ? fn(audit) : '-' });
          })
        ])
      )
    )
  );
  container.appendChild(el('div', { className: 'rubric-table-wrap' }, [auditTable]));

  // Builder Notes per run
  const notesGrid = el(
    'section',
    { className: 'notes-grid' },
    skills.map((s) =>
      el('article', { className: 'note-card' }, [
        el('h3', { text: `${s.name} Build Notes` }),
        el('pre', {
          className: 'note-pre',
          text: taskBundle.runs[s.id]?.notes || 'No build notes recorded.'
        })
      ])
    )
  );
  container.appendChild(notesGrid);
  stage.appendChild(container);
}

function renderBriefView(stage) {
  const container = el('div', { className: 'page-container' });
  const activeTask = appState.data.tasks.find((t) => t.id === appState.taskId) || appState.data.tasks[0];

  const copyBtn = el('button', {
    type: 'button',
    className: 'ghost-btn',
    text: 'Copy Active Exam Prompt',
    onClick: async () => {
      await navigator.clipboard.writeText(activeTask.promptMarkdown || '');
      copyBtn.textContent = 'Copied Prompt';
      setTimeout(() => {
        copyBtn.textContent = 'Copy Active Exam Prompt';
      }, 1500);
    }
  });

  container.appendChild(
    el('section', { className: 'note-card' }, [
      el('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:12px;' }, [
        el('div', {}, [
          el('div', { className: 'eyebrow', text: activeTask.badge }),
          el('h2', { className: 'section-heading', text: activeTask.title })
        ]),
        copyBtn
      ]),
      el('p', { style: 'margin:0;color:var(--text-secondary);', text: activeTask.whyItDiscriminates }),
      el('pre', { className: 'prompt-pre', text: activeTask.promptMarkdown })
    ])
  );

  const skillsGrid = el(
    'section',
    { className: 'notes-grid' },
    appState.data.skills.map((s) =>
      el('article', { className: 'note-card' }, [
        el('div', { className: 'eyebrow', text: s.author || 'Control Condition' }),
        el('h3', { text: s.name }),
        el('p', { style: 'margin:0;color:var(--text-secondary);', text: s.focus }),
        el('code', {
          style: 'font-family:var(--font-mono);font-size:11px;color:var(--accent-gold);',
          text: s.installCmd
        }),
        el('div', { style: 'display:flex;gap:10px;margin-top:auto;' }, [
          s.website ? el('a', { className: 'mini-btn', href: s.website, target: '_blank', rel: 'noopener', text: 'Website' }) : null,
          s.repo ? el('a', { className: 'mini-btn', href: s.repo, target: '_blank', rel: 'noopener', text: 'GitHub Repo' }) : null
        ])
      ])
    )
  );
  container.appendChild(skillsGrid);
  stage.appendChild(container);
}

function updateScoreChips() {
  const taskBundle = appState.data?.runsByTask?.[appState.taskId];
  if (!taskBundle) return;

  const chipA = document.getElementById('skillAScoreChip');
  const chipB = document.getElementById('skillBScoreChip');
  const linkA = document.getElementById('skillAOpenLink');
  const linkB = document.getElementById('skillBOpenLink');
  const winnerBar = document.getElementById('winnerSummaryBar');

  const scoreA = getTotalScore(appState.taskId, appState.skillA);
  const scoreB = getTotalScore(appState.taskId, appState.skillB);
  chipA.textContent = scoreA !== null ? `${scoreA}/100` : 'unscored';
  chipB.textContent = scoreB !== null ? `${scoreB}/100` : 'unscored';

  const urlA = taskBundle.runs[appState.skillA]?.previewUrl || '#';
  const urlB = taskBundle.runs[appState.skillB]?.previewUrl || '#';
  linkA.href = urlA;
  linkB.href = urlB;

  const ranked = [...appState.data.skills]
    .map((s) => ({ name: s.shortName, score: getTotalScore(appState.taskId, s.id) }))
    .filter((x) => x.score !== null)
    .sort((a, b) => b.score - a.score);

  if (ranked.length > 0) {
    winnerBar.textContent = `Leaderboard: ${ranked.map((r) => `${r.name} ${r.score}`).join(' · ')}`;
  } else {
    winnerBar.textContent = '';
  }
}

function renderStage() {
  clearObservers();
  const stage = document.getElementById('stageRoot');
  stage.replaceChildren();

  const compareStrip = document.getElementById('compareStrip');
  const showStrip = appState.mode === 'split' || appState.mode === 'curtain';
  compareStrip.classList.toggle('hidden', !showStrip);

  const task = appState.data.tasks.find((t) => t.id === appState.taskId) || appState.data.tasks[0];
  const taskBundle = appState.data.runsByTask[task.id];

  if (appState.mode === 'brief') {
    renderBriefView(stage);
    return;
  }

  if (!taskBundle || !taskBundle.hasRuns) {
    renderEmptyTaskRuns(stage, task);
    return;
  }

  if (appState.mode === 'split') renderSplitView(stage, taskBundle);
  else if (appState.mode === 'curtain') renderCurtainView(stage, taskBundle);
  else if (appState.mode === 'matrix') renderMatrixView(stage, taskBundle);
  else if (appState.mode === 'rubric') renderRubricView(stage, taskBundle);
}

function syncControlsAndRender() {
  document.getElementById('taskSelect').value = appState.taskId;
  document.getElementById('skillASelect').value = appState.skillA;
  document.getElementById('skillBSelect').value = appState.skillB;

  for (const btn of document.querySelectorAll('#modeSegmented .seg-btn')) {
    const active = btn.dataset.mode === appState.mode;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  }

  for (const btn of document.querySelectorAll('#viewportSegmented .seg-btn')) {
    btn.classList.toggle('active', btn.dataset.vp === appState.viewport);
  }

  const scaleBtn = document.getElementById('scaleToggleBtn');
  scaleBtn.classList.toggle('active', appState.fitScale);
  scaleBtn.setAttribute('aria-pressed', String(appState.fitScale));
  scaleBtn.textContent = `Fit Scale: ${appState.fitScale ? 'ON' : '1:1'}`;

  updateScoreChips();
  renderStage();
}

async function loadStudioState() {
  const inViewerDir = window.location.pathname.includes('/viewer/');
  const candidates = inViewerDir ? ['../data/state.json', '/api/state'] : ['/api/state', './data/state.json'];
  let data = null;
  for (const url of candidates) {
    try {
      const res = await fetch(url);
      if (res.ok) {
        data = await res.json();
        break;
      }
    } catch {
      // Try next fallback source
    }
  }
  if (!data) {
    throw new Error('Could not load studio state from /api/state or data/state.json');
  }
  const prefix = inViewerDir ? '../' : './';
  for (const bundle of Object.values(data.runsByTask || {})) {
    for (const run of Object.values(bundle.runs || {})) {
      if (run.previewUrl && !run.previewUrl.startsWith('http') && !run.previewUrl.startsWith('/')) {
        run.previewUrl = prefix + run.previewUrl;
      } else if (run.previewUrl && run.previewUrl.startsWith('/') && inViewerDir && window.location.protocol !== 'http:') {
        run.previewUrl = '..' + run.previewUrl;
      }
    }
  }
  return data;
}

const THEME_STORAGE_KEY = 'check_ui_exam_theme_v1';

function applyViewerTheme(theme) {
  const isDark = theme === 'dark';
  document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  const btn = document.getElementById('viewerThemeBtn');
  if (btn) {
    btn.textContent = isDark ? 'Light' : 'Dark';
    btn.setAttribute('aria-pressed', String(isDark));
  }
}

function initViewerTheme() {
  let saved = 'light';
  try {
    saved = window.localStorage.getItem(THEME_STORAGE_KEY) || 'light';
  } catch {
    saved = 'light';
  }
  applyViewerTheme(saved);
  const btn = document.getElementById('viewerThemeBtn');
  if (btn) {
    btn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyViewerTheme(next);
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage errors
      }
    });
  }
}

async function boot() {
  initViewerTheme();
  const data = await loadStudioState();
  appState.data = data;
  appState.taskId = data.defaultTaskId || data.tasks[0]?.id || '';

  const taskSelect = document.getElementById('taskSelect');
  for (const t of data.tasks) {
    const readyCount = Object.values(data.runsByTask[t.id]?.runs || {}).filter((r) => r.available).length;
    const statusLabel = readyCount > 0 ? `${readyCount}/${data.skills.length} runs` : 'Coming Soon';
    taskSelect.appendChild(
      el('option', {
        value: t.id,
        text: `${t.title} (${statusLabel})`
      })
    );
  }
  taskSelect.addEventListener('change', (e) => {
    appState.taskId = e.target.value;
    syncControlsAndRender();
  });

  const skillASelect = document.getElementById('skillASelect');
  const skillBSelect = document.getElementById('skillBSelect');
  for (const s of data.skills) {
    skillASelect.appendChild(el('option', { value: s.id, text: s.name }));
    skillBSelect.appendChild(el('option', { value: s.id, text: s.name }));
  }
  skillASelect.addEventListener('change', (e) => {
    appState.skillA = e.target.value;
    updateScoreChips();
    renderStage();
  });
  skillBSelect.addEventListener('change', (e) => {
    appState.skillB = e.target.value;
    updateScoreChips();
    renderStage();
  });

  document.getElementById('swapBtn').addEventListener('click', () => {
    const tmp = appState.skillA;
    appState.skillA = appState.skillB;
    appState.skillB = tmp;
    syncControlsAndRender();
  });

  for (const btn of document.querySelectorAll('#modeSegmented .seg-btn')) {
    btn.addEventListener('click', () => {
      appState.mode = btn.dataset.mode;
      syncControlsAndRender();
    });
  }

  for (const btn of document.querySelectorAll('#viewportSegmented .seg-btn')) {
    btn.addEventListener('click', () => {
      appState.viewport = btn.dataset.vp;
      syncControlsAndRender();
    });
  }

  document.getElementById('scaleToggleBtn').addEventListener('click', () => {
    appState.fitScale = !appState.fitScale;
    syncControlsAndRender();
  });

  syncControlsAndRender();
}

boot();
