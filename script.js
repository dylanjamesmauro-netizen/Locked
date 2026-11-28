function safeGet(key) {
  try { return localStorage.getItem(key); } catch (e) { return null; }
}

function drawRoundedBox(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fill();
}

function makeLockedPNG() {
  var t = safeGet('siteTheme') || 'theme-purple-black';
  var bgMap = {
    'theme-black-white': '#ffffff',
    'theme-blue-black': '#1d4ed8',
    'theme-green-black': '#059669',
    'theme-purple-black': '#6d28d9',
    'theme-purple-blue': '#4f46e5'
  };
  var isLightBg = (t === 'theme-black-white');
  var canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  var ctx = canvas.getContext('2d');
  ctx.fillStyle = bgMap[t] || '#6d28d9';
  drawRoundedBox(ctx, 0, 0, 64, 64, 16);
  ctx.fillStyle = isLightBg ? 'rgba(5, 5, 5, 0.55)' : 'rgba(255, 255, 255, 0.65)';
  drawRoundedBox(ctx, 29, 11, 24, 32, 6);
  ctx.fillStyle = isLightBg ? '#050505' : '#ffffff';
  drawRoundedBox(ctx, 11, 16, 24, 32, 6);
  return canvas.toDataURL('image/png');
}

function makeCleverPNG() {
  var canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  var ctx = canvas.getContext('2d');
  ctx.fillStyle = '#2f6fed';
  ctx.fillRect(0, 0, 64, 64);
  ctx.fillStyle = 'white';
  ctx.font = 'bold 48px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('C', 32, 35);
  return canvas.toDataURL('image/png');
}
function launchAboutBlank() {
  var title = safeGet('siteTitle') || safeGet('customBrandName') || 'Locked';
  var icon = safeGet('siteIcon') || makeLockedPNG();
  var homeUrl = new URL('index.html', location.href).href;
  var win = window.open('about:blank', '_blank');
  if (!win) return false;
  var doc = win.document;
  doc.title = title;
  var link = doc.createElement('link');
  link.rel = 'icon';
  link.type = 'image/png';
  link.href = icon;
  doc.head.appendChild(link);
  doc.body.style.margin = '0';
  doc.body.style.overflow = 'hidden';
  doc.body.style.background = 'black';
  var iframe = doc.createElement('iframe');
  iframe.src = homeUrl;
  iframe.style.cssText = 'border:none;width:100vw;height:100vh;';
  doc.body.appendChild(iframe);
  var redirectTarget = ['https:', '', 'clever.com'].join('/');
  location.replace(redirectTarget);
  return true;
}

var autoBlank = safeGet('autoBlank') === 'true';
if (autoBlank && window.self === window.top) {
  launchAboutBlank();
}

function applyCloak() {
  var defaultTitle = safeGet('customBrandName') || 'Locked';
  var savedTitle = safeGet('siteTitle') || defaultTitle;
  var savedIcon = safeGet('siteIcon') || makeLockedPNG();
  document.title = savedTitle;
  try {
    if (window.top && window.top.document) {
      window.top.document.title = savedTitle;
    }
  } catch (e) {}
  [document, window.top ? window.top.document : null].forEach(function(d) {
    if (!d) return;
    try {
      d.querySelectorAll("link[rel*='icon']").forEach(function(el) { el.remove(); });
      var newLink = d.createElement('link');
      newLink.id = 'favicon';
      newLink.rel = 'icon';
      newLink.type = 'image/png';
      newLink.href = savedIcon;
      d.head.appendChild(newLink);
    } catch (e) {}
  });
}
function applyGlow() {
  var glowOn = safeGet('siteGlow') !== 'false';
  document.body.classList.toggle('no-glow', !glowOn);
}

function applyHoverTransforms() {
  var hoverOn = safeGet('hoverTransforms') !== 'false';
  document.body.classList.toggle('no-hover-transform', !hoverOn);
}

function applyBgAnimation() {
  var animOn = safeGet('bgAnimation') !== 'false';
  document.body.classList.toggle('no-bg-anim', !animOn);
}

function applyTheme() {
  var savedTheme = safeGet('siteTheme') || 'theme-purple-black';
  document.body.className = savedTheme;
  applyGlow();
  applyHoverTransforms();
  applyBgAnimation();
  applyCloak();
}

function applyCustomBrand() {
  var customName = safeGet('customBrandName');
  if (customName) {
    document.querySelectorAll('.brand-name').forEach(function(el) {
      el.innerText = customName;
    });
  }
}

function initMouseTracking() {
  var glow = document.getElementById('mouse-highlight');
  if (!glow) {
    glow = document.createElement('div');
    glow.id = 'mouse-highlight';
    document.body.appendChild(glow);
  }
  var enabled = safeGet('mouseTracking') !== 'false';
  glow.style.display = enabled ? 'block' : 'none';
  if (!window._mouseTrackerBound) {
    window._mouseTrackerBound = true;
    document.addEventListener('mousemove', function(e) {
      var el = document.getElementById('mouse-highlight');
      if (!el || safeGet('mouseTracking') === 'false') return;
      el.style.left = e.clientX + 'px';
      el.style.top = e.clientY + 'px';
      el.style.opacity = '1';
    });
    document.addEventListener('mouseleave', function() {
      var el = document.getElementById('mouse-highlight');
      if (el) el.style.opacity = '0';
    });
  }
}
applyTheme();
applyCustomBrand();
initMouseTracking();

function filterGames() {
  var searchInput = document.getElementById('search');
  if (!searchInput) return;
  var text = searchInput.value.toLowerCase();
  document.querySelectorAll('.game').forEach(function(g) {
    g.style.display = g.innerText.toLowerCase().includes(text) ? 'block' : 'none';
  });
}

var query = new URLSearchParams(location.search).get('q');
if (query && document.getElementById('search')) {
  document.getElementById('search').value = query;
  filterGames();
}

var _pCanvas = null, _pAnim = null, _pDots = [];
function applyParticles() {
  var enabled = safeGet('siteParticles') !== 'false';
  if (!enabled) {
    if (_pAnim) cancelAnimationFrame(_pAnim);
    _pAnim = null;
    if (_pCanvas) { _pCanvas.remove(); _pCanvas = null; }
    return;
  }
  if (_pCanvas || !document.body) return;
  _pCanvas = document.createElement('canvas');
  _pCanvas.id = 'locked-bg-particles';
  _pCanvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:0;';
  document.body.prepend(_pCanvas);
  var ctx = _pCanvas.getContext('2d');
  function resize() {
    if (!_pCanvas) return;
    _pCanvas.width = window.innerWidth;
    _pCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();
  _pDots = [];
  for (var i = 0; i < 95; i++) {
    _pDots.push({
      x: Math.random() * _pCanvas.width,
      y: Math.random() * _pCanvas.height,
      r: 0.9 + Math.random() * 2.1,
      vy: 0.25 + Math.random() * 0.55,
      vx: (Math.random() - 0.5) * 0.2,
      a: 0.25 + Math.random() * 0.65
    });
  }
  function tick() {
    if (!_pCanvas) return;
    ctx.clearRect(0, 0, _pCanvas.width, _pCanvas.height);
    for (var i = 0; i < _pDots.length; i++) {
      var d = _pDots[i];
      d.y -= d.vy; d.x += d.vx;
      if (d.y < -5) { d.y = _pCanvas.height + 5; d.x = Math.random() * _pCanvas.width; }
      if (d.x < 0) d.x = _pCanvas.width;
      if (d.x > _pCanvas.width) d.x = 0;
      ctx.fillStyle = 'rgba(255,255,255,' + d.a + ')';
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 6.283); ctx.fill();
    }
    _pAnim = requestAnimationFrame(tick);
  }
  tick();
}
window.setParticlesEnabled = function(enabled) {
  try { localStorage.setItem('siteParticles', enabled ? 'true' : 'false'); } catch (e) {}
  applyParticles();
};
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', applyParticles);
} else {
  applyParticles();
}
function makeDisguisePNG(id) {
  if (id === 'clever') return makeCleverPNG();
  var c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  var g = c.getContext('2d');
  if (id === 'classroom') {
    g.fillStyle = '#f4b400'; drawRoundedBox(g, 2, 6, 60, 52, 8);
    g.fillStyle = '#0f9d58'; drawRoundedBox(g, 7, 11, 50, 42, 4);
    g.fillStyle = '#fff'; g.beginPath(); g.arc(32, 27, 6, 0, 6.28); g.fill();
    g.fillRect(21, 36, 22, 10);
  } else if (id === 'canvas') {
    g.fillStyle = '#fff'; drawRoundedBox(g, 2, 2, 60, 60, 14);
    g.strokeStyle = '#e72429'; g.lineWidth = 8;
    g.beginPath(); g.arc(32, 32, 18, 0, 6.28); g.stroke();
  } else if (id === 'khan') {
    g.fillStyle = '#14bf96'; drawRoundedBox(g, 4, 4, 56, 56, 16);
    g.fillStyle = '#fff'; g.font = 'bold 38px Arial,sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('K', 32, 35);
  } else if (id === 'iready') {
    g.fillStyle = '#0073cf'; drawRoundedBox(g, 4, 4, 56, 56, 14);
    g.fillStyle = '#f59e0b'; drawRoundedBox(g, 14, 14, 36, 36, 8);
    g.fillStyle = '#fff'; g.font = 'bold 24px Arial,sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('iR', 32, 34);
  } else if (id === 'docs') {
    g.fillStyle = '#4285f4'; drawRoundedBox(g, 10, 4, 44, 56, 8);
    g.fillStyle = '#fff'; g.fillRect(18, 22, 28, 4); g.fillRect(18, 31, 28, 4); g.fillRect(18, 40, 20, 4);
  } else if (id === 'drive') {
    g.fillStyle = '#fff'; drawRoundedBox(g, 4, 4, 56, 56, 14);
    g.fillStyle = '#0f9d58'; g.beginPath(); g.moveTo(32, 12); g.lineTo(14, 44); g.lineTo(24, 44); g.fill();
    g.fillStyle = '#f4b400'; g.beginPath(); g.moveTo(32, 12); g.lineTo(50, 44); g.lineTo(40, 44); g.fill();
    g.fillStyle = '#4285f4'; g.fillRect(14, 44, 36, 9);
  } else if (id === 'slides') {
    g.fillStyle = '#f4b400'; drawRoundedBox(g, 10, 4, 44, 56, 8);
    g.strokeStyle = '#fff'; g.lineWidth = 4; g.strokeRect(18, 22, 28, 20);
  } else if (id === 'google') {
    g.fillStyle = '#fff'; drawRoundedBox(g, 4, 4, 56, 56, 28);
    g.fillStyle = '#4285f4'; g.font = 'bold 42px Arial,sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('G', 32, 35);
  } else if (id === 'schoology') {
    g.fillStyle = '#0077c8'; drawRoundedBox(g, 4, 4, 56, 56, 28);
    g.fillStyle = '#fff'; g.font = 'bold 40px Arial,sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('S', 32, 35);
  } else if (id === 'deltamath') {
    g.fillStyle = '#1e293b'; drawRoundedBox(g, 4, 4, 56, 56, 14);
    g.fillStyle = '#38bdf8'; g.font = 'bold 28px Arial,sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ΔM', 32, 35);
  }
  return c.toDataURL('image/png');
}
(function injectAllTabDisguises() {
  var presets = {
    clever: { label: 'Clever', title: 'Resources' },
    classroom: { label: 'Google Classroom', title: 'Home' },
    canvas: { label: 'Canvas', title: 'Dashboard' },
    khan: { label: 'Khan Academy', title: 'Dashboard | Khan Academy' },
    iready: { label: 'i-Ready', title: 'i-Ready' },
    docs: { label: 'Google Docs', title: 'Google Docs' },
    drive: { label: 'Google Drive', title: 'My Drive - Google Drive' },
    slides: { label: 'Google Slides', title: 'Google Slides' },
    google: { label: 'Google', title: 'Google' },
    schoology: { label: 'Schoology', title: 'Home | Schoology' },
    deltamath: { label: 'DeltaMath', title: 'DeltaMath' }
  };
  function forceTabFavicon(title, iconData) {
    document.title = title;
    try { if (window.top && window.top.document) window.top.document.title = title; } catch (e) {}
    [document, window.top ? window.top.document : null].forEach(function(d) {
      if (!d) return;
      try {
        d.querySelectorAll("link[rel*='icon']").forEach(function(el) { el.remove(); });
        ['shortcut icon', 'icon'].forEach(function(relType) {
          var link = d.createElement('link');
          link.rel = relType; link.type = 'image/png'; link.href = iconData;
          d.head.appendChild(link);
        });
      } catch (e) {}
    });
  }
  function setupDisguiseMenu() {
    var menu = document.querySelector('#disguise-dd .dropdown-menu');
    if (!menu) return;
    menu.style.maxHeight = '240px';
    menu.style.overflowY = 'auto';
    var items = [{ val: 'none', label: 'None', emoji: '🚫' }];
    Object.keys(presets).forEach(function(k) {
      items.push({ val: k, label: presets[k].label, icon: makeDisguisePNG(k) });
    });
    items.push({ val: 'custom', label: 'Custom', emoji: '✏️' });
    menu.innerHTML = '';
    items.forEach(function(it) {
      var div = document.createElement('div');
      div.className = 'dropdown-item';
      div.setAttribute('data-val', it.val);
      div.style.cssText = 'display:flex;align-items:center;gap:10px;';
      var media = it.icon ? '<img src="' + it.icon + '" style="width:18px;height:18px;border-radius:4px;flex-shrink:0;">' : '<span>' + it.emoji + '</span>';
      div.innerHTML = media + '<span>' + it.label + '</span>';
      div.onclick = function() {
        var lbl = document.getElementById('disguise-label');
        if (lbl) { lbl.style.cssText = 'display:flex;align-items:center;gap:8px;'; lbl.innerHTML = div.innerHTML; }
        menu.querySelectorAll('.dropdown-item').forEach(function(x) { x.classList.toggle('selected', x === div); });
        var dd = document.getElementById('disguise-dd'); if (dd) dd.classList.remove('open');
        var row = dd ? dd.closest('.row-card') : null; if (row) row.classList.remove('dropdown-row-open');
        try { localStorage.setItem('tabDisguise', it.val); } catch (e) {}
        var customRow = document.getElementById('custom-name-row');
        if (presets[it.val]) {
          if (customRow) customRow.style.display = 'none';
          var png = makeDisguisePNG(it.val);
          try { localStorage.setItem('siteTitle', presets[it.val].title); localStorage.setItem('siteIcon', png); } catch (e) {}
          forceTabFavicon(presets[it.val].title, png);
        } else if (typeof setDisguise === 'function') {
          setDisguise(it.val);
        }
      };
      menu.appendChild(div);
    });
    var saved = safeGet('tabDisguise') || 'none';
    var activeItem = menu.querySelector('.dropdown-item[data-val="' + saved + '"]');
    if (activeItem) {
      activeItem.classList.add('selected');
      var lbl = document.getElementById('disguise-label');
      if (lbl) { lbl.style.cssText = 'display:flex;align-items:center;gap:8px;'; lbl.innerHTML = activeItem.innerHTML; }
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setupDisguiseMenu);
  else setupDisguiseMenu();
})();
(function initPanicButton() {
  function setupPanicUI() {
    var panel = document.getElementById('customizing');
    if (!panel || document.getElementById('panic-key-input')) return;
    var wrap = document.createElement('div');
    wrap.className = 'subsection-divider';
    wrap.innerHTML =
      '<div class="subsection-title" style="margin-bottom:12px;">Panic Button</div>' +
      '<div style="width:100%;background:var(--row-bg);border:1px solid var(--border-color);border-radius:14px;padding:20px;display:flex;flex-direction:column;gap:16px;">' +
        '<div>' +
          '<label style="display:block;font-size:13px;font-weight:600;color:#cbd5e1;margin-bottom:8px;">Keybind</label>' +
          '<input type="text" id="panic-key-input" class="custom-input" style="width:100%;" readonly placeholder="Click and press your key combination">' +
          '<button type="button" id="panic-clear-btn" style="margin-top:10px;padding:8px 14px;border-radius:8px;border:1px solid var(--accent-light);background:rgba(139,92,246,0.14);color:#f8fafc;font-size:12px;font-weight:600;cursor:pointer;">Clear Keybind</button>' +
        '</div>' +
        '<div>' +
          '<label style="display:block;font-size:13px;font-weight:600;color:#cbd5e1;margin-bottom:8px;">Redirect URL</label>' +
          '<input type="text" id="panic-url-input" class="custom-input" style="width:100%;" placeholder="https://classroom.google.com">' +
        '</div>' +
      '</div>';
    panel.appendChild(wrap);
    var pkIn = document.getElementById('panic-key-input');
    var puIn = document.getElementById('panic-url-input');
    pkIn.value = safeGet('panicKey') || '';
    puIn.value = safeGet('panicUrl') || 'https://classroom.google.com';
    pkIn.onkeydown = function(e) {
      e.preventDefault();
      if (['Control', 'Shift', 'Alt', 'Meta'].indexOf(e.key) !== -1) return;
      var parts = [];
      if (e.ctrlKey) parts.push('Ctrl');
      if (e.shiftKey) parts.push('Shift');
      if (e.altKey) parts.push('Alt');
      var k = e.key === ' ' ? 'Space' : (e.key.length === 1 ? e.key.toUpperCase() : e.key);
      parts.push(k);
      var combo = parts.join(' + ');
      pkIn.value = combo;
      try { localStorage.setItem('panicKey', combo); } catch (err) {}
    };
    document.getElementById('panic-clear-btn').onclick = function() {
      pkIn.value = '';
      try { localStorage.removeItem('panicKey'); } catch (err) {}
    };
    puIn.oninput = function() {
      try { localStorage.setItem('panicUrl', puIn.value.trim() || 'https://classroom.google.com'); } catch (err) {}
    };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setupPanicUI);
  else setupPanicUI();
})();
document.addEventListener('keydown', function(e) {
  if (e.target && e.target.id === 'panic-key-input') return;
  var savedCombo = safeGet('panicKey');
  if (!savedCombo) return;
  var parts = [];
  if (e.ctrlKey) parts.push('Ctrl');
  if (e.shiftKey) parts.push('Shift');
  if (e.altKey) parts.push('Alt');
  var k = e.key === ' ' ? 'Space' : (e.key.length === 1 ? e.key.toUpperCase() : e.key);
  parts.push(k);
  if (parts.join(' + ') === savedCombo) {
    var target = safeGet('panicUrl') || 'https://classroom.google.com';
    if (!/^https?:\/\//i.test(target)) target = 'https://' + target;
    try { window.top.location.replace(target); } catch (err) { location.replace(target); }
  }
});
(function syncSidebarUser() {
  function upd() {
    var u = safeGet('lockedUser'), el = document.getElementById('sidebar-account-text');
    if (u && el) el.innerText = u;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', upd);
  else upd();
})();
(function injectGlobalSidebarLinks() {
  function patchSidebar() {
    var nav = document.querySelector('.nav-links');
    if (nav && !nav.querySelector('a[href="search.html"]')) {
      var ws = document.createElement('a');
      ws.href = 'search.html';
      ws.className = 'nav-item' + (location.pathname.indexOf('search.html') !== -1 ? ' active' : '');
      ws.innerHTML = '<svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>Web Search';
      var homeLink = nav.querySelector('a[href="index.html"]');
      if (homeLink && homeLink.nextSibling) nav.insertBefore(ws, homeLink.nextSibling);
      else nav.appendChild(ws);
    }
    var bot = document.querySelector('.sidebar-bottom');
    if (bot) {
      bot.style.display = 'flex';
      bot.style.flexDirection = 'column';
      bot.style.gap = '8px';
      if (!bot.querySelector('a[href="account.html"]')) {
        var acc = document.createElement('a');
        acc.href = 'account.html';
        acc.className = 'nav-item' + (location.pathname.indexOf('account.html') !== -1 ? ' active' : '');
        var u = safeGet('lockedUser');
        acc.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg><span id="sidebar-account-text">' + (u || 'Sign In') + '</span>';
        bot.insertBefore(acc, bot.firstChild);
      }
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', patchSidebar);
  else patchSidebar();
})();
(function initNavBarControls() {
  var st = document.createElement('style');
  st.textContent =
    'body.nav-side .sidebar{width:68px !important;padding:20px 11px !important;' +
    'transition:width 0.24s cubic-bezier(.4,0,.2,1),padding 0.24s ease !important;' +
    'overflow-x:hidden !important;white-space:nowrap !important;}' +
    'body.nav-side.nav-can-open .sidebar:hover{width:230px !important;padding:20px 14px !important;}' +
    'body.nav-side .sidebar .brand{justify-content:flex-start !important;padding-left:5px !important;}' +
    'body.nav-side .sidebar .brand-logo{flex-shrink:0 !important;}' +
    'body.nav-side .sidebar .brand-name,body.nav-side .sidebar .sidebar-search,' +
    'body.nav-side .sidebar .nav-item span,body.nav-side .sidebar .nav-item .nav-lbl{opacity:0;transition:opacity 0.16s ease;}' +
    'body.nav-side.nav-can-open .sidebar:hover .brand-name,body.nav-side.nav-can-open .sidebar:hover .sidebar-search,' +
    'body.nav-side.nav-can-open .sidebar:hover .nav-item span,body.nav-side.nav-can-open .sidebar:hover .nav-item .nav-lbl{opacity:1;}' +
    'body.nav-side:not(.nav-can-open) .sidebar .sidebar-search,body.nav-side .sidebar:not(:hover) .sidebar-search{pointer-events:none;padding-left:0;padding-right:0;}' +
    'body.nav-side .sidebar .nav-item{padding:11px 12px !important;gap:14px !important;justify-content:flex-start !important;}' +
    'body.nav-side .sidebar .nav-item svg{flex-shrink:0 !important;width:21px !important;height:21px !important;}' +
    'body.nav-up .sidebar,body.nav-down .sidebar{' +
      'position:fixed !important;left:50% !important;transform:translateX(-50%) !important;' +
      'width:max-content !important;max-width:94vw !important;min-height:0 !important;height:58px !important;' +
      'padding:0 16px !important;border-radius:18px !important;' +
      'background:var(--card-bg,rgba(15,14,34,0.88)) !important;' +
      'backdrop-filter:blur(16px) !important;-webkit-backdrop-filter:blur(16px) !important;' +
      'border:1.5px solid var(--border-color) !important;' +
      'box-shadow:0 10px 30px rgba(0,0,0,0.55),0 0 22px var(--accent-glow) !important;' +
      'display:flex !important;flex-direction:row !important;align-items:center !important;' +
      'justify-content:center !important;gap:6px !important;z-index:950 !important;' +
      'transition:height 0.22s ease,padding 0.22s ease !important;}' +
    'body.nav-up .sidebar{top:14px !important;}' +
    'body.nav-down .sidebar{top:auto !important;bottom:14px !important;}' +
    'body.nav-up .sidebar > div:first-child,body.nav-down .sidebar > div:first-child{display:flex !important;align-items:center !important;gap:6px !important;}' +
    'body.nav-up .sidebar .brand,body.nav-down .sidebar .brand{margin:0 !important;padding:0 8px 0 2px !important;border-right:1px solid var(--border-color) !important;}' +
    'body.nav-up .sidebar .brand-name,body.nav-down .sidebar .brand-name,' +
    'body.nav-up .sidebar .sidebar-search,body.nav-down .sidebar .sidebar-search{display:none !important;}' +
    'body.nav-up .sidebar .nav-links,body.nav-down .sidebar .nav-links,' +
    'body.nav-up .sidebar .sidebar-bottom,body.nav-down .sidebar .sidebar-bottom{display:flex !important;flex-direction:row !important;align-items:center !important;gap:6px !important;margin:0 !important;}' +
    'body.nav-up .sidebar .sidebar-bottom,body.nav-down .sidebar .sidebar-bottom{padding-left:6px !important;border-left:1px solid var(--border-color) !important;}' +
    'body.nav-up .sidebar .nav-item,body.nav-down .sidebar .nav-item{' +
      'padding:9px 12px !important;border-radius:12px !important;gap:8px !important;' +
      'flex-direction:row !important;align-items:center !important;justify-content:center !important;' +
      'transition:transform 0.18s ease,background 0.18s ease,box-shadow 0.18s ease !important;}' +
    'body.nav-up .sidebar .nav-item:hover,body.nav-down .sidebar .nav-item:hover{transform:translateY(-2px) !important;}' +
    'body.nav-up .sidebar .nav-item svg,body.nav-down .sidebar .nav-item svg{width:20px !important;height:20px !important;flex-shrink:0 !important;}' +
    'body.nav-up .sidebar .nav-item span,body.nav-down .sidebar .nav-item span,' +
    'body.nav-up .sidebar .nav-item .nav-lbl,body.nav-down .sidebar .nav-item .nav-lbl{display:none !important;font-size:13px !important;font-weight:700 !important;white-space:nowrap !important;}' +
    'body.nav-up.nav-can-open .sidebar:hover .nav-item span,body.nav-down.nav-can-open .sidebar:hover .nav-item span,' +
    'body.nav-up.nav-can-open .sidebar:hover .nav-item .nav-lbl,body.nav-down.nav-can-open .sidebar:hover .nav-item .nav-lbl{display:inline-block !important;}' +
    'body.nav-up .content{margin-left:0 !important;width:100% !important;padding-top:86px !important;}' +
    'body.nav-down .content{margin-left:0 !important;width:100% !important;padding-bottom:86px !important;}' +
    'body.nav-up .ws-shell,body.nav-down .ws-shell{height:calc(100vh - 86px) !important;}';
  document.head.appendChild(st);
    window.applyNavPreferences = function() {
    if (!document.body) return;
    var place = safeGet('navPlacement') || 'side';
    var canOpen = safeGet('navCanOpen') !== 'false';
    document.body.classList.remove('nav-side', 'nav-down', 'nav-up', 'nav-can-open');
    document.body.classList.add('nav-' + place);
    if (canOpen) document.body.classList.add('nav-can-open');
  };

  function setupNavSettings() {
    applyNavPreferences();
    document.querySelectorAll('.sidebar .nav-item').forEach(function(item) {
      Array.prototype.slice.call(item.childNodes).forEach(function(node) {
        if (node.nodeType === 3 && node.textContent.trim()) {
          var sp = document.createElement('span');
          sp.className = 'nav-lbl';
          sp.textContent = node.textContent;
          item.replaceChild(sp, node);
        }
      });
    });

    var appPanel = document.getElementById('appearance');
    if (!appPanel || document.getElementById('nav-bar-section')) return;
    var sec = document.createElement('div');
    sec.id = 'nav-bar-section';
    sec.className = 'subsection-divider';
    sec.innerHTML =
      '<div class="subsection-title">Navigation bar</div>' +
      '<div class="vertical-stack">' +
        '<div class="row-card">' +
          '<div><b>Navigation bar placement</b><br><small style="color:#94a3b8;">Choose where the navigation bar sits</small></div>' +
          '<div class="custom-dropdown" id="nav-place-dd">' +
            '<div class="dropdown-trigger" id="nav-place-trig">' +
              '<span id="nav-place-label">Side bar</span>' +
              '<svg class="dropdown-arrow" viewBox="0 0 24 24" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>' +
            '</div>' +
            '<div class="dropdown-menu">' +
              '<div class="dropdown-item" data-val="side">Side bar</div>' +
              '<div class="dropdown-item" data-val="down">Down bar</div>' +
              '<div class="dropdown-item" data-val="up">Up bar</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="row-card">' +
          '<div><b>Navigation bar opened</b><br><small style="color:#94a3b8;">Expand labels on hover (off keeps icons only)</small></div>' +
          '<label class="switch"><input type="checkbox" id="nav-open-toggle" checked><span class="slider"></span></label>' +
        '</div>' +
      '</div>';

    var perfDiv = appPanel.querySelector('.subsection-divider');
    if (perfDiv) appPanel.insertBefore(sec, perfDiv);
    else appPanel.appendChild(sec);

    var dd = document.getElementById('nav-place-dd');
    var lbl = document.getElementById('nav-place-label');
    var names = { side: 'Side bar', down: 'Down bar', up: 'Up bar' };
    var curPlace = safeGet('navPlacement') || 'side';
    lbl.innerText = names[curPlace] || 'Side bar';
    dd.querySelectorAll('.dropdown-item').forEach(function(it) {
      it.classList.toggle('selected', it.getAttribute('data-val') === curPlace);
      it.onclick = function(e) {
        e.stopPropagation();
        var v = it.getAttribute('data-val');
        lbl.innerText = names[v];
        dd.querySelectorAll('.dropdown-item').forEach(function(x) { x.classList.toggle('selected', x === it); });
        dd.classList.remove('open');
        var row = dd.closest('.row-card'); if (row) row.classList.remove('dropdown-row-open');
        try { localStorage.setItem('navPlacement', v); } catch (err) {}
        applyNavPreferences();
      };
    });
    document.getElementById('nav-place-trig').onclick = function(e) {
      if (typeof toggleDropdown === 'function') toggleDropdown('nav-place-dd', e);
    };
    var tog = document.getElementById('nav-open-toggle');
    tog.checked = safeGet('navCanOpen') !== 'false';
    tog.onchange = function() {
      try { localStorage.setItem('navCanOpen', tog.checked ? 'true' : 'false'); } catch (err) {}
      applyNavPreferences();
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setupNavSettings);
  else setupNavSettings();
})();

  function setupNavSettings() {
    applyNavPreferences();
    document.querySelectorAll('.sidebar .nav-item').forEach(function(item) {
      Array.prototype.slice.call(item.childNodes).forEach(function(node) {
        if (node.nodeType === 3 && node.textContent.trim()) {
          var sp = document.createElement('span');
          sp.className = 'nav-lbl';
          sp.textContent = node.textContent;
          item.replaceChild(sp, node);
        }
      });
    });

    var appPanel = document.getElementById('appearance');
    if (!appPanel || document.getElementById('nav-bar-section')) return;
    var sec = document.createElement('div');
    sec.id = 'nav-bar-section';
    sec.className = 'subsection-divider';
    sec.innerHTML =
      '<div class="subsection-title">Navigation bar</div>' +
      '<div class="vertical-stack">' +
        '<div class="row-card">' +
          '<div><b>Navigation bar placement</b><br><small style="color:#94a3b8;">Choose where the navigation bar sits</small></div>' +
          '<div class="custom-dropdown" id="nav-place-dd">' +
            '<div class="dropdown-trigger" id="nav-place-trig">' +
              '<span id="nav-place-label">Side bar</span>' +
              '<svg class="dropdown-arrow" viewBox="0 0 24 24" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>' +
            '</div>' +
            '<div class="dropdown-menu">' +
              '<div class="dropdown-item" data-val="side">Side bar</div>' +
              '<div class="dropdown-item" data-val="down">Down bar</div>' +
              '<div class="dropdown-item" data-val="up">Up bar</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="row-card">' +
          '<div><b>Navigation bar opened</b><br><small style="color:#94a3b8;">Expand bar on hover (off keeps it always collapsed)</small></div>' +
          '<label class="switch"><input type="checkbox" id="nav-open-toggle" checked><span class="slider"></span></label>' +
        '</div>' +
      '</div>';

    var perfDiv = appPanel.querySelector('.subsection-divider');
    if (perfDiv) appPanel.insertBefore(sec, perfDiv);
    else appPanel.appendChild(sec);

    var dd = document.getElementById('nav-place-dd');
    var lbl = document.getElementById('nav-place-label');
    var names = { side: 'Side bar', down: 'Down bar', up: 'Up bar' };
    var curPlace = safeGet('navPlacement') || 'side';
    lbl.innerText = names[curPlace] || 'Side bar';
    dd.querySelectorAll('.dropdown-item').forEach(function(it) {
      it.classList.toggle('selected', it.getAttribute('data-val') === curPlace);
      it.onclick = function(e) {
        e.stopPropagation();
        var v = it.getAttribute('data-val');
        lbl.innerText = names[v];
        dd.querySelectorAll('.dropdown-item').forEach(function(x) { x.classList.toggle('selected', x === it); });
        dd.classList.remove('open');
        var row = dd.closest('.row-card'); if (row) row.classList.remove('dropdown-row-open');
        try { localStorage.setItem('navPlacement', v); } catch (err) {}
        applyNavPreferences();
      };
    });
    document.getElementById('nav-place-trig').onclick = function(e) {
      if (typeof toggleDropdown === 'function') toggleDropdown('nav-place-dd', e);
    };
    var tog = document.getElementById('nav-open-toggle');
    tog.checked = safeGet('navCanOpen') !== 'false';
    tog.onchange = function() {
      try { localStorage.setItem('navCanOpen', tog.checked ? 'true' : 'false'); } catch (err) {}
      applyNavPreferences();
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setupNavSettings);
  else setupNavSettings();
})();
(function addSettingsCategories() {
  function applyCategories() {
    var sections = [
      { id: 'appearance', title: 'Theme', desc: 'Choose your visual style:' },
      { id: 'cloaking', title: 'Disguises', desc: 'Hide your activity from prying eyes:' },
      { id: 'customizing', title: 'Personalization', desc: 'Personalize your experience:' }
    ];
    sections.forEach(function(sec) {
      var panel = document.getElementById(sec.id);
      if (!panel || panel.getAttribute('data-cat-added') === '1') return;
      var h2 = panel.querySelector('h2');
      var sub = h2 ? h2.nextElementSibling : null;
      if (sub && sub.tagName === 'DIV' && !sub.classList.contains('vertical-stack')) {
        sub.remove();
      }
      var stack = panel.querySelector('.vertical-stack');
      if (stack) {
        var header = document.createElement('div');
        header.style.marginTop = '18px';
        header.innerHTML =
          '<div class="subsection-title">' + sec.title + '</div>' +
          '<div style="color:#94a3b8;font-size:13px;">' + sec.desc + '</div>';
        panel.insertBefore(header, stack);
        stack.style.marginTop = '12px';
      }
      panel.setAttribute('data-cat-added', '1');
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyCategories);
  } else {
    applyCategories();
  }
})();
var SUPABASE_URL = 'https://supabase.co';
var SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRybGNxY2dqaWdwc3h3YXFlbGNnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4Mjg3MDQsImV4cCI6MjExMTQwNDcwNH0.nEo36UO1Ty6wiPYazez4sQLZtUanvfB0uzjOj0tw0WQ';

function sbFetch(path, opts) {
  opts = opts || {};
  var headers = Object.assign({
    'apikey': SUPABASE_ANON,
    'Authorization': 'Bearer ' + SUPABASE_ANON,
    'Content-Type': 'application/json',
    'Prefer': 'return=representation'
  }, opts.headers || {});
  return fetch(SUPABASE_URL + '/rest/v1/' + path, Object.assign({}, opts, { headers: headers }))
    .then(function(r) { return r.ok ? r.json() : r.text().then(function(t) { throw new Error(t); }); });
}

(function checkCloudAccountStatus() {
  var u = safeGet('lockedUser');
  if (!u) return;
  sbFetch('locked_users?username=eq.' + encodeURIComponent(u.toLowerCase()) + '&select=*')
    .then(function(rows) {
      if (!rows || !rows.length) return;
      var me = rows;
      if (me.banned) {
        try { localStorage.removeItem('lockedUser'); localStorage.removeItem('lockedRole'); } catch (e) {}
        document.body.innerHTML =
          '<div style="position:fixed;inset:0;background:#05040a;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;font-family:system-ui,sans-serif;">' +
            '<div style="font-size:56px;margin-bottom:12px;">🚫</div>' +
            '<h1 style="font-size:32px;font-weight:900;color:#f87171;margin-bottom:8px;">Account Banned</h1>' +
            '<p style="color:#94a3b8;max-width:420px;margin-bottom:20px;">Your Locked account (' + me.display_name + ') has been suspended by the site owner.</p>' +
            '<button onclick="location.href=\'account.html\'" style="padding:12px 24px;border-radius:12px;border:none;background:#7c3aed;color:#fff;font-weight:800;cursor:pointer;">Back to Account</button>' +
          '</div>';
        return;
      }
      try {
        localStorage.setItem('lockedRole', me.role || 'Member');
        localStorage.setItem('lockedAvatar', me.avatar || '🎮');
      } catch (e) {}
    }).catch(function() {});
})();

