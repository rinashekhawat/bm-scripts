(function () {
  const cfg = window.__WINGO_CFG__ || {};
  const API = cfg.api || 'https://new.jitubanna.com/latest';
  const KEY = cfg.key || '';
  const ID = '__wingo_pro_panel__';

  const existing = document.getElementById(ID);
  if (existing) {
    if (typeof window.__wingoStop === 'function') window.__wingoStop();
    existing.remove();
    return;
  }

  const box = document.createElement('div');
  box.id = ID;
  box.style.cssText = [
    'position:fixed',
    'top:14px',
    'right:14px',
    'z-index:2147483647',
    'width:246px',
    'background:rgba(13,17,23,0.96)',
    'color:#e6edf3',
    'border:1px solid rgba(255,255,255,0.14)',
    'border-radius:12px',
    'box-shadow:0 10px 28px rgba(0,0,0,0.58)',
    'font-family:system-ui,-apple-system,sans-serif',
    'font-size:12px',
    'line-height:1.35',
    'backdrop-filter:blur(8px)',
    'user-select:none',
    'overflow:hidden',
  ].join(';');

  box.innerHTML = `
    <div id="__wp_hdr" style="display:flex;align-items:center;justify-content:space-between;padding:7px 10px;background:rgba(255,255,255,0.06);cursor:move;border-bottom:1px solid rgba(255,255,255,0.08)">
      <div style="display:flex;align-items:center;gap:6px;font-weight:700;font-size:11px;letter-spacing:0.3px">
        <span id="__wp_dot" style="width:7px;height:7px;border-radius:50%;background:#f59e0b;display:inline-block"></span>
        <span>WINGO V3 · 360+720</span>
      </div>
      <div style="display:flex;gap:6px;align-items:center">
        <span id="__wp_mode" title="Toggle ALL vs Sniper Filter" style="cursor:pointer;padding:1px 5px;border-radius:5px;font-size:9px;font-weight:700;background:#1e293b;color:#cbd5e1">ALL</span>
        <span id="__wp_tmr" style="font-size:10px;color:#94a3b8;font-variant-numeric:tabular-nums">--s</span>
        <span id="__wp_min" style="cursor:pointer;padding:0 3px;color:#94a3b8;font-weight:700">-</span>
        <span id="__wp_cls" style="cursor:pointer;padding:0 3px;color:#f87171;font-weight:700">&times;</span>
      </div>
    </div>
    <div id="__wp_body" style="padding:10px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;font-size:10px;color:#94a3b8">
        <span id="__wp_iss">Next: ---</span>
        <span id="__wp_tier" style="padding:1px 6px;border-radius:99px;background:#1e293b;color:#cbd5e1;font-weight:700">SYNCING</span>
      </div>
      <div id="__wp_main" style="text-align:center;padding:9px 6px;border-radius:9px;background:#161b22;border:1px solid rgba(255,255,255,0.08);margin-bottom:8px">
        <div id="__wp_pick" style="font-size:22px;font-weight:800;letter-spacing:1px">WAIT</div>
        <div id="__wp_str" style="font-size:10.5px;color:#94a3b8;margin-top:2px">Agree: --% · --B / --S</div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;font-size:11px">
        <div style="background:rgba(255,255,255,0.04);padding:5px 6px;border-radius:7px;text-align:center">
          <div style="font-size:9px;color:#94a3b8">CHUNK 360</div>
          <div id="__wp_c360" style="font-weight:700">--</div>
          <div id="__wp_c360v" style="font-size:9px;color:#64748b">--B / --S</div>
        </div>
        <div style="background:rgba(255,255,255,0.04);padding:5px 6px;border-radius:7px;text-align:center">
          <div style="font-size:9px;color:#94a3b8">CHUNK 720</div>
          <div id="__wp_c720" style="font-weight:700">--</div>
          <div id="__wp_c720v" style="font-size:9px;color:#64748b">--B / --S</div>
        </div>
      </div>
      <div id="__wp_last" style="display:flex;gap:4px;justify-content:center;margin-bottom:6px;font-size:10px"></div>
      <div id="__wp_verdict" style="font-size:9.5px;color:#94a3b8;text-align:center;margin-bottom:6px;min-height:13px"></div>
      <div style="border-top:1px solid rgba(255,255,255,0.08);padding-top:6px;text-align:center">
        <div id="__wp_sc" style="font-size:10px;color:#cbd5e1;font-weight:600">ALL: 0/0 | SNP60: 0/0</div>
        <div id="__wp_sc2" style="font-size:9px;color:#64748b;margin-top:2px">360: -- | 720: --</div>
      </div>
    </div>
  `;

  document.body.appendChild(box);

  const $ = (id) => document.getElementById(id);

  let minimized = false;
  let sniperOnly = false;
  let lastData = null;

  $('__wp_min').onclick = () => {
    minimized = !minimized;
    $('__wp_body').style.display = minimized ? 'none' : 'block';
    $('__wp_min').textContent = minimized ? '+' : '-';
  };

  $('__wp_mode').onclick = () => {
    sniperOnly = !sniperOnly;
    $('__wp_mode').textContent = sniperOnly ? 'SNP' : 'ALL';
    $('__wp_mode').style.background = sniperOnly ? 'rgba(234,179,8,0.22)' : '#1e293b';
    $('__wp_mode').style.color = sniperOnly ? '#fde047' : '#cbd5e1';
    if (lastData) renderData(lastData);
  };

  // Dragging (mouse + mobile touch)
  let dragging = false;
  let ox = 0;
  let oy = 0;

  const isCtrl = (el) => ['__wp_min', '__wp_cls', '__wp_mode'].includes(el.id);

  const startDrag = (x, y) => {
    const rect = box.getBoundingClientRect();
    box.style.left = rect.left + 'px';
    box.style.top = rect.top + 'px';
    box.style.right = 'auto';
    dragging = true;
    ox = x - rect.left;
    oy = y - rect.top;
  };

  const moveDrag = (x, y) => {
    if (!dragging) return;
    box.style.left = Math.max(0, Math.min(window.innerWidth - 60, x - ox)) + 'px';
    box.style.top = Math.max(0, Math.min(window.innerHeight - 40, y - oy)) + 'px';
  };

  const endDrag = () => {
    dragging = false;
  };

  const onMouseMove = (e) => moveDrag(e.clientX, e.clientY);
  const onTouchMove = (e) => {
    if (!dragging || !e.touches[0]) return;
    moveDrag(e.touches[0].clientX, e.touches[0].clientY);
  };

  $('__wp_hdr').addEventListener('mousedown', (e) => {
    if (isCtrl(e.target)) return;
    startDrag(e.clientX, e.clientY);
  });
  $('__wp_hdr').addEventListener(
    'touchstart',
    (e) => {
      if (isCtrl(e.target)) return;
      const t = e.touches[0];
      if (t) startDrag(t.clientX, t.clientY);
    },
    { passive: true }
  );

  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('mouseup', endDrag);
  window.addEventListener('touchmove', onTouchMove, { passive: true });
  window.addEventListener('touchend', endDrag);

  const pickStyles = {
    BIG:   { fg: '#34d399', bg: 'rgba(16,185,129,0.16)', bd: '#10b981' },
    SMALL: { fg: '#38bdf8', bg: 'rgba(56,189,248,0.16)', bd: '#0ea5e9' },
    WAIT:  { fg: '#94a3b8', bg: 'rgba(30,41,59,0.55)',   bd: '#334155' },
  };

  const tierStyles = {
    ULTRA_SNIPER: { txt: 'ULTRA 60+',  fg: '#fde047', bg: 'rgba(234,179,8,0.24)' },
    SNIPER_60:    { txt: 'SNIPER 60+', fg: '#f472b6', bg: 'rgba(236,72,153,0.22)' },
    STRONG_55:    { txt: 'STRONG 55+', fg: '#38bdf8', bg: 'rgba(56,189,248,0.2)' },
    SPLIT:        { txt: 'SPLIT',      fg: '#fb923c', bg: 'rgba(251,146,60,0.18)' },
    BASE:         { txt: 'BASE',       fg: '#cbd5e1', bg: '#1e293b' },
  };

  let lastTsMs = 0;

  function renderData(d) {
    if (!d || !d.ready || !d.prediction) {
      $('__wp_dot').style.background = '#f59e0b';
      $('__wp_sc').textContent = 'Warming up V3 models...';
      return;
    }

    const p = d.prediction;
    const isActionable = p.tier === 'ULTRA_SNIPER' || p.tier === 'SNIPER_60' || p.tier === 'STRONG_55';
    const showSkip = sniperOnly && !isActionable;
    const displayPick = showSkip ? 'SKIP' : p.pick;
    const st = showSkip ? pickStyles.WAIT : (pickStyles[p.pick] || pickStyles.WAIT);
    const ts = tierStyles[p.tier] || tierStyles.BASE;

    $('__wp_dot').style.background = '#22c55e';
    $('__wp_iss').textContent = 'Next #' + String(d.next_issue || '').slice(-5);
    $('__wp_tier').textContent = ts.txt;
    $('__wp_tier').style.color = ts.fg;
    $('__wp_tier').style.background = ts.bg;

    $('__wp_main').style.background = st.bg;
    $('__wp_main').style.borderColor = st.bd;
    $('__wp_pick').textContent = displayPick;
    $('__wp_pick').style.color = st.fg;
    $('__wp_str').textContent = showSkip
      ? `Filtered (${p.pick} ${p.agree}%)`
      : `Agree: ${p.agree}% · ${p.total_big_votes}B / ${p.total_small_votes}S`;

    const c360 = p.c360 || {};
    const c720 = p.c720 || {};

    $('__wp_c360').textContent = `${c360.pick || '--'} (${c360.agree || 0}%)`;
    $('__wp_c360').style.color = c360.pick === 'BIG' ? '#34d399' : '#38bdf8';
    $('__wp_c360v').textContent = `${c360.big_votes || 0}B / ${c360.small_votes || 0}S`;

    $('__wp_c720').textContent = `${c720.pick || '--'} (${c720.agree || 0}%)`;
    $('__wp_c720').style.color = c720.pick === 'BIG' ? '#34d399' : '#38bdf8';
    $('__wp_c720v').textContent = `${c720.big_votes || 0}B / ${c720.small_votes || 0}S`;

    // Last 5 pills with Violet gradient highlight on 0 and 5
    const last5 = (d.last_5 || [])
      .map((n) => {
        let bg = n % 2 === 0 ? '#7f1d1d' : '#14532d';
        if (n === 0) bg = 'linear-gradient(135deg,#7f1d1d 50%,#6d28d9 50%)';
        if (n === 5) bg = 'linear-gradient(135deg,#14532d 50%,#6d28d9 50%)';
        return `<span style="padding:2px 6px;border-radius:6px;background:${bg};color:#fff;font-weight:700">${n}${n >= 5 ? 'B' : 'S'}</span>`;
      })
      .join('');
    $('__wp_last').innerHTML = last5;

    // Latest resolved verdict
    const rv = d.recent_verdicts || [];
    if (rv.length > 0) {
      const lv = rv[rv.length - 1];
      const badge = lv.hit ? '<span style="color:#4ade80;font-weight:700">WIN</span>' : '<span style="color:#f87171;font-weight:700">LOSS</span>';
      $('__wp_verdict').innerHTML = `Last #${String(lv.issue).slice(-5)}: ${lv.actual}${lv.actual_size === 'BIG' ? 'B' : 'S'} · Pred ${lv.pred} → ${badge}`;
    } else {
      $('__wp_verdict').textContent = 'Waiting for 1st resolved round...';
    }

    const sb = d.scoreboard || {};
    const allTxt = sb.all_total ? `${sb.all_wins}/${sb.all_total} (${sb.all_win_pct}%)` : '0/0';
    const snpTxt = sb.sniper_total ? `${sb.sniper_wins}/${sb.sniper_total} (${sb.sniper_win_pct}%)` : '0/0';
    $('__wp_sc').textContent = `ALL: ${allTxt} | SNP60: ${snpTxt}`;

    const s360 = sb.c360_total ? `${sb.c360_win_pct}%` : '--';
    const s720 = sb.c720_total ? `${sb.c720_win_pct}%` : '--';
    const s55  = sb.strong_total ? `${sb.strong_wins}/${sb.strong_total} (${sb.strong_win_pct}%)` : '0/0';
    $('__wp_sc2').textContent = `360: ${s360} · 720: ${s720} · 55+: ${s55}`;

    if (d.last_timestamp_ms) lastTsMs = d.last_timestamp_ms;
  }

  async function pull() {
    try {
      const sep = API.includes('?') ? '&' : '?';
      const url = KEY
        ? `${API}${sep}key=${encodeURIComponent(KEY)}&_t=${Date.now()}`
        : `${API}${sep}_t=${Date.now()}`;

      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const d = await res.json();
      lastData = d;
      renderData(d);
    } catch (err) {
      $('__wp_dot').style.background = '#ef4444';
      $('__wp_sc').textContent = 'Offline / CSP: ' + (err && err.message ? err.message : 'err');
    }
  }

  const tickTmr = setInterval(() => {
    if (!lastTsMs) return;
    const elapsed = Math.floor((Date.now() - lastTsMs) / 1000);
    const left = Math.max(0, 30 - (elapsed % 30));
    $('__wp_tmr').textContent = left + 's';
  }, 1000);

  const pollTmr = setInterval(pull, 3500);
  pull();

  window.__wingoStop = () => {
    clearInterval(pollTmr);
    clearInterval(tickTmr);
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', endDrag);
    window.removeEventListener('touchmove', onTouchMove);
    window.removeEventListener('touchend', endDrag);
  };

  $('__wp_cls').onclick = () => {
    window.__wingoStop();
    box.remove();
  };
})();
