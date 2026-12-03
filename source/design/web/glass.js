/* Hub Liquid Glass runtime helpers (reference only).
   - Injects the icon sprite (Lucide-style, 24px grid, 1.75 stroke)
   - Injects the SVG lens filter used for refraction on the Full tier
   - Detects refraction support (Chromium supports url() in backdrop-filter)
   - Wires the playground controls: theme, tier, translucency, accent */
(function () {
  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9v11a1 1 0 0 0 1 1H10v-6h4v6h3.5a1 1 0 0 0 1-1V9"/>',
    devices: '<rect x="2" y="4" width="13" height="10" rx="2"/><path d="M6 18h5"/><rect x="16" y="7" width="6" height="13" rx="1.5"/>',
    tasks: '<path d="M10 6h11M10 12h11M10 18h11"/><path d="m3 6 1.5 1.5L7 5M3 12l1.5 1.5L7 11"/><circle cx="5" cy="18" r="1.5"/>',
    routines: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    settings: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    mic: '<rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5"/>',
    up: '<path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/>',
    stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="2.5"/>',
    phone: '<path d="M21 16.5v3a1.9 1.9 0 0 1-2.1 1.9A18.8 18.8 0 0 1 2.6 5.1 1.9 1.9 0 0 1 4.5 3h3a1.9 1.9 0 0 1 1.9 1.6c.1.9.4 1.8.7 2.6a1.9 1.9 0 0 1-.4 2L8.4 10.5a15 15 0 0 0 5.1 5.1l1.3-1.3a1.9 1.9 0 0 1 2-.4c.8.3 1.7.6 2.6.7a1.9 1.9 0 0 1 1.6 1.9z"/>',
    message: '<path d="M7.5 20A9 9 0 1 0 4 16.5L2.5 21.5z"/>',
    send: '<path d="M21.5 2.5 14.5 21l-3.5-8-8-3.5z"/><path d="m21.5 2.5-10.5 10.5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.5-4.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    check: '<path d="m4.5 12.5 5 5 10-11"/>',
    right: '<path d="m9 5 7 7-7 7"/>',
    left: '<path d="m15 5-7 7 7 7"/>',
    down: '<path d="m5 9 7 7 7-7"/>',
    sparkles: '<path d="M11 3.5 12.9 8.6 18 10.5l-5.1 1.9L11 17.5l-1.9-5.1L4 10.5l5.1-1.9z"/><path d="M19 3v4M17 5h4M18.5 16.5v3.5M16.75 18.25h3.5"/>',
    smartphone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18.5h2"/>',
    monitor: '<rect x="2.5" y="3.5" width="19" height="13" rx="2"/><path d="M8 21h8M12 16.5V21"/>',
    laptop: '<rect x="4" y="4.5" width="16" height="11" rx="1.5"/><path d="M2 19.5h20"/>',
    server: '<rect x="3" y="3" width="18" height="7.5" rx="2"/><rect x="3" y="13.5" width="18" height="7.5" rx="2"/><path d="M7 6.75h.01M7 17.25h.01"/>',
    cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
    key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.8-9.8M17 6l3 3M14.5 8.5l2 2"/>',
    shield: '<path d="M12 21.5s7.5-3.5 7.5-9.5V5.5L12 2.5 4.5 5.5V12c0 6 7.5 9.5 7.5 9.5z"/>',
    shieldCheck: '<path d="M12 21.5s7.5-3.5 7.5-9.5V5.5L12 2.5 4.5 5.5V12c0 6 7.5 9.5 7.5 9.5z"/><path d="m8.8 12 2.2 2.2 4.4-4.4"/>',
    lock: '<rect x="4.5" y="10.5" width="15" height="11" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
    wifi: '<path d="M2 8.8a15 15 0 0 1 20 0M5 12.4a10.5 10.5 0 0 1 14 0M8.5 15.9a5.5 5.5 0 0 1 7 0"/><path d="M12 19.5h.01"/>',
    battery: '<rect x="2" y="7" width="17" height="10" rx="2.5"/><path d="M22 11v2"/><rect x="4.5" y="9.5" width="9" height="5" rx="1" fill="currentColor" stroke="none"/>',
    play: '<path d="M7 4.5v15l12-7.5z"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    keyboard: '<rect x="2" y="5.5" width="20" height="13" rx="2"/><path d="M6 9.5h.01M10 9.5h.01M14 9.5h.01M18 9.5h.01M7 14.5h10"/>',
    clipboard: '<rect x="5.5" y="4" width="13" height="17.5" rx="2"/><path d="M9 4V3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1"/>',
    maximize: '<path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3"/>',
    navBack: '<path d="M16 5 8 12l8 7z"/>',
    navHome: '<circle cx="12" cy="12" r="6.5"/>',
    navRecents: '<rect x="6" y="6" width="12" height="12" rx="2.5"/>',
    qr: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>',
    link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
    trash: '<path d="M3.5 6h17M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6 6l1 14a1.5 1.5 0 0 0 1.5 1.5h7A1.5 1.5 0 0 0 17 20l1-14"/>',
    alert: '<path d="M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4.5M12 17h.01"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a2 2 0 0 0 3.4 0"/>',
    moon: '<path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    globe: '<circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5a14.5 14.5 0 0 1 0 19M12 2.5a14.5 14.5 0 0 0 0 19"/>',
    layers: '<path d="m12 2.5 9.5 5-9.5 5-9.5-5z"/><path d="m2.5 12 9.5 5 9.5-5M2.5 16.5l9.5 5 9.5-5"/>',
    clock: '<circle cx="12" cy="12" r="9.5"/><path d="M12 6.5V12l3.5 2"/>',
    activity: '<path d="M22 12h-4l-3 8-6-16-3 8H2"/>',
    download: '<path d="M12 3v12M6.5 10 12 15.5 17.5 10M4 20.5h16"/>',
    cloud: '<path d="M7 18.5a4.5 4.5 0 1 1 .9-8.9A6 6 0 0 1 19.5 11 3.75 3.75 0 0 1 18 18.5z"/>',
    zap: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    power: '<path d="M12 2.5v9"/><path d="M6.3 6.3a8 8 0 1 0 11.4 0"/>',
    grid: '<rect x="3" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5"/>',
    more: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
    bag: '<path d="M5 7.5h14l-1.2 12.2a1.5 1.5 0 0 1-1.5 1.3H7.7a1.5 1.5 0 0 1-1.5-1.3z"/><path d="M9 7.5V6a3 3 0 0 1 6 0v1.5"/>',
    video: '<rect x="2.5" y="6" width="13" height="12" rx="2.5"/><path d="m15.5 10.5 6-3.5v10l-6-3.5"/>',
    terminal: '<rect x="2.5" y="4" width="19" height="16" rx="2.5"/><path d="m7 9 3 3-3 3M12.5 15H17"/>',
    hand: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12M11 11V4a1.5 1.5 0 0 1 3 0v7M14 11V5.5a1.5 1.5 0 0 1 3 0V13M17 9.5a1.5 1.5 0 0 1 3 0V15a7 7 0 0 1-7 7h-1a7 7 0 0 1-5.6-2.8l-2.6-3.5a1.6 1.6 0 0 1 2.4-2.1L8 15"/>',
    copy: '<rect x="8" y="8" width="13" height="13" rx="2.5"/><path d="M16 8V5.5A2.5 2.5 0 0 0 13.5 3h-8A2.5 2.5 0 0 0 3 5.5v8A2.5 2.5 0 0 0 5.5 16H8"/>',
    refresh: '<path d="M20.5 12A8.5 8.5 0 0 1 6 18M3.5 12A8.5 8.5 0 0 1 18 6"/><path d="M18 2v4h-4M6 22v-4h4"/>',
    hd: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M7 9.5v5M10 9.5v5M7 12h3M13.5 9.5v5h1.5a2.5 2.5 0 0 0 0-5z"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1.5 14h5M9.5 8h5M17.5 16h5"/>',
    calendar: '<rect x="3" y="4.5" width="18" height="17" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>'
  };

  function sprite() {
    const syms = Object.entries(ICONS).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('');
    // lens displacement map: R = x gradient, G = y gradient, neutral 128 in the center
    const map = encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
      <defs>
        <linearGradient id="x" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="rgb(255,0,0)"/><stop offset=".14" stop-color="rgb(128,0,0)"/><stop offset=".86" stop-color="rgb(128,0,0)"/><stop offset="1" stop-color="rgb(0,0,0)"/></linearGradient>
        <linearGradient id="y" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="rgb(0,255,0)"/><stop offset=".14" stop-color="rgb(0,128,0)"/><stop offset=".86" stop-color="rgb(0,128,0)"/><stop offset="1" stop-color="rgb(0,0,0)"/></linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#x)"/>
      <rect width="200" height="200" fill="url(#y)" style="mix-blend-mode:screen"/>
    </svg>`);
    const filter = `<filter id="lg-lens" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
        <feImage href="data:image/svg+xml;utf8,${map}" x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="map"/>
        <feDisplacementMap in="SourceGraphic" in2="map" scale="28" xChannelSelector="R" yChannelSelector="G"/>
      </filter>`;
    const el = document.createElement('div');
    el.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    el.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg">${filter}${syms}</svg>`;
    document.body.prepend(el);
  }

  function detect() {
    const ua = navigator.userAgent;
    const chromium = /Chrome\//.test(ua) && !!window.chrome; // Chrome, Edge, Opera, Arc...
    if (chromium) document.documentElement.classList.add('can-refract');
  }

  function controls() {
    const root = document.documentElement;
    const q = (s) => document.querySelectorAll(s);
    q('[data-set-theme]').forEach(b => b.addEventListener('click', () => {
      root.dataset.theme = b.dataset.setTheme;
      q('[data-set-theme]').forEach(x => x.classList.toggle('on', x.dataset.setTheme === b.dataset.setTheme));
    }));
    q('[data-set-tier]').forEach(b => b.addEventListener('click', () => {
      root.dataset.tier = b.dataset.setTier;
      q('[data-set-tier]').forEach(x => x.classList.toggle('on', x.dataset.setTier === b.dataset.setTier));
    }));
    q('[data-set-accent]').forEach(b => b.addEventListener('click', () => root.style.setProperty('--accent', b.dataset.setAccent)));
    q('input[data-translucency]').forEach(r => {
      const upd = () => { root.style.setProperty('--t', r.value / 100); r.style.setProperty('--p', r.value + '%'); };
      r.addEventListener('input', upd); upd();
    });
  }

  // Shared navigation between all design pages
  const PAGES = [['index.html','Overview'],['components.html','Components'],['screens.html','Screens'],['prototype.html','Prototype'],['rules.html','Rules'],['tokens.html','Tokens'],['landing.html','Landing'],['overview.html','Site tour'],['try.html','Try']];
  function siteNav() {
    if (document.body.hasAttribute('data-no-nav')) return;
    const here = (location.pathname.split('/').pop() || 'index.html');
    const top = here === 'prototype.html';
    const nav = document.createElement('nav');
    nav.className = 'glass float sitenav';
    nav.setAttribute('aria-label', 'Design system pages');
    nav.style.cssText = `position:fixed;left:50%;transform:translateX(-50%);${top ? 'top:14px' : 'bottom:18px'};z-index:200;display:flex;gap:2px;padding:5px;border-radius:999px;`;
    nav.innerHTML = PAGES.map(([href, label]) => `<a href="${href}" style="padding:9px 14px;border-radius:999px;white-space:nowrap;font:600 13px/1 var(--font);text-decoration:none;color:${here === href ? 'var(--accent)' : 'var(--fg)'};background:${here === href ? 'var(--fill-strong)' : 'transparent'}">${label}</a>`).join('');
    nav.querySelectorAll('a').forEach(a => { if (a.getAttribute('href') === here) a.setAttribute('aria-current', 'page'); });
    document.body.appendChild(nav);
  }

  window.hubIcon = (name, cls = '') => `<svg class="i ${cls}"><use href="#i-${name}"/></svg>`;
  document.addEventListener('DOMContentLoaded', () => {
    sprite(); detect(); controls(); siteNav();
    window.HubMotion?.mount({ interactive: true });
    // expand <i data-i="name" class="..."> placeholders into sprite icons
    document.querySelectorAll('i[data-i]').forEach(n => { n.outerHTML = window.hubIcon(n.dataset.i, n.className); });
  });
})();
