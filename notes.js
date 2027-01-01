(function () {
  if (document.getElementById('sn-card')) return;

  var K = 'sn_notes';
  var s = location.href;
  var h = location.hostname;
  var lock = false; // Same site ke doosre pages bhi block karne hon toh true kar dein
  var safe = s;
  var n = [];
  var last = '';
  var lt = 0;
  var title = document.title;
  var ci = 0;

  window.stop();
  var tid = setTimeout(function () {}, 0);
  while (tid--) {
    clearTimeout(tid);
    clearInterval(tid);
  }

  document.documentElement.className = '';
  document.documentElement.style.cssText = 'margin:0;padding:0;width:100%;height:100%;overflow:hidden;';

  if (!document.head) {
    document.documentElement.insertBefore(document.createElement('head'), document.body);
  }
  document.head.innerHTML = '';

  var mc = document.createElement('meta');
  mc.setAttribute('charset', 'utf-8');
  document.head.appendChild(mc);

  var mv = document.createElement('meta');
  mv.name = 'viewport';
  mv.content = 'width=device-width,initial-scale=1';
  document.head.appendChild(mv);

  var mt = document.createElement('title');
  mt.textContent = title;
  document.head.appendChild(mt);

  if (!document.body) {
    document.documentElement.appendChild(document.createElement('body'));
  }
  document.body.className = '';
  document.body.innerHTML = '';
  document.body.style.cssText = 'margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:#fff;';

  var f = document.createElement('iframe');
  f.src = s;
  f.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;border:0;display:block;';
  f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-modals');
  f.setAttribute('allow', 'clipboard-write; clipboard-read');
  document.body.appendChild(f);

  function load() {
    try {
      var r = JSON.parse(localStorage.getItem(K) || '[]');
      n = Array.isArray(r) ? r : [];
    } catch (x) {
      n = [];
    }
  }

  function save() {
    try {
      localStorage.setItem(K, JSON.stringify(n));
    } catch (x) {}
  }

  var c = document.createElement('div');
  c.id = 'sn-card';
  c.style.cssText =
    'position:fixed;bottom:16px;right:16px;width:240px;max-width:calc(100vw - 24px);' +
    'background:#fff9c4;color:#222;border:1px solid #e6d36b;border-radius:8px;' +
    'box-shadow:0 4px 12px rgba(0,0,0,0.2);font:13px/1.4 sans-serif;z-index:2147483647;overflow:hidden;';

  var hd = document.createElement('div');
  hd.style.cssText =
    'display:flex;justify-content:space-between;align-items:center;gap:4px;' +
    'padding:6px 8px;background:#f7e883;font-weight:600;';

  var t = document.createElement('span');
  var g = document.createElement('div');
  g.style.cssText = 'display:flex;gap:4px;';

  var cl = document.createElement('button');
  cl.textContent = 'Clear';
  cl.style.cssText =
    'background:transparent;color:#444;border:1px solid #c9b54a;border-radius:4px;' +
    'padding:3px 6px;font-size:11px;cursor:pointer;';
  cl.onclick = function () {
    n = [];
    save();
    render();
  };

  var b = document.createElement('button');
  b.textContent = 'Download .txt';
  b.style.cssText =
    'background:#222;color:#fff;border:none;border-radius:4px;' +
    'padding:3px 7px;font-size:11px;cursor:pointer;';
  b.onclick = function () {
    load();
    if (!n.length) return;
    var bl = new Blob([n.join('\n')], { type: 'text/plain' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(bl);
    a.download = 'notes.txt';
    a.click();
    setTimeout(function () {
      URL.revokeObjectURL(a.href);
    }, 1000);
  };

  g.appendChild(cl);
  g.appendChild(b);
  hd.appendChild(t);
  hd.appendChild(g);

  var l = document.createElement('div');
  l.style.cssText = 'max-height:180px;overflow-y:auto;padding:6px 8px;';

  c.appendChild(hd);
  c.appendChild(l);
  document.body.appendChild(c);

  function render() {
    l.textContent = '';
    for (var i = 0; i < n.length; i++) {
      var d = document.createElement('div');
      d.textContent = n[i];
      d.style.cssText =
        'padding:3px 0;border-bottom:1px solid #ead97a;white-space:nowrap;' +
        'overflow:hidden;text-overflow:ellipsis;';
      l.appendChild(d);
    }
    l.scrollTop = l.scrollHeight;
    t.textContent = 'Notes (' + n.length + ')';
  }

  function add(v) {
    v = String(v == null ? '' : v).replace(/\s*\r?\n\s*/g, ' ').trim();
    var now = Date.now();
    if (!v || (v === last && now - lt < 300)) return;
    last = v;
    lt = now;
    load();
    n.push(v);
    save();
    render();
  }

  function back(u) {
    f.src = 'about:blank';
    setTimeout(function () {
      f.src = u;
    }, 30);
  }

  function parseUrl(u, base) {
    try {
      return new URL(u, base);
    } catch (x) {
      return null;
    }
  }

  function cleanAds(w, d) {
    try {
      var vw = w.innerWidth || 0;
      var vh = w.innerHeight || 0;
      if (!vw || !vh) return;
      var els = d.querySelectorAll('a,div,ins,section,aside,iframe');
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        if (!el || el === d.body || el === d.documentElement) continue;
        var st = w.getComputedStyle(el);
        if (st.position !== 'fixed' && st.position !== 'absolute') continue;
        if (st.pointerEvents === 'none' || st.display === 'none' || st.visibility === 'hidden') continue;
        var r = el.getBoundingClientRect();
        if (r.width < vw * 0.6 || r.height < vh * 0.6) continue;
        var bg = st.backgroundColor;
        var trans = !bg || bg === 'transparent' || bg === 'rgba(0, 0, 0, 0)' || parseFloat(st.opacity) < 0.1;
        var p = el.tagName === 'IFRAME' && el.src ? parseUrl(el.src, w.location.href) : null;
        var isExtA = el.tagName === 'A' && el.hostname && el.hostname !== h;
        var isExtIf = el.tagName === 'IFRAME' && ((p && p.hostname !== h) || parseFloat(st.opacity) < 0.1);
        var txt = (el.innerText || '').trim();
        var isBlank = trans && !txt && !el.querySelector('img,video,canvas,input,textarea,svg');
        if (isExtA || isExtIf || isBlank) {
          el.style.setProperty('pointer-events', 'none', 'important');
          el.style.setProperty('display', 'none', 'important');
        }
      }
    } catch (x) {}
  }

  function hook(w, d) {
    if (ci) {
      clearInterval(ci);
      ci = 0;
    }

    try {
      w.open = function (u) {
        if (!u) return null;
        var p = parseUrl(u, w.location.href);
        if (p && (p.protocol === 'http:' || p.protocol === 'https:') && p.hostname === h && (!lock || p.href === s)) {
          w.location.href = p.href;
          return w;
        }
        return null;
      };
    } catch (x) {}

    d.addEventListener(
      'click',
      function (e) {
        var el = e.target;
        var a = el && el.closest ? el.closest('a[href]') : null;
        if (!a) return;
        var p = parseUrl(a.getAttribute('href'), w.location.href);
        if (!p) return;
        if (p.protocol === 'http:' || p.protocol === 'https:') {
          if (p.hostname !== h || (lock && p.href !== s)) {
            e.preventDefault();
            e.stopImmediatePropagation();
            return;
          }
          if (a.target !== '_self') a.target = '_self';
        }
      },
      true
    );

    d.addEventListener(
      'submit',
      function (e) {
        var fm = e.target;
        if (!fm || fm.tagName !== 'FORM') return;
        var p = parseUrl(fm.getAttribute('action') || w.location.href, w.location.href);
        if (p && (p.protocol === 'http:' || p.protocol === 'https:') && (p.hostname !== h || (lock && p.href !== s))) {
          e.preventDefault();
          e.stopImmediatePropagation();
          return;
        }
        if (fm.target !== '_self') fm.target = '_self';
      },
      true
    );

    d.addEventListener(
      'copy',
      function () {
        var e = d.activeElement;
        var v =
          e && (e.tagName === 'INPUT' || e.tagName === 'TEXTAREA') && typeof e.selectionStart === 'number'
            ? e.value.slice(e.selectionStart, e.selectionEnd)
            : w.getSelection
              ? w.getSelection().toString()
              : '';
        add(v);
      },
      true
    );

    try {
      if (w.navigator && w.navigator.clipboard && w.navigator.clipboard.writeText) {
        var o = w.navigator.clipboard.writeText.bind(w.navigator.clipboard);
        w.navigator.clipboard.writeText = function (v) {
          add(v);
          return o(v);
        };
      }
    } catch (x) {}

    cleanAds(w, d);
    setTimeout(function () {
      cleanAds(w, d);
    }, 700);
    ci = setInterval(function () {
      cleanAds(w, d);
    }, 2000);
  }

  f.onload = function () {
    try {
      var w = f.contentWindow;
      var d = f.contentDocument;
      var u = w.location.href;
      if (u === 'about:blank') return;
      if (lock && u !== s) {
        back(s);
        return;
      }
      safe = u;
      hook(w, d);
    } catch (x) {
      back(safe);
    }
  };

  load();
  render();

  window.addEventListener('storage', function (e) {
    if (e.key === K) {
      load();
      render();
    }
  });
})();
