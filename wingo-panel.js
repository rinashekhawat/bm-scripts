(function () {
  const cfg = window.__WINGO_CFG__ || {};
  const API = cfg.api || 'https://new.jitubanna.com/latest';
  const KEY = cfg.key || '';
  const HOST_ID = '__wingo_pro_panel__';
  const FONT_ID = '__wingo_sf_font__';

  const existing = document.getElementById(HOST_ID);
  if (existing) {
    if (typeof window.__wingoStop === 'function') window.__wingoStop();
    existing.remove();
    return;
  }

  if (!document.getElementById(FONT_ID)) {
    const fontStyle = document.createElement('style');
    fontStyle.id = FONT_ID;
    fontStyle.textContent = `
      @font-face {
        font-family: "SF Pro Text";
        src: url("https://m.jitubanna.com/sf-pro-text-semibold.ttf") format("truetype");
        font-weight: 600;
        font-display: swap;
      }
    `;
    (document.head || document.documentElement).appendChild(fontStyle);
  }

  const ASSET_BASE = 'https://m.jitubanna.com';
  const WINGO_BALLS = {
    '0': `${ASSET_BASE}/ball-0.png`,
    '1': `${ASSET_BASE}/ball-1.png`,
    '2': `${ASSET_BASE}/ball-2.png`,
    '3': `${ASSET_BASE}/ball-3.png`,
    '4': `${ASSET_BASE}/ball-4.png`,
    '5': `${ASSET_BASE}/ball-5.png`,
    '6': `${ASSET_BASE}/ball-6.png`,
    '7': `${ASSET_BASE}/ball-7.png`,
    '8': `${ASSET_BASE}/ball-8.png`,
    '9': `${ASSET_BASE}/ball-9.png`,
  };

  const GOLDEN_BALLS = {
    '0': `${ASSET_BASE}/golden-ball-0.png`,
    '1': `${ASSET_BASE}/golden-ball-1.png`,
    '2': `${ASSET_BASE}/golden-ball-2.png`,
    '3': `${ASSET_BASE}/golden-ball-3.png`,
    '4': `${ASSET_BASE}/golden-ball-4.png`,
    '5': `${ASSET_BASE}/golden-ball-5.png`,
    '6': `${ASSET_BASE}/golden-ball-6.png`,
    '7': `${ASSET_BASE}/golden-ball-7.png`,
    '8': `${ASSET_BASE}/golden-ball-8.png`,
    '9': `${ASSET_BASE}/golden-ball-9.png`,
  };

  const ICON_MINUS = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/></svg>`;
  const ICON_PLUS = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg>`;

  const host = document.createElement('div');
  host.id = HOST_ID;
  host.style.cssText = [
    'all:initial',
    'position:fixed',
    'top:14px',
    'right:14px',
    'z-index:2147483647',
    'width:min(260px, calc(100vw - 28px))',
    'display:block',
  ].join(';');

  const shadow = host.attachShadow({ mode: 'open' });

  shadow.innerHTML = `
    <style>
      :host {
        color-scheme: dark;
        --material:
          linear-gradient(
            155deg,
            rgba(228, 190, 108, 0.16) 0%,
            rgba(212, 168, 83, 0.045) 48%,
            rgba(228, 190, 108, 0.09) 100%
          ),
          rgba(28, 25, 20, 0.72);
        --fill: rgba(242, 208, 138, 0.11);
        --fill-hover: rgba(242, 208, 138, 0.2);
        --hairline: rgba(232, 196, 120, 0.22);
        --separator: rgba(232, 196, 120, 0.12);
        --text: rgba(255, 251, 242, 0.94);
        --secondary: rgba(238, 228, 208, 0.58);
        --green: #30d158;
        --red: #ff453a;
      }

      * {
        box-sizing: border-box;
      }

      button {
        font: inherit;
      }

      #wingo_pro_panel {
        position: relative;
        width: 100%;
        overflow: hidden;
        isolation: isolate;
        background: var(--material);
        color: var(--text);
        border: 1px solid var(--hairline);
        border-radius: 18px;
        box-shadow:
          inset 0 0.5px 0 rgba(255, 232, 176, 0.34),
          inset 0 0 24px rgba(218, 175, 88, 0.06),
          0 18px 44px rgba(0, 0, 0, 0.5),
          0 2px 8px rgba(0, 0, 0, 0.24);
        font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", sans-serif;
        font-size: 12px;
        line-height: 1.4;
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
        backdrop-filter: blur(40px) saturate(185%);
        -webkit-backdrop-filter: blur(40px) saturate(185%);
        -webkit-touch-callout: none;
        -webkit-user-select: none;
        user-select: none;
        --lens-t: 84px;
        --lens-r: 12px;
        --lens-b: 72px;
        --lens-l: 12px;
      }

      #wingo_pro_panel img {
        pointer-events: none;
        -webkit-touch-callout: none;
        -webkit-user-select: none;
        user-select: none;
        -webkit-user-drag: none;
      }

      .wp-bg-layer {
        position: absolute;
        inset: 0;
        z-index: 0;
        overflow: hidden;
        border-radius: inherit;
        pointer-events: none;
        transition: opacity 0.25s ease;
      }

      .wp-bg-sharp {
        clip-path: inset(
          var(--lens-t) var(--lens-r) var(--lens-b) var(--lens-l) round 12px
        );
        -webkit-clip-path: inset(
          var(--lens-t) var(--lens-r) var(--lens-b) var(--lens-l) round 12px
        );
      }

      #wingo_pro_panel.is-minimized .wp-bg-layer {
        display: none;
      }

      #wingo_pro_panel.is-idle .wp-bg-layer {
        opacity: 0;
      }

      .wp-bg-ball {
        position: absolute;
        top: var(--top, -46px);
        left: var(--left, 90%);
        width: var(--sz, 38px);
        height: var(--sz, 38px);
        object-fit: contain;
        opacity: 0;
        filter: blur(var(--bl, 0.95px)) saturate(0.95);
        will-change: transform, opacity;
        animation: wpPanelMeteor 11s linear infinite;
      }

      .wp-bg-sharp .wp-bg-ball {
        --op: 0.22;
        filter: blur(0.15px) saturate(1.06);
      }

      #wingo_pro_panel.is-sniper .wp-bg-ball {
        --op: 0.25;
        filter: blur(var(--bl, 0.85px)) saturate(1.1);
      }

      #wingo_pro_panel.is-sniper .wp-bg-sharp .wp-bg-ball {
        --op: 0.28;
        filter: blur(0.1px) saturate(1.15);
      }

      .wp-slot-0 { --left: 62%;  --top: -44px; --sz: 36px; --op: 0.22; --bl: 0.85px; animation-delay: 0s;    }
      .wp-slot-1 { --left: 88%;  --top: -44px; --sz: 34px; --op: 0.20; --bl: 1.1px;  animation-delay: -4.4s; }
      .wp-slot-2 { --left: 102%; --top: -44px; --sz: 37px; --op: 0.21; --bl: 0.95px; animation-delay: -8.8s; }
      .wp-slot-3 { --left: 118%; --top: -30px; --sz: 42px; --op: 0.21; --bl: 1.0px;  animation-delay: -2.2s; }
      .wp-slot-4 { --left: 128%; --top: 24px;  --sz: 40px; --op: 0.23; --bl: 0.85px; animation-delay: -6.6s; }

      @keyframes wpPanelMeteor {
        0% {
          transform: translate3d(0, 0, 0) rotate(0deg);
          opacity: 0;
        }
        5% {
          opacity: var(--op, 0.21);
        }
        35% {
          opacity: var(--op, 0.21);
        }
        42%, 100% {
          transform: translate3d(-320px, 320px, 0) rotate(-45deg);
          opacity: 0;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .wp-bg-ball {
          animation: none;
          opacity: 0;
        }
      }

      .wp-header {
        position: relative;
        z-index: 1;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        padding: 8px 10px 8px 11px;
        border-bottom: 1px solid var(--separator);
        min-height: 42px;
        cursor: grab;
        touch-action: none;
      }

      .wp-header:active {
        cursor: grabbing;
      }

      #wingo_pro_panel.is-minimized .wp-header {
        border-bottom-color: transparent;
      }

      .wp-brand {
        display: flex;
        align-items: center;
        gap: 7px;
        flex: 1;
        min-width: 0;
        overflow: hidden;
      }

      .wp-logo {
        display: block;
        height: 24px;
        width: auto;
        max-width: 84px;
        object-fit: contain;
        flex-shrink: 0;
      }

      .wp-title {
        color: var(--text);
        font-size: 12px;
        font-weight: 600;
        letter-spacing: -0.015em;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .wp-header-right {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-shrink: 0;
      }

      .wp-action {
        display: grid;
        place-items: center;
        width: 22px;
        height: 22px;
        padding: 0;
        border: 0;
        border-radius: 999px;
        background: var(--fill);
        color: rgba(248, 232, 196, 0.82);
        cursor: pointer;
        transition: background 0.15s ease, color 0.15s ease, transform 0.12s ease;
      }

      .wp-action:hover {
        background: var(--fill-hover);
        color: var(--text);
      }

      .wp-action:active {
        transform: scale(0.92);
      }

      .wp-action svg {
        display: block;
        width: 12px;
        height: 12px;
        stroke-width: 2.3;
      }

      .wp-close:hover {
        background: rgba(255, 69, 58, 0.24);
        color: #ff6961;
      }

      .wp-body {
        position: relative;
        z-index: 1;
        padding: 12px;
      }

      .wp-meta {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        min-height: 20px;
        margin-bottom: 10px;
        color: var(--secondary);
        font-size: 11px;
      }

      .wp-meta strong {
        color: var(--text);
        font-weight: 600;
        letter-spacing: -0.01em;
      }

      .wp-tier-badge {
        display: block;
        height: 20px;
        width: auto;
        max-width: 92px;
        object-fit: contain;
        flex-shrink: 0;
        transition: opacity 0.2s ease;
      }

      .wp-tier-badge.is-hidden {
        opacity: 0;
        visibility: hidden;
      }

      .wp-prediction {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0;
        min-height: 76px;
        padding: 10px 12px;
        margin-bottom: 12px;
        background: rgba(242, 208, 138, 0.06);
        border: 1px solid rgba(232, 196, 120, 0.16);
        border-radius: 12px;
        text-align: center;
        transition: background 0.2s ease, border-color 0.2s ease;
      }

      .wp-prediction.is-big {
        background: rgba(48, 209, 88, 0.1);
        border-color: rgba(48, 209, 88, 0.2);
      }

      .wp-prediction.is-small {
        background: rgba(255, 69, 58, 0.1);
        border-color: rgba(255, 69, 58, 0.22);
      }

      .wp-pred-label {
        color: rgba(235, 235, 245, 0.64);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        font-size: 9.5px;
        font-weight: 400;
        line-height: 1.1;
        margin-bottom: 1px;
      }

      .wp-pick {
        width: 100%;
        font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif;
        font-size: 28px;
        line-height: 0.98;
        font-weight: 600;
        letter-spacing: -0.03em;
        color: rgba(255, 251, 242, 0.78);
        text-align: center;
        transition: color 0.2s ease;
      }

      .wp-prediction.is-big .wp-pick {
        color: var(--green);
      }

      .wp-prediction.is-small .wp-pick {
        color: var(--red);
      }

      .wp-pred-issue {
        color: rgba(235, 235, 245, 0.64);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        font-size: 9.5px;
        font-weight: 400;
        line-height: 1.1;
        margin-top: 2px;
        font-variant-numeric: tabular-nums;
      }

      .wp-pred-issue #__wp_iss {
        color: rgba(255, 255, 255, 0.88);
        font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif;
        font-weight: 600;
      }

      .wp-section-heading {
        color: var(--secondary);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        font-size: 9.5px;
        font-weight: 400;
        text-align: center;
        margin-bottom: 8px;
      }

      .wp-results {
        display: grid;
        grid-template-columns: repeat(5, 1fr);
        justify-items: center;
        align-items: center;
        gap: 6px;
        min-height: 34px;
      }

      .wp-ball {
        display: block;
        width: 34px;
        height: 34px;
        object-fit: contain;
        opacity: 0.82;
      }

      .wp-ball.is-gold {
        opacity: 1;
        filter: drop-shadow(0 0 6px rgba(232, 196, 120, 0.34));
      }

      [hidden] {
        display: none !important;
      }
    </style>

    <div id="wingo_pro_panel" class="is-idle">
      <div class="wp-bg-layer wp-bg-soft" aria-hidden="true">
        <img class="wp-bg-ball wp-slot-0" src="${WINGO_BALLS['5']}" alt="" draggable="false">
        <img class="wp-bg-ball wp-slot-1" src="${WINGO_BALLS['6']}" alt="" draggable="false">
        <img class="wp-bg-ball wp-slot-2" src="${WINGO_BALLS['7']}" alt="" draggable="false">
        <img class="wp-bg-ball wp-slot-3" src="${WINGO_BALLS['8']}" alt="" draggable="false">
        <img class="wp-bg-ball wp-slot-4" src="${WINGO_BALLS['9']}" alt="" draggable="false">
      </div>

      <div class="wp-bg-layer wp-bg-sharp" aria-hidden="true">
        <img class="wp-bg-ball wp-slot-0" src="${WINGO_BALLS['5']}" alt="" draggable="false">
        <img class="wp-bg-ball wp-slot-1" src="${WINGO_BALLS['6']}" alt="" draggable="false">
        <img class="wp-bg-ball wp-slot-2" src="${WINGO_BALLS['7']}" alt="" draggable="false">
        <img class="wp-bg-ball wp-slot-3" src="${WINGO_BALLS['8']}" alt="" draggable="false">
        <img class="wp-bg-ball wp-slot-4" src="${WINGO_BALLS['9']}" alt="" draggable="false">
      </div>

      <div id="__wp_hdr" class="wp-header">
        <div class="wp-brand">
          <img src="${ASSET_BASE}/7wingo.png" alt="7WinGo" class="wp-logo" draggable="false">
          <span class="wp-title">7WinGo Panel</span>
        </div>

        <div class="wp-header-right">
          <button id="__wp_min" class="wp-action" type="button" aria-label="Minimize panel" aria-expanded="true">
            ${ICON_MINUS}
          </button>
          <button id="__wp_cls" class="wp-action wp-close" type="button" aria-label="Close panel">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M18 6 6 18"/>
              <path d="m6 6 12 12"/>
            </svg>
          </button>
        </div>
      </div>

      <div id="__wp_body" class="wp-body">
        <div class="wp-meta">
          <span><strong id="__wp_game">WinGo 30s</strong></span>
          <img id="__wp_tier" class="wp-tier-badge is-hidden" src="${ASSET_BASE}/sniper-badge.png" alt="Sniper 60+" draggable="false">
        </div>

        <div id="__wp_main" class="wp-prediction">
          <div class="wp-pred-label">Prediction</div>
          <div id="__wp_pick" class="wp-pick">WAIT</div>
          <div id="__wp_iss_wrap" class="wp-pred-issue">Syncing models...</div>
        </div>

        <div class="wp-section-heading">Recent results</div>
        <div id="__wp_last" class="wp-results"></div>
      </div>
    </div>
  `;

  document.body.appendChild(host);

  const $ = (id) => shadow.getElementById(id);
  const panel = $('wingo_pro_panel');
  const header = $('__wp_hdr');
  const body = $('__wp_body');
  const minBtn = $('__wp_min');
  const clsBtn = $('__wp_cls');
  const mainBox = $('__wp_main');
  const pickEl = $('__wp_pick');
  const issWrap = $('__wp_iss_wrap');
  const tierEl = $('__wp_tier');
  const lastEl = $('__wp_last');

  const softBalls = Array.from(shadow.querySelectorAll('.wp-bg-soft .wp-bg-ball'));
  const sharpBalls = Array.from(shadow.querySelectorAll('.wp-bg-sharp .wp-bg-ball'));

  panel.addEventListener('contextmenu', (e) => e.preventDefault());
  panel.addEventListener('dragstart', (e) => e.preventDefault());

  function syncPredictionLens() {
    if (!panel || !mainBox || mainBox.offsetParent === null) return;
    const pRect = panel.getBoundingClientRect();
    const mRect = mainBox.getBoundingClientRect();
    const t = mRect.top - (pRect.top + panel.clientTop);
    const l = mRect.left - (pRect.left + panel.clientLeft);
    const r = panel.clientWidth - (l + mRect.width);
    const b = panel.clientHeight - (t + mRect.height);

    panel.style.setProperty('--lens-t', `${t}px`);
    panel.style.setProperty('--lens-r', `${r}px`);
    panel.style.setProperty('--lens-b', `${b}px`);
    panel.style.setProperty('--lens-l', `${l}px`);
  }

  let resizeObs = null;
  if (window.ResizeObserver) {
    resizeObs = new ResizeObserver(syncPredictionLens);
    resizeObs.observe(panel);
  }
  window.addEventListener('resize', syncPredictionLens);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncPredictionLens);
  }
  requestAnimationFrame(syncPredictionLens);

  minBtn.addEventListener('click', () => {
    const expanded = minBtn.getAttribute('aria-expanded') === 'true';
    body.hidden = expanded;
    panel.classList.toggle('is-minimized', expanded);
    minBtn.setAttribute('aria-expanded', String(!expanded));
    minBtn.setAttribute('aria-label', expanded ? 'Restore panel' : 'Minimize panel');
    minBtn.innerHTML = expanded ? ICON_PLUS : ICON_MINUS;
    if (!expanded) requestAnimationFrame(syncPredictionLens);
  });

  let dragging = false;
  let ox = 0;
  let oy = 0;

  const startDrag = (x, y) => {
    const rect = host.getBoundingClientRect();
    host.style.left = rect.left + 'px';
    host.style.top = rect.top + 'px';
    host.style.right = 'auto';
    dragging = true;
    ox = x - rect.left;
    oy = y - rect.top;
  };

  const moveDrag = (x, y) => {
    if (!dragging) return;
    const maxX = Math.max(0, window.innerWidth - host.offsetWidth);
    const maxY = Math.max(0, window.innerHeight - 42);
    host.style.left = Math.max(0, Math.min(maxX, x - ox)) + 'px';
    host.style.top = Math.max(0, Math.min(maxY, y - oy)) + 'px';
  };

  const endDrag = () => {
    dragging = false;
  };

  const onMouseMove = (e) => moveDrag(e.clientX, e.clientY);
  const onTouchMove = (e) => {
    if (!dragging || !e.touches[0]) return;
    e.preventDefault();
    moveDrag(e.touches[0].clientX, e.touches[0].clientY);
  };

  header.addEventListener('mousedown', (e) => {
    if (e.target.closest('button')) return;
    startDrag(e.clientX, e.clientY);
  });

  header.addEventListener(
    'touchstart',
    (e) => {
      if (e.target.closest('button')) return;
      const t = e.touches[0];
      if (t) startDrag(t.clientX, t.clientY);
    },
    { passive: true }
  );

  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('mouseup', endDrag);
  window.addEventListener('touchmove', onTouchMove, { passive: false });
  window.addEventListener('touchend', endDrag);
  window.addEventListener('touchcancel', endDrag);

  let currentBgKey = 'WAIT';
  let lastResultsKey = '';
  let stopped = false;

  function setBgMode(mode, isSniper) {
    const active = mode === 'BIG' || mode === 'SMALL';
    const nextKey = active ? `${mode}:${isSniper ? 'GOLD' : 'STD'}` : 'WAIT';
    if (nextKey === currentBgKey) return;
    currentBgKey = nextKey;

    if (active) {
      const nums = mode === 'BIG' ? ['5', '6', '7', '8', '9'] : ['0', '1', '2', '3', '4'];
      const map = isSniper ? GOLDEN_BALLS : WINGO_BALLS;
      nums.forEach((n, idx) => {
        const url = map[n];
        if (softBalls[idx]) softBalls[idx].src = url;
        if (sharpBalls[idx]) sharpBalls[idx].src = url;
      });
      panel.classList.toggle('is-sniper', Boolean(isSniper));
      panel.classList.remove('is-idle');
    } else {
      panel.classList.remove('is-sniper');
      panel.classList.add('is-idle');
    }
  }

  function renderRecentResults(numbers, recentVerdicts) {
    const clean = (numbers || [])
      .map((raw) => String(Number(raw)))
      .filter((key) => Boolean(WINGO_BALLS[key]))
      .slice(-5);

    const rv = Array.isArray(recentVerdicts) ? recentVerdicts : [];
    const goldFlags = new Array(clean.length).fill(false);

    if (rv.length > 0 && clean.length > 0) {
      let shift = 0;
      const latestV = rv[rv.length - 1];
      if (latestV && Number(latestV.actual) !== Number(clean[clean.length - 1])) {
        if (clean.length > 1 && Number(latestV.actual) === Number(clean[clean.length - 2])) {
          shift = 1;
        }
      }

      for (let offset = 0; offset < clean.length - shift; offset++) {
        const cIdx = clean.length - 1 - shift - offset;
        const vIdx = rv.length - 1 - offset;
        if (vIdx < 0) break;
        const v = rv[vIdx];
        if (!v || Number(v.actual) !== Number(clean[cIdx])) break;
        if (v.hit) goldFlags[cIdx] = true;
      }
    }

    const keyStr = clean.map((k, i) => `${k}:${goldFlags[i] ? 1 : 0}`).join(',');
    if (keyStr === lastResultsKey) return;
    lastResultsKey = keyStr;

    lastEl.innerHTML = clean
      .map((k, i) => {
        const isGold = goldFlags[i];
        const url = isGold ? GOLDEN_BALLS[k] : WINGO_BALLS[k];
        const cls = isGold ? 'wp-ball is-gold' : 'wp-ball';
        return `<img class="${cls}" src="${url}" alt="${k}" draggable="false">`;
      })
      .join('');
  }

  function setStatus(label, subtext) {
    mainBox.classList.remove('is-big', 'is-small');
    pickEl.textContent = label;
    issWrap.textContent = subtext;
    tierEl.classList.add('is-hidden');
    setBgMode('WAIT', false);
  }

  function renderData(d) {
    if (!d || !d.ready || !d.prediction) {
      setStatus('WAIT', 'Warming up models...');
      if (d && Array.isArray(d.last_5)) {
        renderRecentResults(d.last_5, d.recent_verdicts);
      }
      return;
    }

    const p = d.prediction;
    const pick = p.pick === 'BIG' || p.pick === 'SMALL' ? p.pick : 'WAIT';
    const isSniper = p.tier === 'SNIPER_60' || p.tier === 'ULTRA_SNIPER';

    mainBox.classList.toggle('is-big', pick === 'BIG');
    mainBox.classList.toggle('is-small', pick === 'SMALL');
    pickEl.textContent = pick;

    if (d.next_issue) {
      issWrap.innerHTML = `for <span id="__wp_iss">${String(d.next_issue)}</span>`;
    } else {
      issWrap.textContent = 'Live round';
    }

    tierEl.classList.toggle('is-hidden', !isSniper);

    setBgMode(pick, isSniper);
    renderRecentResults(d.last_5, d.recent_verdicts);
  }

  async function pull() {
    if (stopped) return;
    try {
      const sep = API.includes('?') ? '&' : '?';
      const url = KEY
        ? `${API}${sep}key=${encodeURIComponent(KEY)}&_t=${Date.now()}`
        : `${API}${sep}_t=${Date.now()}`;

      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const d = await res.json();
      if (!stopped) renderData(d);
    } catch (_) {
      if (!stopped) setStatus('OFFLINE', 'Reconnecting...');
    }
  }

  const pollTmr = setInterval(pull, 3500);
  pull();

  window.__wingoStop = () => {
    stopped = true;
    clearInterval(pollTmr);
    if (resizeObs) resizeObs.disconnect();
    window.removeEventListener('resize', syncPredictionLens);
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', endDrag);
    window.removeEventListener('touchmove', onTouchMove);
    window.removeEventListener('touchend', endDrag);
    window.removeEventListener('touchcancel', endDrag);
  };

  clsBtn.addEventListener('click', () => {
    window.__wingoStop();
    host.remove();
  });
})();
