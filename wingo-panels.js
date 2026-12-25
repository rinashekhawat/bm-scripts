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
    'width:228px',
    'background:rgba(13,17,23,0.95)',
    'color:#e6edf3',
    'border:1px solid rgba(255,255,255,0.14)',
    'border-radius:12px',
    'box-shadow:0 10px 28px rgba(0,0,0,0.55)',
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
        <span>WINGO V2 AI</span>
      </div>
      <div style="display:flex;gap:8px;align-items:center">
        <span id="__wp_tmr" style="font-size:10px;color:#94a3b8;font-variant-numeric:tabular-nums">--s</span>
        <span id="__wp_min" style="cursor:pointer;padding:0 3px;color:#94a3b8;font-weight:700">-</span>
        <span id="__wp_cls" style="cursor:pointer;padding:0 3px;color:#f87171;font-weight:700">&times;</span>
      </div>
    </div>
    <div id="__wp_body" style="padding:10px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;font-size:10px;color:#94a3b8">
        <span id="__wp_iss">Issue: ---</span>
        <span id="__wp_tier" style="padding:1px 6px;border-radius:99px;background:#1e293b;color:#cbd5e1;font-weight:700">SYNCING</span>
      </div>
      <div id="__wp_main" style="text-align:center;padding:9px 6px;border-radius:9px;background:#161b22;border:1px solid rgba(255,255,255,0.08);margin-bottom:8px">
        <div id="__wp_pick" style="font-size:21px;font-weight:800;letter-spacing:1px">WAIT</div>
        <div id="__wp_str" style="font-size:11px;color:#94a3b8;margin-top:2px">Strength: --%</div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;font-size:11px">
        <div style="background:rgba(255,255,255,0.04);padding:5px 7px;border-radius:7px;text-align:center">
          <div style="font-size:9px;color:#94a3b8">SIZE</div>
          <div id="__wp_sz" style="font-weight:700">--</div>
        </div>
        <div style="background:rgba(255,255,255,0.04);padding:5px 7px;border-radius:7px;text-align:center">
          <div style="font-size:9px;color:#94a3b8">COLOR</div>
          <div id="__wp_cl" style="font-weight:700">--</div>
        </div>
      </div>
      <div id="__wp_last" style="display:flex;gap:4px;justify-content:center;margin-bottom:7px;font-size:10px"></div>
      <div id="__wp_sc" style="font-size:10px;color:#94a3b8;text-align:center;border-top:1px solid rgba(255,255,255,0.08);padding-top:6px">Score: 0/0 | Connecting...</div>
    </div>
  `;

  document.body.appendChild(box);

  const $ = (id) => document.getElementById(id);

  let minimized = false;
  $('__wp_min').onclick = () => {
    minimized = !minimized;
    $('__wp_body').style.display = minimized ? 'none' : 'block';
    $('__wp_min').textContent = minimized ? '+' : '-';
  };

  // Dragging (mouse + mobile touch)
  let dragging = false;
  let ox = 0;
  let oy = 0;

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
    if (e.target.id === '__wp_min' || e.target.id === '__wp_cls') return;
    startDrag(e.clientX, e.clientY);
  });
  $('__wp_hdr').addEventListener(
    'touchstart',
    (e) => {
      if (e.target.id === '__wp_min' || e.target.id === '__wp_cls') return;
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
    RED:   { fg: '#f87171', bg: 'rgba(239,68,68,0.16)',  bd: '#ef4444' },
    GREEN: { fg: '#4ade80', bg: 'rgba(34,197,94,0.16)',  bd: '#22c55e' },
  };

  const tierStyles = {
    ULTRA_SNIPER: { fg: '#fde047', bg: 'rgba(234,179,8,0.22)' },
    HIGH:         { fg: '#f472b6', bg: 'rgba(236,72,153,0.2)' },
    STRONG:       { fg: '#38bdf8', bg: 'rgba(56,189,248,0.2)' },
    BASE:         { fg: '#cbd5e1', bg: '#1e293b' },
  };

  let lastTsMs = 0;

  async function pull() {
    try {
      const sep = API.includes('?') ? '&' : '?';
      const url = KEY
        ? `${API}${sep}key=${encodeURIComponent(KEY)}&_t=${Date.now()}`
        : `${API}${sep}_t=${Date.now()}`;

      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const d = await res.json();

      if (!d || !d.ready || !d.prediction) {
        $('__wp_dot').style.background = '#f59e0b';
        $('__wp_sc').textContent = 'Warming up server...';
        return;
      }

      const p = d.prediction;
      const st = pickStyles[p.best_of_4] || { fg: '#fff', bg: '#161b22', bd: '#334155' };
      const ts = tierStyles[p.tier] || tierStyles.BASE;

      $('__wp_dot').style.background = '#22c55e';
      $('__wp_iss').textContent = 'Next #' + String(d.next_issue || '').slice(-5);
      $('__wp_tier').textContent = p.tier.replace('_', ' ');
      $('__wp_tier').style.color = ts.fg;
      $('__wp_tier').style.background = ts.bg;

      $('__wp_main').style.background = st.bg;
      $('__wp_main').style.borderColor = st.bd;
      $('__wp_pick').textContent = p.best_of_4;
      $('__wp_pick').style.color = st.fg;
      $('__wp_str').textContent = 'Strength: ' + p.strength + '%';

      $('__wp_sz').textContent = p.size_pick + ' (' + p.size_strength + '%)';
      $('__wp_sz').style.color = p.size_pick === 'BIG' ? '#34d399' : '#38bdf8';
      $('__wp_cl').textContent = p.color_pick + ' (' + p.color_strength + '%)';
      $('__wp_cl').style.color = p.color_pick === 'RED' ? '#f87171' : '#4ade80';

      const last5 = (d.last_5 || [])
        .map((n) => {
          const bg = n % 2 === 0 ? '#7f1d1d' : '#14532d';
          return `<span style="padding:2px 6px;border-radius:6px;background:${bg};color:#fff;font-weight:700">${n}${n >= 5 ? 'B' : 'S'}</span>`;
        })
        .join('');
      $('__wp_last').innerHTML = last5;

      const sb = d.scoreboard || {};
      const b4 = sb.best4_total ? `${sb.best4_wins}/${sb.best4_total} (${sb.best4_win_pct}%)` : '0/0';
      const sz = sb.size_total ? `${sb.size_wins}/${sb.size_total} (${sb.size_win_pct}%)` : '0/0';
      $('__wp_sc').textContent = `B4: ${b4} | SZ: ${sz}`;

      if (d.last_timestamp_ms) lastTsMs = d.last_timestamp_ms;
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
