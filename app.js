/* ==========================================================================
   UQ vs Monash · 南半球双校终极抉择实验室 — Interactive Engine (app.js)
   ========================================================================== */
(function () {
  'use strict';

  const DATA = window.UQ_MONASH_DATA;
  const STORAGE_KEY = 'uq_monash_atelier_v1';

  const WEIGHT_TEXT = {
    1: 'W1 · 次要',
    2: 'W2 · 一般',
    3: 'W3 · 重要',
    4: 'W4 · 很看重',
    5: 'W5 · 一票否决级'
  };

  // =========================================================================
  // 1. Central State
  // =========================================================================
  function createInitialState() {
    return {
      uniA: DATA.defaults.uniA,
      uniB: DATA.defaults.uniB,
      soundOn: true,
      activeStage: 'dossier',
      activePersona: 'balanced',

      // Stage 00: Intel picks & budget settings
      intelPicks: {}, // { cardId: 'A' | 'B' }
      budget: { years: 2, faculty: 'biz', life: 'standard', fx: 4.75 },

      // Stage 01: Criteria
      criteria: JSON.parse(JSON.stringify(DATA.defaultCriteria)),

      // Stage 02: 24h Brisbane vs Melbourne
      dayStep: 0,
      dayAnswers: [null, null, null, null, null],

      // Stage 03: Subconscious Lie Detector
      shockTarget: null,   // 'A' | 'B' (which offer got fake-revoked)
      shockWinner: null,   // 'A' | 'B'
      coinWinner: null,    // 'A' | 'B'
      rapidAnswers: [null, null, null],

      // Stage 04: Devil's Advocate Roast (checked = unbearable pain point)
      roastCheckedA: [],
      roastCheckedB: [],

      // Stage 05: Mystic
      mysticMode: 'tarot',
      tarotPickedIdx: [],
      ichingIndex: null,

      // Stage 06: Random
      randomMode: 'wheel',
      wheelSegs: 8,
      spinHistory: [],
      chantWinner: null,
      chantFormula: '南十字星亮晶晶布村墨村谁最行天灵灵地灵灵就决定是你了',

      // Stage 07: Parallel Universe
      parallelStep: 0,
      parallelAnswers: [null, null, null, null, null],

      // Locked 7 Scored Rounds
      locked: {
        rational: null,
        daylife: null,
        intuition: null,
        roast: null,
        mystic: null,
        random: null,
        abstract: null
      },
      details: {
        rational: '',
        daylife: '',
        intuition: '',
        roast: '',
        mystic: '',
        random: '',
        abstract: ''
      }
    };
  }

  let state = createInitialState();

  // Transient UI state (not persisted)
  let tarotDeck = [];
  let coinSpinDeg = 0;
  let coinLandedSide = null;
  let coinBusy = false;
  let wheelAngle = 0;
  let wheelBusy = false;
  let chantBusy = false;
  let resetConfirmArm = false;
  let resetArmTimer = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved && typeof saved === 'object') {
        state = Object.assign(createInitialState(), saved);
        state.budget = Object.assign({ years: 2, faculty: 'biz', life: 'standard', fx: 4.75 }, saved.budget || {});
        state.locked = Object.assign(createInitialState().locked, saved.locked || {});
        state.details = Object.assign(createInitialState().details, saved.details || {});
        if (!Array.isArray(state.criteria) || state.criteria.length < 2) {
          state.criteria = JSON.parse(JSON.stringify(DATA.defaultCriteria));
        }
      }
    } catch (_) {
      /* ignore storage errors */
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      /* ignore storage errors */
    }
  }

  // =========================================================================
  // 2. Procedural Micro-Sound Engine (Web Audio API, zero external assets)
  // =========================================================================
  let audioCtx = null;
  function playSound(kind) {
    if (!state.soundOn) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (kind === 'tick') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(660, now);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.035);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
        osc.start(now);
        osc.stop(now + 0.045);
      } else if (kind === 'flip') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(380, now);
        osc.frequency.exponentialRampToValueAtTime(760, now + 0.09);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.11);
      } else if (kind === 'alarm') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(310, now);
        osc.frequency.setValueAtTime(240, now + 0.09);
        gain.gain.setValueAtTime(0.055, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.start(now);
        osc.stop(now + 0.23);
      } else if (kind === 'lock') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.07);
        osc.frequency.setValueAtTime(783.99, now + 0.14);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.start(now);
        osc.stop(now + 0.29);
      } else if (kind === 'fanfare') {
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
          const o = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          o.type = 'triangle';
          o.frequency.setValueAtTime(freq, now + idx * 0.075);
          g.gain.setValueAtTime(0.07, now + idx * 0.075);
          g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.075 + 0.28);
          o.connect(g);
          g.connect(audioCtx.destination);
          o.start(now + idx * 0.075);
          o.stop(now + idx * 0.075 + 0.3);
        });
      }
    } catch (_) {
      /* ignore audio errors */
    }
  }

  // =========================================================================
  // 3. Toast & Helpers
  // =========================================================================
  let toastTimer = null;
  function showToast(text) {
    const wrap = document.getElementById('toast-wrap');
    const msg = document.getElementById('toast-msg');
    msg.textContent = text;
    wrap.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => wrap.classList.remove('show'), 2500);
  }

  function uniName(side) {
    return side === 'A' ? state.uniA : state.uniB;
  }

  function shortUni(side) {
    const full = uniName(side);
    return full.length > 13 ? full.slice(0, 12) + '…' : full;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function syncSchoolLabels() {
    document.querySelectorAll('.uni-a-txt').forEach(el => { el.textContent = state.uniA; });
    document.querySelectorAll('.uni-b-txt').forEach(el => { el.textContent = state.uniB; });
    document.getElementById('inp-uni-a').value = state.uniA;
    document.getElementById('inp-uni-b').value = state.uniB;
  }

  function lockRound(stageKey, winnerSide, detailStr) {
    state.locked[stageKey] = winnerSide;
    state.details[stageKey] = detailStr;
    saveState();
    playSound('lock');
    renderHudAndTabs();
    updateStageStatusChips();
    const stObj = DATA.stages.find(s => s.key === stageKey);
    showToast(`已锁定【${stObj ? stObj.name : stageKey}】胜出：${uniName(winnerSide)}`);
  }

  function updateStageStatusChips() {
    DATA.stages.filter(s => s.scored).forEach((s, idx) => {
      const chip = document.getElementById(`status-${s.key}`);
      if (!chip) return;
      const w = state.locked[s.key];
      const rNo = String(idx + 1).padStart(2, '0');
      if (w === 'A') {
        chip.className = 'status-chip locked-a';
        chip.textContent = `第 ${rNo} 局已锁：${shortUni('A')}`;
      } else if (w === 'B') {
        chip.className = 'status-chip locked-b';
        chip.textContent = `第 ${rNo} 局已锁：${shortUni('B')}`;
      } else {
        chip.className = 'status-chip';
        chip.textContent = `第 ${rNo} 局：待锁定`;
      }
    });
  }

  // =========================================================================
  // 4. Hero Personas, Sticky HUD & 8-Stage Navigation
  // =========================================================================
  function renderPersonaChips() {
    const box = document.getElementById('persona-chips');
    box.innerHTML = DATA.personas.map(p => `
      <button type="button" data-persona="${p.id}" class="preset-chip ${state.activePersona === p.id ? 'active' : ''}" title="${escapeHtml(p.desc)}">
        ${escapeHtml(p.label)}
      </button>
    `).join('');

    box.querySelectorAll('[data-persona]').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = DATA.personas.find(x => x.id === btn.dataset.persona);
        if (!p) return;
        state.activePersona = p.id;
        p.weights.forEach((w, idx) => {
          if (state.criteria[idx]) state.criteria[idx].weight = w;
        });
        saveState();
        playSound('tick');
        renderPersonaChips();
        renderCriteriaList();
        showToast(`已切换人设「${p.label}」并同步权重`);
      });
    });
  }

  function renderHudAndTabs() {
    const scoredStages = DATA.stages.filter(s => s.scored);
    let countA = 0, countB = 0, done = 0;

    scoredStages.forEach(s => {
      if (state.locked[s.key] === 'A') { countA++; done++; }
      else if (state.locked[s.key] === 'B') { countB++; done++; }
    });

    document.getElementById('hud-score-a').textContent = countA;
    document.getElementById('hud-score-b').textContent = countB;
    document.getElementById('hud-progress-txt').textContent =
      done === 7
        ? `七局全部锁定 · 总比分 ${countA} : ${countB}`
        : `七局四胜制 · 已锁定 ${done} / 7 局`;

    // Tug of war bar widths
    const pctA = (countA / 7) * 100;
    const pctB = (countB / 7) * 100;
    const pctN = Math.max(0, 100 - pctA - pctB);
    document.getElementById('tug-bar-a').style.width = `${pctA}%`;
    document.getElementById('tug-bar-n').style.width = `${pctN}%`;
    document.getElementById('tug-bar-b').style.width = `${pctB}%`;

    // HUD pills
    const pillsEl = document.getElementById('hud-pills');
    pillsEl.innerHTML = scoredStages.map(s => {
      const w = state.locked[s.key];
      const cls = w === 'A' ? 'won-a' : (w === 'B' ? 'won-b' : '');
      const tag = w ? shortUni(w) : '待定';
      return `
        <button type="button" class="hud-pill ${cls}" data-goto-pill="${s.key}">
          <span>${s.no} ${s.short}</span>
          <span style="opacity:0.65;">·</span>
          <span>${escapeHtml(tag)}</span>
        </button>
      `;
    }).join('');

    pillsEl.querySelectorAll('[data-goto-pill]').forEach(btn => {
      btn.addEventListener('click', () => switchStage(btn.dataset.gotoPill));
    });

    // Verdict CTA button
    const verdictBtn = document.getElementById('btn-open-verdict');
    verdictBtn.disabled = done === 0;
    verdictBtn.classList.toggle('pulse-ready', done >= 4);

    // 8-Stage Tabs
    const tabsEl = document.getElementById('stage-tabs');
    tabsEl.innerHTML = DATA.stages.map(s => {
      const isAct = state.activeStage === s.key;
      const w = s.scored ? state.locked[s.key] : null;
      const dotHtml = w === 'A'
        ? '<span class="st-dot a" title="UQ 胜出"></span>'
        : (w === 'B' ? '<span class="st-dot b" title="Monash 胜出"></span>' : '');
      return `
        <button type="button" role="tab" aria-selected="${isAct}" data-stage-tab="${s.key}" class="stage-tab ${isAct ? 'active' : ''}">
          <span class="st-no"><span>STAGE ${s.no}</span>${dotHtml}</span>
          <span class="st-name">${escapeHtml(s.name)}</span>
        </button>
      `;
    }).join('');

    tabsEl.querySelectorAll('[data-stage-tab]').forEach(btn => {
      btn.addEventListener('click', () => switchStage(btn.dataset.stageTab));
    });
  }

  function switchStage(stageKey) {
    state.activeStage = stageKey;
    saveState();
    playSound('tick');

    document.querySelectorAll('.panel').forEach(p => {
      p.classList.toggle('active', p.id === `panel-${stageKey}`);
    });
    renderHudAndTabs();

    if (stageKey === 'rational') updateRationalRadarAndScores();
    if (stageKey === 'random') drawWheelCanvas();
  }

  // =========================================================================
  // 5. STAGE 00: Hardcore Dossier & Live Total Study Budget Simulator
  // =========================================================================
  function renderDossier() {
    const grid = document.getElementById('intel-grid');
    let pickA = 0, pickB = 0;
    Object.values(state.intelPicks).forEach(v => {
      if (v === 'A') pickA++;
      if (v === 'B') pickB++;
    });

    const chip = document.getElementById('intel-tally-chip');
    chip.textContent = `情报心动比：UQ ${pickA} : ${pickB} Monash`;
    chip.className = pickA > pickB
      ? 'status-chip locked-a'
      : (pickB > pickA ? 'status-chip locked-b' : 'status-chip');

    grid.innerHTML = DATA.intelCards.map(card => {
      const picked = state.intelPicks[card.id];
      return `
        <article class="intel-card">
          <div class="ic-top">
            <h3 class="ic-title">${escapeHtml(card.title)}</h3>
            <span class="ic-cat">${escapeHtml(card.cat)}</span>
          </div>
          <div class="ic-compare">
            <button type="button" class="ic-side side-a ${picked === 'A' ? 'picked' : ''}" data-intel-id="${card.id}" data-side="A">
              <div class="s-head">
                <span>${escapeHtml(card.a.head)}</span>
                <span>${picked === 'A' ? '✓ 更心动' : '点此站队'}</span>
              </div>
              <div class="s-val">${escapeHtml(card.a.val)}</div>
              <p class="s-desc">${escapeHtml(card.a.desc)}</p>
            </button>

            <button type="button" class="ic-side side-b ${picked === 'B' ? 'picked' : ''}" data-intel-id="${card.id}" data-side="B">
              <div class="s-head">
                <span>${escapeHtml(card.b.head)}</span>
                <span>${picked === 'B' ? '✓ 更心动' : '点此站队'}</span>
              </div>
              <div class="s-val">${escapeHtml(card.b.val)}</div>
              <p class="s-desc">${escapeHtml(card.b.desc)}</p>
            </button>
          </div>
        </article>
      `;
    }).join('');

    grid.querySelectorAll('[data-intel-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.intelId;
        const side = btn.dataset.side;
        state.intelPicks[id] = state.intelPicks[id] === side ? null : side;
        saveState();
        playSound('tick');
        renderDossier();
      });
    });
  }

  function renderBudgetCalculator() {
    const { years, faculty, life, fx } = state.budget;
    document.getElementById('sel-years').value = String(years);
    document.getElementById('sel-faculty').value = faculty;
    document.getElementById('sel-life').value = life;
    document.getElementById('rng-fx').value = String(fx);
    document.getElementById('lbl-fx').textContent = Number(fx).toFixed(2);
    document.getElementById('fx-display').textContent = `当前测算汇率：1 AUD ≈ ${Number(fx).toFixed(2)} CNY`;

    const fac = DATA.budgetModel.faculties[faculty] || DATA.budgetModel.faculties.biz;
    const lf = DATA.budgetModel.lifestyles[life] || DATA.budgetModel.lifestyles.standard;

    // Annual AUD calculation (50 weeks rent + 12 months food/misc + annual transit + tuition)
    const livingYrA = lf.rentWkA * 50 + lf.foodMoA * 12 + DATA.budgetModel.transitYrA;
    const livingYrB = lf.rentWkB * 50 + lf.foodMoB * 12 + DATA.budgetModel.transitYrB;

    const totalAudA = Math.round((fac.tuitionA + livingYrA) * years);
    const totalAudB = Math.round((fac.tuitionB + livingYrB) * years);

    const rmbWanA = ((totalAudA * fx) / 10000).toFixed(1);
    const rmbWanB = ((totalAudB * fx) / 10000).toFixed(1);

    const diffAud = totalAudB - totalAudA;
    const diffRmbWan = ((Math.abs(diffAud) * fx) / 10000).toFixed(1);
    const transitSavedRmb = Math.round((DATA.budgetModel.transitYrB - DATA.budgetModel.transitYrA) * years * fx);

    document.getElementById('budget-out').innerHTML = `
      <div class="bo-card uq">
        <span>${escapeHtml(state.uniA)} · ${years}年预计总投入</span>
        <b class="num" style="color:var(--uq);">≈ ¥${rmbWanA} 万</b>
        <small class="num">约 A$${totalAudA.toLocaleString()}（学费 A$${fac.tuitionA.toLocaleString()}/年 + 生活交通 A$${livingYrA.toLocaleString()}/年）</small>
      </div>
      <div class="bo-card mon">
        <span>${escapeHtml(state.uniB)} · ${years}年预计总投入</span>
        <b class="num" style="color:var(--mon);">≈ ¥${rmbWanB} 万</b>
        <small class="num">约 A$${totalAudB.toLocaleString()}（学费 A$${fac.tuitionB.toLocaleString()}/年 + 生活交通 A$${livingYrB.toLocaleString()}/年）</small>
      </div>
      <div class="bo-card diff">
        <span>全程账单差额 & 50¢ 交通红利</span>
        <b class="num" style="color:#8A5D10;">布村累计省约 ¥${diffRmbWan} 万</b>
        <small>仅昆州永久 <strong>50c 公交轮渡</strong>一项，${years} 年即可比墨尔本省下约 <strong>¥${transitSavedRmb.toLocaleString()} 元</strong>通勤费，足够往返大堡礁度假两次！</small>
      </div>
    `;
  }

  // =========================================================================
  // 6. STAGE 01: Weighted Matrix + Dual-Polygon SVG Radar Chart
  // =========================================================================
  function renderCriteriaList() {
    const list = document.getElementById('crit-list');
    list.innerHTML = state.criteria.map((c, idx) => `
      <div class="crit-item">
        <div class="crit-head">
          <div class="crit-title">
            <span class="crit-idx">${idx + 1}</span>
            <span>${escapeHtml(c.name)}</span>
          </div>
          <div style="display:flex;align-items:center;gap:6px;">
            <label class="weight-pill">
              <input type="range" class="rng-w" min="1" max="5" value="${c.weight}" data-cidx="${idx}" data-field="weight" style="width:58px;" aria-label="${escapeHtml(c.name)} 权重" />
              <span id="w-txt-${idx}">${WEIGHT_TEXT[c.weight]}</span>
            </label>
            ${state.criteria.length > 3 ? `<button type="button" data-del-crit="${idx}" style="font-size:12px;font-weight:800;color:var(--ink-3);padding:2px 6px;" title="移除此维度">✕</button>` : ''}
          </div>
        </div>

        <div class="crit-sliders">
          <div class="sl-row">
            <span class="sl-name a uni-a-txt">${escapeHtml(state.uniA)}</span>
            <input type="range" min="1" max="10" value="${c.scoreA}" data-cidx="${idx}" data-field="scoreA" aria-label="${escapeHtml(c.name)} UQ 评分" />
            <span id="sa-txt-${idx}" class="sl-val" style="color:var(--uq);">${c.scoreA}</span>
          </div>
          <div class="sl-row">
            <span class="sl-name b uni-b-txt">${escapeHtml(state.uniB)}</span>
            <input type="range" class="rng-b" min="1" max="10" value="${c.scoreB}" data-cidx="${idx}" data-field="scoreB" aria-label="${escapeHtml(c.name)} Monash 评分" />
            <span id="sb-txt-${idx}" class="sl-val" style="color:var(--mon);">${c.scoreB}</span>
          </div>
        </div>
      </div>
    `).join('');

    list.querySelectorAll('input[type="range"]').forEach(inp => {
      inp.addEventListener('input', e => {
        const i = Number(e.target.dataset.cidx);
        const f = e.target.dataset.field;
        const val = Number(e.target.value);
        state.criteria[i][f] = val;
        if (f === 'weight') document.getElementById(`w-txt-${i}`).textContent = WEIGHT_TEXT[val];
        if (f === 'scoreA') document.getElementById(`sa-txt-${i}`).textContent = val;
        if (f === 'scoreB') document.getElementById(`sb-txt-${i}`).textContent = val;
        saveState();
        updateRationalRadarAndScores();
      });
    });

    list.querySelectorAll('[data-del-crit]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.delCrit);
        state.criteria.splice(idx, 1);
        saveState();
        playSound('tick');
        renderCriteriaList();
      });
    });

    updateRationalRadarAndScores();
  }

  function computeRationalTotals() {
    let wSum = 0, totA = 0, totB = 0;
    const diffs = [];
    state.criteria.forEach(c => {
      wSum += c.weight;
      totA += c.weight * c.scoreA;
      totB += c.weight * c.scoreB;
      diffs.push({ name: c.name, diff: c.weight * (c.scoreA - c.scoreB) });
    });
    const pctA = wSum ? (totA / (wSum * 10)) * 100 : 0;
    const pctB = wSum ? (totB / (wSum * 10)) * 100 : 0;
    return { pctA, pctB, diffs };
  }

  function updateRationalRadarAndScores() {
    const { pctA, pctB, diffs } = computeRationalTotals();
    document.getElementById('rat-score-a').textContent = pctA.toFixed(1);
    document.getElementById('rat-score-b').textContent = pctB.toFixed(1);

    const pill = document.getElementById('rational-lead-pill');
    const gap = pctA - pctB;
    if (Math.abs(gap) < 0.08) {
      pill.className = 'mini-pill';
      pill.textContent = '毫厘之间 · 完全打平';
    } else if (gap > 0) {
      pill.className = 'mini-pill uq';
      pill.textContent = `${shortUni('A')} 领先 +${gap.toFixed(1)} 分`;
    } else {
      pill.className = 'mini-pill mon';
      pill.textContent = `${shortUni('B')} 领先 +${Math.abs(gap).toFixed(1)} 分`;
    }

    // Draw SVG Radar (up to 8 axes for visual clarity)
    const svg = document.getElementById('radar-svg');
    const items = state.criteria.slice(0, 8);
    const n = items.length;
    const cx = 165, cy = 126, R = 76;

    let ringsSvg = '';
    [0.25, 0.5, 0.75, 1].forEach(level => {
      const pts = items.map((_, i) => {
        const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
        return `${(cx + Math.cos(ang) * R * level).toFixed(1)},${(cy + Math.sin(ang) * R * level).toFixed(1)}`;
      }).join(' ');
      ringsSvg += `<polygon points="${pts}" fill="none" stroke="rgba(22,24,29,0.09)" stroke-width="1" />`;
    });

    let axesSvg = '';
    let labelsSvg = '';
    const ptsA = [];
    const ptsB = [];

    items.forEach((c, i) => {
      const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);
      const xEnd = cx + cosA * R;
      const yEnd = cy + sinA * R;
      axesSvg += `<line x1="${cx}" y1="${cy}" x2="${xEnd.toFixed(1)}" y2="${yEnd.toFixed(1)}" stroke="rgba(22,24,29,0.09)" stroke-width="1" />`;

      const anchor = cosA > 0.3 ? 'start' : (cosA < -0.3 ? 'end' : 'middle');
      const padR = Math.abs(cosA) > 0.3 ? 11 : 16;
      const lx = cx + cosA * (R + padR);
      const ly = cy + sinA * (R + padR);
      const rawLbl = c.name.length > 6 ? c.name.slice(0, 6) : c.name;
      const shortLbl = rawLbl.replace(/[、，,/\s]+$/g, '');
      labelsSvg += `<text x="${lx.toFixed(1)}" y="${(ly + 3.5).toFixed(1)}" text-anchor="${anchor}" fill="#4A505C" font-size="9.5" font-weight="700">${escapeHtml(shortLbl)}</text>`;

      const rA = (c.scoreA / 10) * R;
      const rB = (c.scoreB / 10) * R;
      ptsA.push(`${(cx + cosA * rA).toFixed(1)},${(cy + sinA * rA).toFixed(1)}`);
      ptsB.push(`${(cx + cosA * rB).toFixed(1)},${(cy + sinA * rB).toFixed(1)}`);
    });

    const dotsA = ptsA.map(p => {
      const [x, y] = p.split(',');
      return `<circle cx="${x}" cy="${y}" r="3" fill="#51247A" />`;
    }).join('');
    const dotsB = ptsB.map(p => {
      const [x, y] = p.split(',');
      return `<circle cx="${x}" cy="${y}" r="3" fill="#005AA9" />`;
    }).join('');

    svg.innerHTML = `
      ${ringsSvg}
      ${axesSvg}
      <polygon points="${ptsA.join(' ')}" fill="rgba(81,36,122,0.20)" stroke="#51247A" stroke-width="2" />
      <polygon points="${ptsB.join(' ')}" fill="rgba(0,90,169,0.18)" stroke="#005AA9" stroke-width="2" />
      ${dotsA}
      ${dotsB}
      ${labelsSvg}
    `;

    // Bidirectional weighted diff bars
    const maxAbs = Math.max(12, ...diffs.map(d => Math.abs(d.diff)));
    document.getElementById('diff-bars').innerHTML = diffs.slice(0, 8).map(d => {
      const wA = d.diff > 0 ? Math.min(100, (d.diff / maxAbs) * 100) : 0;
      const wB = d.diff < 0 ? Math.min(100, (Math.abs(d.diff) / maxAbs) * 100) : 0;
      return `
        <div class="db-row">
          <div class="db-left"><div class="db-fill-a" style="width:${wA}%"></div></div>
          <div class="db-lbl" title="${escapeHtml(d.name)}">${escapeHtml(d.name)}</div>
          <div class="db-right"><div class="db-fill-b" style="width:${wB}%"></div></div>
        </div>
      `;
    }).join('');

    // Attribution summary
    const sortedA = [...diffs].sort((x, y) => y.diff - x.diff);
    const sortedB = [...diffs].sort((x, y) => x.diff - y.diff);
    const topA = sortedA[0] && sortedA[0].diff > 0 ? sortedA[0].name : '均衡稳定发挥';
    const topB = sortedB[0] && sortedB[0].diff < 0 ? sortedB[0].name : '综合实力底盘';

    document.getElementById('rational-summary').innerHTML =
      gap >= 0
        ? `当前模型下，<strong>${escapeHtml(state.uniA)}</strong> 以 <strong class="num">${pctA.toFixed(1)} : ${pctB.toFixed(1)}</strong> 占优，最大拉分引擎来自「<strong>${escapeHtml(topA)}</strong>」；而 ${escapeHtml(state.uniB)} 在「${escapeHtml(topB)}」上依然保有竞争力。`
        : `当前模型下，<strong>${escapeHtml(state.uniB)}</strong> 以 <strong class="num">${pctB.toFixed(1)} : ${pctA.toFixed(1)}</strong> 胜出，核心统治力来自「<strong>${escapeHtml(topB)}</strong>」；而 ${escapeHtml(state.uniA)} 在「${escapeHtml(topA)}」上更占便宜。`;
  }

  // =========================================================================
  // 7. STAGE 02: 24-Hour Dual-City Time-Travel Simulator
  // =========================================================================
  function renderDaylife() {
    const tl = document.getElementById('day-timeline');
    const scenes = DATA.dayScenes;
    const allAnswered = state.dayAnswers.every(a => a === 'A' || a === 'B');

    tl.innerHTML = scenes.map((sc, idx) => {
      const ans = state.dayAnswers[idx];
      let cls = '';
      if (!allAnswered && idx === state.dayStep) cls = 'cur';
      else if (ans === 'A') cls = 'done-a';
      else if (ans === 'B') cls = 'done-b';
      return `<button type="button" class="tl-dot ${cls}" data-day-jump="${idx}">${escapeHtml(sc.slot.split(' · ')[1] || sc.slot)}</button>`;
    }).join('');

    tl.querySelectorAll('[data-day-jump]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.dayStep = Number(btn.dataset.dayJump);
        saveState();
        renderDaylife();
      });
    });

    const body = document.getElementById('day-stage-body');
    if (allAnswered && state.dayStep >= scenes.length) {
      const cntA = state.dayAnswers.filter(x => x === 'A').length;
      const cntB = 5 - cntA;
      const winSide = cntA >= cntB ? 'A' : 'B';
      const personaTitle = winSide === 'A'
        ? '☀️ 布里斯班「阳光水岸 · 高能量松弛派」'
        : '☕ 墨尔本「先锋都会 · 高密度浪漫派」';
      const personaCopy = winSide === 'A'
        ? `在 5 个真实日常切片中，你的身体有 ${cntA} 次走向了布里斯班！你骨子里渴望明媚晴空、50c 游船河风与不内耗的舒展节奏，${state.uniA} 能让你在松弛中保持最佳学习状态。`
        : `在 5 个真实日常切片中，你的身体有 ${cntB} 次走向了墨尔本！你天生属于咖啡香、看展夜巷与高手过招的都会磁场，哪怕天气多变，${state.uniB} 的丰沛活力也能让你热血沸腾。`;

      body.innerHTML = `
        <div style="padding:26px;border-radius:20px;background:var(--paper);border:1.5px solid ${winSide === 'A' ? 'var(--uq-line)' : 'var(--mon-line)'};text-align:center;">
          <span class="mini-pill ${winSide === 'A' ? 'uq' : 'mon'}">24 小时穿越完毕 · 城市灵魂基因已匹配</span>
          <h3 style="font-family:var(--serif);font-size:23px;font-weight:800;margin:10px 0 8px;">${personaTitle}</h3>
          <p style="font-size:14px;color:var(--ink-2);max-width:58ch;margin:0 auto 14px;line-height:1.7;">${escapeHtml(personaCopy)}</p>
          <div style="font-family:var(--mono);font-size:13px;font-weight:800;color:var(--ink);">
            布村心动 ${cntA} 幕 &nbsp;∶&nbsp; 墨村心动 ${cntB} 幕
          </div>
        </div>
      `;
      return;
    }

    const idx = Math.min(state.dayStep, scenes.length - 1);
    const sc = scenes[idx];
    const curAns = state.dayAnswers[idx];

    body.innerHTML = `
      <div style="text-align:center;margin-bottom:10px;">
        <span class="mini-pill">${escapeHtml(sc.slot)}（第 ${idx + 1} / 5 幕）</span>
        <h3 style="font-size:18px;font-weight:800;margin-top:8px;">${escapeHtml(sc.prompt)}</h3>
      </div>

      <div class="scene-duel">
        <button type="button" class="scene-card a" data-day-pick="A" style="${curAns === 'A' ? 'border-color:var(--uq);background:var(--uq-soft);' : ''}">
          <span class="scene-time">${escapeHtml(sc.a.time)}</span>
          <h4>${escapeHtml(sc.a.title)}</h4>
          <p>${escapeHtml(sc.a.desc)}</p>
          <div class="scene-vibe" style="color:var(--uq);">${escapeHtml(sc.a.vibe)} → 选择此画面</div>
        </button>

        <button type="button" class="scene-card b" data-day-pick="B" style="${curAns === 'B' ? 'border-color:var(--mon);background:var(--mon-soft);' : ''}">
          <span class="scene-time">${escapeHtml(sc.b.time)}</span>
          <h4>${escapeHtml(sc.b.title)}</h4>
          <p>${escapeHtml(sc.b.desc)}</p>
          <div class="scene-vibe" style="color:var(--mon);">${escapeHtml(sc.b.vibe)} → 选择此画面</div>
        </button>
      </div>
    `;

    body.querySelectorAll('[data-day-pick]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.dayAnswers[idx] = btn.dataset.dayPick;
        const nextUnanswered = state.dayAnswers.findIndex((v, i) => i > idx && !v);
        if (nextUnanswered !== -1) {
          state.dayStep = nextUnanswered;
        } else if (state.dayAnswers.every(Boolean)) {
          state.dayStep = scenes.length;
        } else {
          state.dayStep = state.dayAnswers.findIndex(v => !v);
        }
        saveState();
        playSound('flip');
        renderDaylife();
      });
    });
  }

  // =========================================================================
  // 8. STAGE 03: Subconscious Lie Detector (Offer Revocation Shock + Coin + 3Q)
  // =========================================================================
  function renderIntuition() {
    // 1. Shock mail state
    const shockBadge = document.getElementById('sub-shock-badge');
    if (state.shockWinner) {
      shockBadge.textContent = `测出偏爱：${shortUni(state.shockWinner)}`;
      shockBadge.style.color = state.shockWinner === 'A' ? 'var(--uq)' : 'var(--mon)';
    } else {
      shockBadge.textContent = '未完成';
      shockBadge.style.color = 'var(--ink-3)';
    }

    // 2. Coin state
    const coinBadge = document.getElementById('sub-coin-badge');
    if (state.coinWinner) {
      coinBadge.textContent = `指向：${shortUni(state.coinWinner)}`;
      coinBadge.style.color = state.coinWinner === 'A' ? 'var(--uq)' : 'var(--mon)';
    } else {
      coinBadge.textContent = '未投掷';
      coinBadge.style.color = 'var(--ink-3)';
    }

    // 3. Rapid 3Q
    const doneQ = state.rapidAnswers.filter(Boolean).length;
    document.getElementById('sub-rapid-badge').textContent = `${doneQ} / 3`;
    const rList = document.getElementById('rapid-list');
    rList.innerHTML = DATA.rapidQuestions.map((q, idx) => {
      const ans = state.rapidAnswers[idx];
      return `
        <div style="background:#FFFFFF;padding:10px 11px;border-radius:11px;border:1px solid var(--hair);">
          <p style="font-size:12px;font-weight:700;color:var(--ink);line-height:1.48;margin-bottom:7px;">Q${idx + 1}. ${escapeHtml(q)}</p>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
            <button type="button" data-rq="${idx}" data-side="A"
              style="padding:5px 8px;border-radius:8px;font-size:11.5px;font-weight:700;border:1px solid ${ans === 'A' ? 'var(--uq)' : 'var(--hair)'};background:${ans === 'A' ? 'var(--uq)' : 'var(--paper)'};color:${ans === 'A' ? '#FFF' : 'var(--uq)'};">
              ${escapeHtml(shortUni('A'))}
            </button>
            <button type="button" data-rq="${idx}" data-side="B"
              style="padding:5px 8px;border-radius:8px;font-size:11.5px;font-weight:700;border:1px solid ${ans === 'B' ? 'var(--mon)' : 'var(--hair)'};background:${ans === 'B' ? 'var(--mon)' : 'var(--paper)'};color:${ans === 'B' ? '#FFF' : 'var(--mon)'};">
              ${escapeHtml(shortUni('B'))}
            </button>
          </div>
        </div>
      `;
    }).join('');

    rList.querySelectorAll('[data-rq]').forEach(btn => {
      btn.addEventListener('click', () => {
        const qi = Number(btn.dataset.rq);
        state.rapidAnswers[qi] = btn.dataset.side;
        saveState();
        playSound('tick');
        renderIntuition();
      });
    });

    updateIntuitionAggregate();
  }

  function computeIntuitionVotes() {
    let vA = 0, vB = 0;
    if (state.shockWinner === 'A') vA += 2; // Shock test carries 2x subconscious weight
    if (state.shockWinner === 'B') vB += 2;
    if (state.coinWinner === 'A') vA += 2;
    if (state.coinWinner === 'B') vB += 2;
    state.rapidAnswers.forEach(a => {
      if (a === 'A') vA += 1;
      if (a === 'B') vB += 1;
    });
    return { vA, vB, total: vA + vB };
  }

  function updateIntuitionAggregate() {
    const { vA, vB, total } = computeIntuitionVotes();
    const banner = document.getElementById('intuition-banner');
    if (total === 0) {
      banner.style.display = 'none';
      return;
    }
    banner.style.display = 'flex';
    const win = vA >= vB ? 'A' : 'B';
    const pct = Math.round((Math.max(vA, vB) / total) * 100);
    document.getElementById('intuition-banner-txt').textContent =
      `潜意识测谎仪实时读数：你的直觉本能以 ${pct}% 倾向偏爱【${uniName(win)}】（信号强度 ${vA} : ${vB}）`;
    const pill = document.getElementById('intuition-banner-pill');
    pill.className = `mini-pill ${win === 'A' ? 'uq' : 'mon'}`;
    pill.textContent = `内心真爱：${shortUni(win)}`;
  }

  // =========================================================================
  // 9. STAGE 04: Devil's Advocate Roast & Pain-Tolerance Test
  // =========================================================================
  function renderRoast() {
    const renderSide = (side, listId, arrKey) => {
      const container = document.getElementById(listId);
      const items = side === 'A' ? DATA.roastLists.a : DATA.roastLists.b;
      const checkedArr = state[arrKey];

      container.innerHTML = items.map(item => {
        const isChk = checkedArr.includes(item.id);
        return `
          <button type="button" class="pain-item ${isChk ? 'checked' : ''}" data-pain-side="${side}" data-pain-id="${item.id}">
            <span class="pain-box">${isChk ? '✕' : ''}</span>
            <div>
              <div style="font-size:13.2px;font-weight:800;color:var(--ink);">${escapeHtml(item.title)}</div>
              <div style="font-size:12px;color:var(--ink-2);margin-top:2px;line-height:1.5;">${escapeHtml(item.desc)}</div>
            </div>
          </button>
        `;
      }).join('');

      container.querySelectorAll('[data-pain-id]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.painId;
          const idx = state[arrKey].indexOf(id);
          if (idx >= 0) state[arrKey].splice(idx, 1);
          else state[arrKey].push(id);
          saveState();
          playSound('tick');
          renderRoast();
        });
      });
    };

    renderSide('A', 'roast-list-a', 'roastCheckedA');
    renderSide('B', 'roast-list-b', 'roastCheckedB');

    const cA = state.roastCheckedA.length;
    const cB = state.roastCheckedB.length;
    document.getElementById('pain-count-a').textContent = `不可忍雷点 ${cA} / 5`;
    document.getElementById('pain-count-b').textContent = `不可忍雷点 ${cB} / 5`;

    const txt = document.getElementById('roast-verdict-txt');
    if (cA === 0 && cB === 0) {
      txt.textContent = '目前两边均未勾选致命雷点——试着挑剔一点，勾选那些一想到就会让你头疼的槽点！';
    } else if (cA < cB) {
      txt.textContent = `压力测试结论：你对【${state.uniB}】踩了 ${cB} 个大雷，而对【${state.uniA}】仅有 ${cA} 个顾虑——${state.uniA} 的缺点你明显更能接受！`;
    } else if (cB < cA) {
      txt.textContent = `压力测试结论：你对【${state.uniA}】踩了 ${cA} 个大雷，而对【${state.uniB}】仅有 ${cB} 个顾虑——${state.uniB} 的短板对你而言完全可控！`;
    } else {
      txt.textContent = `两边各踩了 ${cA} 个雷点，耐受度打平！你可以再斟酌哪个雷点更致命，或直接锁定由系统结合权重裁定。`;
    }
  }

  // =========================================================================
  // 10. STAGE 05: Southern Cross Cyber Oracle (Tarot + I Ching)
  // =========================================================================
  function initTarotDeck() {
    tarotDeck = [...DATA.tarotPool].sort(() => Math.random() - 0.5);
    state.tarotPickedIdx = [];
  }

  function renderMystic() {
    const isTarot = state.mysticMode === 'tarot';
    document.getElementById('seg-tarot').classList.toggle('on', isTarot);
    document.getElementById('seg-iching').classList.toggle('on', !isTarot);
    document.getElementById('mystic-tarot-box').style.display = isTarot ? 'block' : 'none';
    document.getElementById('mystic-iching-box').style.display = isTarot ? 'none' : 'block';

    if (!tarotDeck.length) initTarotDeck();

    const slots = ['① 择校缘起', '② 四年试炼', '③ 毕业回响'];
    const row = document.getElementById('tarot-row');
    row.innerHTML = tarotDeck.map((card, idx) => {
      const pickOrder = state.tarotPickedIdx.indexOf(idx);
      const flipped = pickOrder !== -1;
      const biasSide = card.bias;
      return `
        <div class="t-scene">
          <div class="t-card ${flipped ? 'flipped' : ''}" data-tarot-idx="${idx}">
            <div class="t-face t-front">
              <span style="font-family:var(--mono);font-size:9.5px;letter-spacing:0.14em;opacity:0.75;">SOUTHERN CROSS</span>
              <div style="font-size:28px;">✦</div>
              <span style="font-size:11.5px;font-weight:700;">点击翻牌</span>
            </div>
            <div class="t-face t-back">
              <span style="font-family:var(--mono);font-size:9.5px;font-weight:800;color:var(--gold);">${flipped ? slots[pickOrder] : card.code}</span>
              <div>
                <div style="font-size:12.8px;font-weight:800;line-height:1.35;margin-bottom:5px;">${escapeHtml(card.name)}</div>
                <span class="mini-pill ${biasSide === 'A' ? 'uq' : 'mon'}" style="font-size:10.5px;">指引：${escapeHtml(shortUni(biasSide))}</span>
              </div>
              <span style="font-size:10.5px;color:var(--ink-3);">星盘已启</span>
            </div>
          </div>
        </div>
      `;
    }).join('');

    row.querySelectorAll('[data-tarot-idx]').forEach(el => {
      el.addEventListener('click', () => {
        const idx = Number(el.dataset.tarotIdx);
        if (state.tarotPickedIdx.includes(idx) || state.tarotPickedIdx.length >= 3) return;
        state.tarotPickedIdx.push(idx);
        saveState();
        playSound('flip');
        renderMystic();
      });
    });

    const readingsEl = document.getElementById('tarot-readings');
    if (state.tarotPickedIdx.length > 0) {
      readingsEl.style.display = 'grid';
      readingsEl.innerHTML = state.tarotPickedIdx.map((deckIdx, order) => {
        const c = tarotDeck[deckIdx];
        return `
          <div style="padding:14px 16px;border-radius:14px;background:var(--paper);border:1px solid var(--hair);">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <span style="font-size:11px;font-weight:800;color:var(--gold);">${slots[order]}</span>
              <span class="mini-pill ${c.bias === 'A' ? 'uq' : 'mon'}">${escapeHtml(shortUni(c.bias))}</span>
            </div>
            <div style="font-size:14px;font-weight:800;margin-bottom:4px;">${escapeHtml(c.name)}</div>
            <p style="font-size:12.3px;color:var(--ink-2);line-height:1.58;">${escapeHtml(c.desc)}</p>
          </div>
        `;
      }).join('');
    } else {
      readingsEl.style.display = 'none';
    }

    // I Ching display
    const icCard = document.getElementById('iching-card');
    if (state.ichingIndex !== null && DATA.ichingPool[state.ichingIndex]) {
      const gua = DATA.ichingPool[state.ichingIndex];
      icCard.style.display = 'block';
      document.getElementById('ic-gua-title').textContent = gua.name;
      const pill = document.getElementById('ic-gua-pill');
      pill.className = `mini-pill ${gua.bias === 'A' ? 'uq' : 'mon'}`;
      pill.textContent = `卦象吉方：${uniName(gua.bias)}`;
      document.getElementById('ic-gua-ci').textContent = gua.ci;
      document.getElementById('ic-gua-desc').textContent = gua.desc;
    } else {
      icCard.style.display = 'none';
    }
  }

  // =========================================================================
  // 11. STAGE 06: Pure Entropy Tie-Breaker (Wheel + Chant)
  // =========================================================================
  function drawWheelCanvas() {
    const canvas = document.getElementById('wheel-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const cx = W / 2, cy = W / 2, r = W / 2 - 8;
    const segs = state.wheelSegs;
    const step = (Math.PI * 2) / segs;

    ctx.clearRect(0, 0, W, W);

    for (let i = 0; i < segs; i++) {
      const a0 = wheelAngle + i * step;
      const a1 = a0 + step;
      const isA = i % 2 === 0;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, a0, a1);
      ctx.closePath();
      ctx.fillStyle = isA ? '#51247A' : '#005AA9';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#FAF6EE';
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a0 + step / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 12.5px "Plus Jakarta Sans", "Noto Sans SC", sans-serif';
      const lbl = isA ? shortUni('A') : shortUni('B');
      ctx.fillText(lbl, r - 18, 4);
      ctx.restore();
    }

    // Outer brass rim & center medallion
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#B98324';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 26, 0, Math.PI * 2);
    ctx.fillStyle = '#16181D';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#FAF6EE';
    ctx.stroke();

    ctx.fillStyle = '#FAF6EE';
    ctx.font = '800 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GO8', cx, cy);
  }

  function renderSpinLog() {
    const logEl = document.getElementById('spin-log');
    let cA = 0, cB = 0;
    state.spinHistory.forEach(h => {
      if (h.side === 'A') cA++;
      else cB++;
    });
    document.getElementById('spin-tally-a').textContent = cA;
    document.getElementById('spin-tally-b').textContent = cB;

    if (!state.spinHistory.length) {
      logEl.innerHTML = '<div style="text-align:center;padding:36px 10px;color:var(--ink-3);">尚未旋转轮盘，点击左侧按钮交给天意</div>';
      return;
    }
    logEl.innerHTML = state.spinHistory.slice(-5).reverse().map((item, idx) => `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:7px 11px;background:#FFFFFF;border-radius:9px;border:1px solid var(--hair);">
        <span class="num" style="font-size:11.5px;color:var(--ink-3);">第 ${state.spinHistory.length - idx} 抽</span>
        <strong style="color:${item.side === 'A' ? 'var(--uq)' : 'var(--mon)'};">${escapeHtml(uniName(item.side))}</strong>
      </div>
    `).join('');
  }

  function renderChantBoxes(litIndex) {
    const text = (document.getElementById('inp-chant').value || '点兵点将选哪个').trim();
    const chars = Array.from(text);
    document.getElementById('chant-chars').innerHTML = chars.map((ch, idx) => `
      <span class="ch-box ${idx === litIndex ? 'lit' : ''}">${escapeHtml(ch)}</span>
    `).join('');
  }

  // =========================================================================
  // 12. STAGE 07: 2032 Parallel Universe Time-Capsule
  // =========================================================================
  function renderParallelQuiz() {
    const shell = document.getElementById('parallel-shell');
    const qs = DATA.parallelQuestions;
    const allDone = state.parallelAnswers.every(a => a === 'A' || a === 'B');

    if (allDone && state.parallelStep >= qs.length) {
      const cA = state.parallelAnswers.filter(x => x === 'A').length;
      const cB = 5 - cA;
      const win = cA >= cB ? 'A' : 'B';
      shell.innerHTML = `
        <div style="padding:28px 24px;border-radius:20px;background:var(--paper);border:1.5px solid ${win === 'A' ? 'var(--uq-line)' : 'var(--mon-line)'};text-align:center;">
          <span class="mini-pill ${win === 'A' ? 'uq' : 'mon'}">跨时空电报接收完毕</span>
          <h3 style="font-family:var(--serif);font-size:24px;font-weight:800;margin:10px 0 6px;">
            2032 年的你，正在为【${escapeHtml(uniName(win))}】举杯！
          </h3>
          <p style="font-size:13.8px;color:var(--ink-2);max-width:54ch;margin:0 auto 14px;line-height:1.7;">
            在 5 个剥离现实功利心的平行宇宙切片中，你的灵魂有 <strong>${Math.max(cA, cB)} / 5</strong> 次毫不犹豫地奔向了 ${escapeHtml(uniName(win))}。现在锁定最后一局，去签收你的终极录取决断书吧！
          </p>
          <div class="num" style="font-size:13px;font-weight:800;">
            ${escapeHtml(shortUni('A'))} ${cA} 票 &nbsp;∶&nbsp; ${cB} 票 ${escapeHtml(shortUni('B'))}
          </div>
        </div>
      `;
      return;
    }

    const idx = Math.min(state.parallelStep, qs.length - 1);
    const item = qs[idx];

    shell.innerHTML = `
      <div style="display:flex;gap:6px;margin-bottom:16px;">
        ${qs.map((_, i) => {
          const ans = state.parallelAnswers[i];
          const bg = i === idx ? 'var(--ink)' : (ans === 'A' ? 'var(--uq)' : (ans === 'B' ? 'var(--mon)' : 'var(--well-2)'));
          return `<button type="button" data-pjump="${i}" style="flex:1;height:7px;border-radius:99px;background:${bg};" aria-label="跳转第 ${i + 1} 题"></button>`;
        }).join('')}
      </div>

      <div style="padding:24px;border-radius:20px;background:var(--paper);border:1px solid var(--hair);">
        <span style="font-family:var(--mono);font-size:11px;font-weight:700;color:var(--gold);">${escapeHtml(item.tag)}</span>
        <h3 style="font-family:var(--serif);font-size:20px;font-weight:700;margin:8px 0 6px;line-height:1.4;">${escapeHtml(item.q)}</h3>
        <p style="font-size:13px;color:var(--ink-3);margin-bottom:18px;">${escapeHtml(item.sub)}</p>

        <div style="display:flex;flex-direction:column;gap:11px;">
          <button type="button" class="scene-card a" data-ppick="A" style="padding:16px 18px;background:#FFFFFF;">
            <span class="scene-time">PARALLEL TIMELINE A · ${escapeHtml(state.uniA)}</span>
            <p style="font-size:14px;font-weight:700;color:var(--ink);">${escapeHtml(item.optA)}</p>
          </button>

          <button type="button" class="scene-card b" data-ppick="B" style="padding:16px 18px;background:#FFFFFF;">
            <span class="scene-time">PARALLEL TIMELINE B · ${escapeHtml(state.uniB)}</span>
            <p style="font-size:14px;font-weight:700;color:var(--ink);">${escapeHtml(item.optB)}</p>
          </button>
        </div>
      </div>
    `;

    shell.querySelectorAll('[data-pjump]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.parallelStep = Number(btn.dataset.pjump);
        renderParallelQuiz();
      });
    });

    shell.querySelectorAll('[data-ppick]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.parallelAnswers[idx] = btn.dataset.ppick;
        const nextEmpty = state.parallelAnswers.findIndex((v, i) => i > idx && !v);
        if (nextEmpty !== -1) state.parallelStep = nextEmpty;
        else if (state.parallelAnswers.every(Boolean)) state.parallelStep = qs.length;
        else state.parallelStep = state.parallelAnswers.findIndex(v => !v);
        saveState();
        playSound('flip');
        renderParallelQuiz();
      });
    });
  }

  // =========================================================================
  // 13. FINAL VERDICT MODAL + BOARDING PASS PNG GENERATOR + CONFETTI
  // =========================================================================
  function openVerdictModal() {
    const scored = DATA.stages.filter(s => s.scored);
    let sA = 0, sB = 0, done = 0;
    scored.forEach(s => {
      if (state.locked[s.key] === 'A') { sA++; done++; }
      if (state.locked[s.key] === 'B') { sB++; done++; }
    });

    if (done === 0) {
      showToast('请先至少锁定 1 局裁决结果后再生成决断书');
      return;
    }

    const winTitle = document.getElementById('verdict-winner-title');
    let overallSide = 'TIE';
    if (sA > sB) {
      overallSide = 'A';
      winTitle.textContent = state.uniA;
      winTitle.className = 'verdict-winner win-a';
    } else if (sB > sA) {
      overallSide = 'B';
      winTitle.textContent = state.uniB;
      winTitle.className = 'verdict-winner win-b';
    } else {
      winTitle.textContent = `${shortUni('A')} ∶ ${shortUni('B')} 巅峰平局`;
      winTitle.className = 'verdict-winner win-tie';
    }

    document.getElementById('verdict-score-line').textContent =
      `已完成 ${done} / 7 局深度博弈 · 总比分 ${state.uniA} (${sA}) ∶ (${sB}) ${state.uniB}`;

    // Breakdown rows
    document.getElementById('verdict-rounds').innerHTML = scored.map(s => {
      const w = state.locked[s.key];
      const det = state.details[s.key] || '尚未锁定此局';
      const badgeCls = w === 'A' ? 'a' : (w === 'B' ? 'b' : 'none');
      const badgeTxt = w ? shortUni(w) : '未解锁';
      return `
        <div class="vr-row">
          <div class="vr-left">
            <span class="vr-tag">R${s.no}</span>
            <div>
              <strong>${escapeHtml(s.name)}</strong>
              <span style="color:var(--ink-2);margin-left:6px;">${escapeHtml(det)}</span>
            </div>
          </div>
          <span class="vr-badge ${badgeCls}">${escapeHtml(badgeTxt)}</span>
        </div>
      `;
    }).join('');

    // Triangulation Insight: Rational (R01) vs Daylife/Intuition (R02/R03) vs Pain Tolerance (R04)
    const rRat = state.locked.rational;
    const rInt = state.locked.intuition || state.locked.daylife;
    const rRoast = state.locked.roast;
    let insight = '';

    if (rRat && rInt && rRat !== rInt) {
      insight = `检测到典型的<strong>「大脑与心脏分叉信号」</strong>：你的理性加权矩阵判给了 <strong>${uniName(rRat)}</strong>（看重现实排名或硬指标），但你的潜意识与城市体感却偷偷倒向了 <strong>${uniName(rInt)}</strong>！过来人忠告：排名差距在毕业工作两年后就会迅速淡化，但每天推开窗的气候与磁场会深刻影响你两到四年的心理能量——如果预算允许，请大胆听从内心真正的偏爱。`;
    } else if (rRat && rInt && rRat === rInt) {
      insight = `极为罕见的<strong>「理智与直觉双剑合璧」</strong>！无论是精密加权算分还是剥离滤镜的潜意识测谎，全部一致指向 <strong>${uniName(rRat)}</strong>。${rRoast === rRat ? '甚至连“劝退毒舌测试”也证明你对它的缺点毫不在意。' : ''}你其实根本不需要再刷任何纠结帖了——安心接下这封 Offer，你已经找到了本命归属！`;
    } else if (overallSide === 'A') {
      insight = `综合多维博弈，<strong>${state.uniA}</strong> 更契合你当下的价值排序：昆士兰永久 50 美分交通与友好房租帮你省下真金白银，St Lucia 砂岩半岛与 280 天暖阳为你提供极高的抗内耗底座。`;
    } else if (overallSide === 'B') {
      insight = `综合多维博弈，<strong>${state.uniB}</strong> 更契合你的野心与审美：QS 2027 全球 #31 的强势排位与墨尔本密集的商业文化资源，能为你的简历与视野提供强劲助推。`;
    } else {
      insight = `两所顶尖八大目前战成平手！建议回到「第 03 局突发拒信惊魂」或「第 04 局劝退毒舌榜」补齐未锁定的回合——看看哪一边的缺点你更无法忍受，答案立见分晓。`;
    }
    document.getElementById('verdict-insight-body').innerHTML = insight;

    // Render Boarding Pass Canvas
    drawBoardingPassCanvas(overallSide, sA, sB);

    document.getElementById('verdict-modal').classList.add('open');
    playSound('fanfare');
    launchConfetti();
  }

  function drawBoardingPassCanvas(winnerSide, sA, sB) {
    const canvas = document.getElementById('boarding-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;

    const isB = winnerSide === 'B';
    const primary = isB ? '#005AA9' : '#51247A';
    const accent = isB ? '#1D7ED6' : '#7B3FB2';
    const destCode = isB ? 'MEL' : 'BNE';
    const destCity = isB ? 'MELBOURNE · CLAYTON / CAULFIELD' : 'BRISBANE · ST LUCIA PENINSULA';
    const gate = isB ? 'QS-31' : 'QS-40';
    const champName = winnerSide === 'TIE' ? `${state.uniA} / ${state.uniB}` : uniName(winnerSide === 'B' ? 'B' : 'A');
    const perks = isB
      ? 'COFFEE CAPITAL · QS #31 PRESTIGE · CAREER HUB'
      : '280+ SUNNY DAYS · 50¢ CITYCAT FERRY · JACARANDA';

    ctx.clearRect(0, 0, W, H);

    // Card Base
    ctx.fillStyle = '#FBF9F4';
    ctx.fillRect(0, 0, W, H);

    // Top Header Ribbon
    const grad = ctx.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0, primary);
    grad.addColorStop(0.72, accent);
    grad.addColorStop(1, '#16181D');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, 86);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 18px "JetBrains Mono", monospace';
    ctx.fillText('SOUTHERN CROSS OFFER BOARDING PASS', 38, 40);
    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    ctx.font = '600 13px "Plus Jakarta Sans", "Noto Sans SC", sans-serif';
    ctx.fillText('AUSTRALIA GROUP OF EIGHT · 2027 ADMISSION VERDICT', 38, 64);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#F7DF9C';
    ctx.font = '800 20px "JetBrains Mono", monospace';
    ctx.fillText(`SCORE ${sA} : ${sB}`, W - 38, 52);
    ctx.textAlign = 'left';

    // Perforated Tear Line at x = 760
    ctx.strokeStyle = 'rgba(22,24,29,0.18)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 7]);
    ctx.beginPath();
    ctx.moveTo(760, 92);
    ctx.lineTo(760, H - 16);
    ctx.stroke();
    ctx.setLineDash([]);

    // Notch semicircles
    ctx.fillStyle = '#EAE5DB';
    ctx.beginPath();
    ctx.arc(760, 86, 12, 0, Math.PI * 2);
    ctx.arc(760, H, 12, 0, Math.PI * 2);
    ctx.fill();

    // Main Left Body: Origin -> Destination
    ctx.fillStyle = '#7C8392';
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.fillText('FROM / 犹豫起点', 38, 130);
    ctx.fillText('TO / 本命目的地', 290, 130);

    ctx.fillStyle = '#16181D';
    ctx.font = '800 48px "JetBrains Mono", monospace';
    ctx.fillText('CHN', 38, 182);

    ctx.fillStyle = '#B98324';
    ctx.font = '800 30px sans-serif';
    ctx.fillText('✈ ───▸', 158, 176);

    ctx.fillStyle = primary;
    ctx.font = '800 48px "JetBrains Mono", monospace';
    ctx.fillText(destCode, 290, 182);

    ctx.fillStyle = '#4A505C';
    ctx.font = '700 13px "JetBrains Mono", monospace';
    ctx.fillText(destCity, 290, 206);

    // Winner University Headline
    ctx.fillStyle = '#7C8392';
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.fillText('FINAL SELECTED UNIVERSITY / 终极录取学府', 38, 256);

    ctx.fillStyle = '#16181D';
    ctx.font = '800 32px "Noto Serif SC", "Noto Sans SC", serif';
    ctx.fillText(champName, 38, 298);

    ctx.fillStyle = primary;
    ctx.font = '700 13px "JetBrains Mono", monospace';
    ctx.fillText(perks, 38, 328);

    // Bottom Metadata Grid
    const meta = [
      ['GATE / 排名门廊', gate],
      ['CLASS / 舱位', 'COE FIRST CLASS'],
      ['DECISION MODE', '7-ROUND LAB'],
      ['DATE / 签发日', new Date().toISOString().slice(0, 10)]
    ];
    meta.forEach(([k, v], idx) => {
      const mx = 38 + idx * 175;
      ctx.fillStyle = '#7C8392';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillText(k, mx, 376);
      ctx.fillStyle = '#16181D';
      ctx.font = '800 15px "JetBrains Mono", monospace';
      ctx.fillText(v, mx, 400);
    });

    // Right Stub (x: 792..1042)
    ctx.fillStyle = '#7C8392';
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.fillText('PASSENGER VERDICT STUB', 792, 130);

    ctx.fillStyle = primary;
    ctx.font = '800 19px "Noto Sans SC", "Plus Jakarta Sans", sans-serif';
    ctx.fillText(champName, 792, 166, 246);

    ctx.fillStyle = '#16181D';
    ctx.font = '700 13px "JetBrains Mono", monospace';
    ctx.fillText(`DEST: ${destCode} (${gate})`, 792, 198);
    ctx.fillText(`TALLY: UQ ${sA} - ${sB} MON`, 792, 222);

    // Stamp circle
    ctx.save();
    ctx.translate(915, 292);
    ctx.rotate(-0.14);
    ctx.strokeStyle = '#B98324';
    ctx.lineWidth = 3;
    ctx.strokeRect(-95, -24, 190, 48);
    ctx.fillStyle = '#B98324';
    ctx.font = '800 15px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('OFFER LOCKED ★', 0, 6);
    ctx.restore();

    // Decorative Barcode
    for (let x = 792; x < 1040; x += 6) {
      const w = ((x * 17) % 3) + 1.5;
      ctx.fillStyle = '#16181D';
      ctx.fillRect(x, 352, w, 52);
    }
  }

  function launchConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const palette = ['#51247A', '#8A50BF', '#005AA9', '#2B8CE0', '#B98324', '#F2C94C'];
    const parts = Array.from({ length: 85 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 160,
      w: 6 + Math.random() * 6,
      h: 4 + Math.random() * 5,
      vx: (Math.random() - 0.5) * 3.2,
      vy: 2.6 + Math.random() * 3.8,
      rot: Math.random() * 360,
      vr: (Math.random() - 0.5) * 9,
      col: palette[Math.floor(Math.random() * palette.length)]
    }));

    let frame = 0;
    function step() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      parts.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.col;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      frame++;
      if (frame < 135) requestAnimationFrame(step);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    requestAnimationFrame(step);
  }

  // =========================================================================
  // 14. Event Bindings
  // =========================================================================
  function bindEvents() {
    // Sound toggle
    const updateSoundUi = () => {
      document.getElementById('sound-icon').textContent = state.soundOn ? '🔊' : '🔇';
      document.getElementById('sound-lbl').textContent = state.soundOn ? '微音效：开' : '微音效：关';
    };
    updateSoundUi();
    document.getElementById('btn-sound').addEventListener('click', () => {
      state.soundOn = !state.soundOn;
      saveState();
      updateSoundUi();
      if (state.soundOn) playSound('tick');
    });

    // Live school name inputs
    document.getElementById('inp-uni-a').addEventListener('input', e => {
      state.uniA = e.target.value.trim() || DATA.defaults.uniA;
      saveState();
      syncSchoolLabels();
      renderHudAndTabs();
      updateStageStatusChips();
      renderBudgetCalculator();
      updateRationalRadarAndScores();
      drawWheelCanvas();
    });

    document.getElementById('inp-uni-b').addEventListener('input', e => {
      state.uniB = e.target.value.trim() || DATA.defaults.uniB;
      saveState();
      syncSchoolLabels();
      renderHudAndTabs();
      updateStageStatusChips();
      renderBudgetCalculator();
      updateRationalRadarAndScores();
      drawWheelCanvas();
    });

    // Goto stage buttons
    document.querySelectorAll('[data-goto]').forEach(btn => {
      btn.addEventListener('click', () => switchStage(btn.dataset.goto));
    });

    // Stage 00: Sync intel picks to Stage 01 Matrix
    document.getElementById('btn-sync-intel-to-matrix').addEventListener('click', () => {
      const picks = state.intelPicks;
      if (!Object.values(picks).some(Boolean)) {
        showToast('请先在下方情报卡片中点击你更心动的一侧');
        return;
      }
      const mapCrit = {
        qs_rank: 0,
        transit_cost: 3,
        climate_vibe: 4,
        campus_life: 5,
        career_485: 2,
        academic_pressure: 6
      };
      Object.entries(picks).forEach(([cardId, side]) => {
        const cIdx = mapCrit[cardId];
        if (cIdx !== undefined && state.criteria[cIdx] && side) {
          if (side === 'A') {
            state.criteria[cIdx].scoreA = Math.min(10, Math.max(state.criteria[cIdx].scoreA, 9));
            state.criteria[cIdx].scoreB = Math.min(state.criteria[cIdx].scoreB, 7);
          } else {
            state.criteria[cIdx].scoreB = Math.min(10, Math.max(state.criteria[cIdx].scoreB, 9));
            state.criteria[cIdx].scoreA = Math.min(state.criteria[cIdx].scoreA, 7);
          }
        }
      });
      saveState();
      renderCriteriaList();
      switchStage('rational');
      showToast('已将你的情报心动倾向同步至第 01 局雷达矩阵！');
    });

    // Budget simulator inputs
    ['sel-years', 'sel-faculty', 'sel-life', 'rng-fx'].forEach(id => {
      document.getElementById(id).addEventListener('input', () => {
        state.budget.years = Number(document.getElementById('sel-years').value);
        state.budget.faculty = document.getElementById('sel-faculty').value;
        state.budget.life = document.getElementById('sel-life').value;
        state.budget.fx = Number(document.getElementById('rng-fx').value);
        saveState();
        renderBudgetCalculator();
      });
    });

    // Stage 01: Add criterion & Lock
    document.getElementById('btn-add-crit').addEventListener('click', () => {
      const inp = document.getElementById('inp-new-crit');
      const name = inp.value.trim();
      if (!name) {
        showToast('请输入你想添加的考量维度名称');
        return;
      }
      state.criteria.push({ id: 'c_' + Date.now(), name, weight: 4, scoreA: 8, scoreB: 8 });
      inp.value = '';
      saveState();
      playSound('tick');
      renderCriteriaList();
      showToast(`已新增维度：${name}`);
    });

    document.getElementById('btn-lock-rational').addEventListener('click', () => {
      const { pctA, pctB } = computeRationalTotals();
      const win = pctA >= pctB ? 'A' : 'B';
      lockRound('rational', win, `百分制加权 ${pctA.toFixed(1)} ∶ ${pctB.toFixed(1)}`);
    });

    // Stage 02: Daylife reset & Lock
    document.getElementById('btn-reset-daylife').addEventListener('click', () => {
      state.dayStep = 0;
      state.dayAnswers = [null, null, null, null, null];
      saveState();
      playSound('tick');
      renderDaylife();
    });

    document.getElementById('btn-lock-daylife').addEventListener('click', () => {
      const cA = state.dayAnswers.filter(x => x === 'A').length;
      const cB = state.dayAnswers.filter(x => x === 'B').length;
      if (cA + cB === 0) {
        showToast('请先在上方体验并选择至少 1 个双城日常场景');
        return;
      }
      const win = cA >= cB ? 'A' : 'B';
      lockRound('daylife', win, `双城日常体感 ${cA} ∶ ${cB}`);
    });

    // Stage 03: Offer Withdrawal Shock Simulator
    document.getElementById('btn-trigger-shock').addEventListener('click', () => {
      // Alternate or randomize revoked school
      const target = state.shockTarget === 'A' ? 'B' : (state.shockTarget === 'B' ? 'A' : (Math.random() < 0.5 ? 'A' : 'B'));
      state.shockTarget = target;
      const revokedSchool = uniName(target);
      const otherSchool = uniName(target === 'A' ? 'B' : 'A');

      playSound('alarm');
      const box = document.getElementById('shock-mail-box');
      box.style.borderColor = 'var(--danger)';
      box.style.background = 'var(--danger-soft)';
      box.querySelector('.mail-bar').innerHTML = `<span>🚨 URGENT: OFFER WITHDRAWN</span><span>CODE 409</span>`;
      document.getElementById('shock-mail-body').innerHTML =
        `<strong>【Admissions Office 紧急通知】</strong><br/>由于本年度配额超发，很遗憾通知您：<strong>${escapeHtml(revokedSchool)}</strong> 的无条件录取名额已即时关闭撤回，您目前仅剩 <strong>${escapeHtml(otherSchool)}</strong> 可供入读。`;

      document.getElementById('shock-reactions').style.display = 'flex';
    });

    document.getElementById('btn-shock-panic').addEventListener('click', () => {
      if (!state.shockTarget) return;
      state.shockWinner = state.shockTarget;
      saveState();
      playSound('flip');
      document.getElementById('shock-reactions').style.display = 'none';
      document.getElementById('shock-mail-body').innerHTML =
        `真相捕捉成功！失去 <strong>${escapeHtml(uniName(state.shockWinner))}</strong> 的那一秒你的心痛出卖了你——它才是你最舍不得放手的本命校！（虚惊一场，Offer 还在！）`;
      renderIntuition();
    });

    document.getElementById('btn-shock-relief').addEventListener('click', () => {
      if (!state.shockTarget) return;
      state.shockWinner = state.shockTarget === 'A' ? 'B' : 'A';
      saveState();
      playSound('flip');
      document.getElementById('shock-reactions').style.display = 'none';
      document.getElementById('shock-mail-body').innerHTML =
        `真相捕捉成功！既然撤回它反而让你松了一口气，说明你潜意识真正想奔赴的是 <strong>${escapeHtml(uniName(state.shockWinner))}</strong>！`;
      renderIntuition();
    });

    // Stage 03: 3D Coin Flip
    document.getElementById('btn-flip-coin').addEventListener('click', () => {
      if (coinBusy) return;
      coinBusy = true;
      document.getElementById('coin-react-box').style.display = 'none';
      playSound('flip');

      coinLandedSide = Math.random() < 0.5 ? 'A' : 'B';
      const baseSpins = (Math.floor(coinSpinDeg / 360) + 5) * 360;
      coinSpinDeg = baseSpins + (coinLandedSide === 'B' ? 180 : 0);
      document.getElementById('coin-3d').style.transform = `rotateY(${coinSpinDeg}deg)`;

      setTimeout(() => {
        coinBusy = false;
        document.getElementById('coin-land-txt').textContent = `硬币落定：${uniName(coinLandedSide)}！此刻你的真实反应是？`;
        document.getElementById('coin-react-box').style.display = 'flex';
      }, 1680);
    });

    document.getElementById('btn-coin-keep').addEventListener('click', () => {
      if (!coinLandedSide) return;
      state.coinWinner = coinLandedSide;
      saveState();
      playSound('tick');
      document.getElementById('coin-react-box').style.display = 'none';
      renderIntuition();
      showToast(`硬币测试确认：内心认可 ${uniName(state.coinWinner)}`);
    });

    document.getElementById('btn-coin-flipback').addEventListener('click', () => {
      if (!coinLandedSide) return;
      state.coinWinner = coinLandedSide === 'A' ? 'B' : 'A';
      saveState();
      playSound('tick');
      document.getElementById('coin-react-box').style.display = 'none';
      renderIntuition();
      showToast(`反转捕捉成功！想重抛说明你心里真正渴望的是 ${uniName(state.coinWinner)}`);
    });

    document.getElementById('btn-lock-intuition').addEventListener('click', () => {
      const { vA, vB, total } = computeIntuitionVotes();
      if (total === 0) {
        showToast('请先完成拒信惊魂、抛硬币或快问三连中的至少一项');
        return;
      }
      const win = vA >= vB ? 'A' : 'B';
      lockRound('intuition', win, `潜意识信号比 ${vA} ∶ ${vB}`);
    });

    // Stage 04: Roast Clear & Lock
    document.getElementById('btn-clear-roast').addEventListener('click', () => {
      state.roastCheckedA = [];
      state.roastCheckedB = [];
      saveState();
      playSound('tick');
      renderRoast();
    });

    document.getElementById('btn-lock-roast').addEventListener('click', () => {
      const cA = state.roastCheckedA.length;
      const cB = state.roastCheckedB.length;
      let win;
      if (cA !== cB) {
        // Fewer unbearable red-flags wins!
        win = cA < cB ? 'A' : 'B';
      } else {
        const { pctA, pctB } = computeRationalTotals();
        win = pctA >= pctB ? 'A' : 'B';
      }
      lockRound('roast', win, `不可忍雷点 UQ ${cA} 条 vs Monash ${cB} 条（雷少者胜）`);
    });

    // Stage 05: Mystic Mode Switch, Tarot & I Ching
    document.getElementById('seg-tarot').addEventListener('click', () => {
      state.mysticMode = 'tarot';
      saveState();
      renderMystic();
    });
    document.getElementById('seg-iching').addEventListener('click', () => {
      state.mysticMode = 'iching';
      saveState();
      renderMystic();
    });
    document.getElementById('btn-shuffle-tarot').addEventListener('click', () => {
      initTarotDeck();
      saveState();
      playSound('flip');
      renderMystic();
    });

    document.getElementById('btn-cast-iching').addEventListener('click', () => {
      const coins = ['ic-c1', 'ic-c2', 'ic-c3'].map(id => document.getElementById(id));
      coins.forEach(c => c.classList.add('shaking'));
      playSound('flip');

      setTimeout(() => {
        const faces = ['乾', '坤'];
        coins.forEach(c => {
          c.classList.remove('shaking');
          c.textContent = faces[Math.random() < 0.5 ? 0 : 1];
        });
        state.ichingIndex = Math.floor(Math.random() * DATA.ichingPool.length);
        saveState();
        playSound('lock');
        renderMystic();
      }, 820);
    });

    document.getElementById('btn-lock-mystic').addEventListener('click', () => {
      if (state.mysticMode === 'tarot') {
        if (state.tarotPickedIdx.length < 3) {
          showToast('请先翻满 3 张南十字星塔罗牌以完成牌阵');
          return;
        }
        let aCnt = 0;
        state.tarotPickedIdx.forEach(idx => {
          if (tarotDeck[idx] && tarotDeck[idx].bias === 'A') aCnt++;
        });
        const win = aCnt >= 2 ? 'A' : 'B';
        lockRound('mystic', win, `三牌星阵指引（${aCnt} ∶ ${3 - aCnt}）`);
      } else {
        if (state.ichingIndex === null) {
          showToast('请先点击摇动三枚铜钱起卦');
          return;
        }
        const gua = DATA.ichingPool[state.ichingIndex];
        lockRound('mystic', gua.bias, `六爻得「${gua.name.split(' · ')[0]}」`);
      }
    });

    // Stage 06: Random Mode Switch, Wheel & Chant
    document.getElementById('seg-wheel').addEventListener('click', () => {
      state.randomMode = 'wheel';
      document.getElementById('seg-wheel').classList.add('on');
      document.getElementById('seg-chant').classList.remove('on');
      document.getElementById('random-wheel-box').style.display = 'grid';
      document.getElementById('random-chant-box').style.display = 'none';
      drawWheelCanvas();
    });

    document.getElementById('seg-chant').addEventListener('click', () => {
      state.randomMode = 'chant';
      document.getElementById('seg-chant').classList.add('on');
      document.getElementById('seg-wheel').classList.remove('on');
      document.getElementById('random-wheel-box').style.display = 'none';
      document.getElementById('random-chant-box').style.display = 'block';
      renderChantBoxes(-1);
    });

    document.querySelectorAll('.seg-cnt-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (wheelBusy) return;
        state.wheelSegs = Number(btn.dataset.segs);
        document.querySelectorAll('.seg-cnt-btn').forEach(b => b.classList.toggle('active', b === btn));
        saveState();
        drawWheelCanvas();
      });
    });

    document.getElementById('btn-spin-wheel').addEventListener('click', () => {
      if (wheelBusy) return;
      wheelBusy = true;
      const pin = document.getElementById('wheel-pin');
      pin.classList.add('ticking');

      const startAngle = wheelAngle;
      const extraRad = (6 + Math.random() * 4) * Math.PI * 2;
      const dur = 2600;
      const t0 = performance.now();
      let lastTickSlice = -1;

      function anim(now) {
        const p = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 4);
        wheelAngle = startAngle + extraRad * eased;
        drawWheelCanvas();

        const step = (Math.PI * 2) / state.wheelSegs;
        const curSlice = Math.floor(wheelAngle / step);
        if (curSlice !== lastTickSlice) {
          lastTickSlice = curSlice;
          playSound('tick');
        }

        if (p < 1) {
          requestAnimationFrame(anim);
        } else {
          wheelBusy = false;
          pin.classList.remove('ticking');
          // Top pointer is at -PI/2 (270 deg)
          const norm = ((-Math.PI / 2 - (wheelAngle % (Math.PI * 2))) + Math.PI * 4) % (Math.PI * 2);
          const idx = Math.floor(norm / step) % state.wheelSegs;
          const winSide = idx % 2 === 0 ? 'A' : 'B';
          state.spinHistory.push({ side: winSide, ts: Date.now() });
          saveState();
          playSound('flip');
          renderSpinLog();
          showToast(`轮盘指针停在：${uniName(winSide)}！`);
        }
      }
      requestAnimationFrame(anim);
    });

    document.getElementById('btn-clear-spins').addEventListener('click', () => {
      state.spinHistory = [];
      saveState();
      renderSpinLog();
    });

    document.getElementById('inp-chant').addEventListener('input', () => renderChantBoxes(-1));

    document.getElementById('btn-run-chant').addEventListener('click', () => {
      if (chantBusy) return;
      const text = (document.getElementById('inp-chant').value || '点兵点将选哪个').trim();
      const chars = Array.from(text);
      if (!chars.length) return;

      chantBusy = true;
      const startOffset = Math.random() < 0.5 ? 0 : 1; // randomize starting side fairly
      const campA = document.getElementById('chant-camp-a');
      const campB = document.getElementById('chant-camp-b');
      let stepIdx = 0;

      function hop() {
        renderChantBoxes(stepIdx);
        const isA = (stepIdx + startOffset) % 2 === 0;
        campA.classList.toggle('lit-a', isA);
        campB.classList.toggle('lit-b', !isA);
        playSound('tick');

        stepIdx++;
        if (stepIdx < chars.length) {
          const remain = chars.length - stepIdx;
          const delay = remain <= 3 ? 280 : (remain <= 6 ? 190 : 115);
          setTimeout(hop, delay);
        } else {
          chantBusy = false;
          const finalSide = ((chars.length - 1 + startOffset) % 2 === 0) ? 'A' : 'B';
          state.chantWinner = finalSide;
          saveState();
          playSound('lock');
          showToast(`点兵点将落定：${uniName(finalSide)}！`);
        }
      }
      hop();
    });

    document.getElementById('btn-lock-random').addEventListener('click', () => {
      if (state.randomMode === 'wheel') {
        if (!state.spinHistory.length) {
          showToast('请先旋转至少 1 次命运轮盘');
          return;
        }
        const cA = state.spinHistory.filter(x => x.side === 'A').length;
        const cB = state.spinHistory.length - cA;
        const win = cA === cB ? state.spinHistory[state.spinHistory.length - 1].side : (cA > cB ? 'A' : 'B');
        lockRound('random', win, `命运轮盘抽签 ${cA} ∶ ${cB}`);
      } else {
        if (!state.chantWinner) {
          showToast('请先运行一次点兵点将');
          return;
        }
        lockRound('random', state.chantWinner, '童年点兵点将一锤定音');
      }
    });

    // Stage 07: Parallel Universe Reset, Lock & Finish
    document.getElementById('btn-restart-parallel').addEventListener('click', () => {
      state.parallelStep = 0;
      state.parallelAnswers = [null, null, null, null, null];
      saveState();
      playSound('tick');
      renderParallelQuiz();
    });

    document.getElementById('btn-lock-abstract').addEventListener('click', () => {
      const cA = state.parallelAnswers.filter(x => x === 'A').length;
      const cB = state.parallelAnswers.filter(x => x === 'B').length;
      if (cA + cB === 0) {
        showToast('请先作答至少 1 道平行宇宙情景题');
        return;
      }
      const win = cA >= cB ? 'A' : 'B';
      lockRound('abstract', win, `2032 跨时空电报 ${cA} ∶ ${cB}`);
    });

    document.getElementById('btn-finish-all').addEventListener('click', () => {
      // Auto-lock Round 7 if answered all 5 and not locked yet
      if (!state.locked.abstract && state.parallelAnswers.every(Boolean)) {
        const cA = state.parallelAnswers.filter(x => x === 'A').length;
        const win = cA >= 3 ? 'A' : 'B';
        lockRound('abstract', win, `2032 跨时空电报 ${cA} ∶ ${5 - cA}`);
      }
      openVerdictModal();
    });

    // Global Reset (Two-tap non-blocking confirmation)
    const resetBtn = document.getElementById('btn-reset-all');
    resetBtn.addEventListener('click', () => {
      if (!resetConfirmArm) {
        resetConfirmArm = true;
        resetBtn.textContent = '再点一次确认重置';
        resetBtn.style.color = 'var(--danger)';
        resetBtn.style.borderColor = 'var(--danger)';
        clearTimeout(resetArmTimer);
        resetArmTimer = setTimeout(() => {
          resetConfirmArm = false;
          resetBtn.textContent = '全部重置';
          resetBtn.style.color = '';
          resetBtn.style.borderColor = '';
        }, 3000);
        return;
      }
      resetConfirmArm = false;
      resetBtn.textContent = '全部重置';
      resetBtn.style.color = '';
      resetBtn.style.borderColor = '';
      localStorage.removeItem(STORAGE_KEY);
      state = createInitialState();
      initTarotDeck();
      syncSchoolLabels();
      renderAll();
      showToast('已重置全部 7 局记录与自定义参数');
    });

    // Modal controls
    document.getElementById('btn-open-verdict').addEventListener('click', openVerdictModal);
    const closeModal = () => document.getElementById('verdict-modal').classList.remove('open');
    document.getElementById('btn-close-modal').addEventListener('click', closeModal);
    document.getElementById('btn-keep-tuning').addEventListener('click', closeModal);
    document.getElementById('verdict-modal').addEventListener('click', e => {
      if (e.target.id === 'verdict-modal') closeModal();
    });

    // Download Boarding Pass PNG
    document.getElementById('btn-download-pass').addEventListener('click', () => {
      const canvas = document.getElementById('boarding-canvas');
      try {
        const link = document.createElement('a');
        link.download = 'UQ-vs-Monash-Offer-Boarding-Pass.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
        playSound('lock');
        showToast('专属录取纪念登机牌 PNG 已开始下载！');
      } catch (_) {
        showToast('浏览器限制了自动下载，请右键或长按登机牌保存图片');
      }
    });

    // Copy Full Text Report
    document.getElementById('btn-copy-verdict').addEventListener('click', async () => {
      const scored = DATA.stages.filter(s => s.scored);
      let sA = 0, sB = 0;
      const lines = scored.map(s => {
        const w = state.locked[s.key];
        if (w === 'A') sA++;
        if (w === 'B') sB++;
        return `- [R${s.no} ${s.name}] 胜出：${w ? uniName(w) : '未锁定'}（${state.details[s.key] || '—'}）`;
      });
      const champ = sA > sB ? state.uniA : (sB > sA ? state.uniB : '巅峰平局');
      const insightPlain = document.getElementById('verdict-insight-body').textContent.trim();

      const report = [
        '【南半球双校终极抉择实验室 · CoE 录取决断书】',
        `对决双方：${state.uniA}  VS  ${state.uniB}`,
        `七局总比分：${sA} : ${sB}  ｜  终极胜出：${champ}`,
        '----------------------------------------',
        ...lines,
        '----------------------------------------',
        `交叉诊断：${insightPlain}`
      ].join('\n');

      try {
        await navigator.clipboard.writeText(report);
        showToast('完整诊断报告已复制，快发给家人或留学搭子看看！');
      } catch (_) {
        const ta = document.createElement('textarea');
        ta.value = report;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        showToast('完整诊断报告已复制到剪贴板！');
      }
    });
  }

  // =========================================================================
  // 15. Bootstrap
  // =========================================================================
  function renderAll() {
    syncSchoolLabels();
    renderPersonaChips();
    renderHudAndTabs();
    updateStageStatusChips();
    renderDossier();
    renderBudgetCalculator();
    renderCriteriaList();
    renderDaylife();
    renderIntuition();
    renderRoast();
    renderMystic();
    drawWheelCanvas();
    renderSpinLog();
    renderChantBoxes(-1);
    renderParallelQuiz();

    // Activate persisted panel
    document.querySelectorAll('.panel').forEach(p => {
      p.classList.toggle('active', p.id === `panel-${state.activeStage}`);
    });
  }

  loadState();
  initTarotDeck();
  bindEvents();
  renderAll();
})();
