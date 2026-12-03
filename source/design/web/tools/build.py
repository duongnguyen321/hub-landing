#!/usr/bin/env python3
"""Builds generated design pages from sources. Run: python3 design/web/tools/build.py
- prototype.html  <- screens.html (clickable, hash-routed app prototype)
- rules.html      <- ../../docs/design/design-rules.md
- tokens.html     <- ../tokens/tokens.json
"""
import json, re, pathlib, html
import markdown

WEB = pathlib.Path(__file__).resolve().parent.parent
DESIGN = WEB.parent

HEAD = """<!DOCTYPE html>
<html lang="en" data-theme="light" data-tier="full">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<link rel="stylesheet" href="glass.css">
<script src="glass.js"></script>
<style>{style}</style>
</head>
<body>
"""

# ---------------- prototype ----------------
src = (WEB / "screens.html").read_text()
blocks = re.split(r"\n\s*<!-- ============ ", src)[1:]
screens = []
for b in blocks:
    sid = b.split(" ", 1)[0].lower()            # s01 / d01
    m = re.search(r"<figure[^>]*>\s*(.*?)\s*<figcaption>(.*?)<span>(.*?)</span></figcaption>", b, re.S)
    if not m:
        continue
    body, title, desc = m.group(1), m.group(2).strip(), m.group(3).strip()
    screens.append((sid, title, desc, body))

def short(t):
    return re.sub(r"^\s*[SD]\d+\s*·\s*", "", html.unescape(t))

nav_items = "\n".join(
    f'<a class="r-item" href="#{sid}" data-r="{sid}"><span class="r-id">{sid.upper()}</span><span class="r-t">{html.escape(short(t))}</span></a>'
    for sid, t, d, _ in screens)
stage = "\n".join(
    f'<section class="route" id="route-{sid}" data-title="{html.escape(html.unescape(t))}" data-desc="{html.escape(html.unescape(d))}">{body}</section>'
    for sid, t, d, body in screens)

proto_style = """
body { min-height: 100vh; overflow: hidden; }
.shell { display: grid; grid-template-columns: 300px 1fr 300px; height: 100vh; }
.routes { margin: 16px; border-radius: 30px; padding: 16px 10px; overflow: auto; }
.routes h2 { font: 700 20px/1 var(--font); margin: 6px 10px 14px; display: flex; gap: 10px; align-items: center; }
.r-item { display: flex; gap: 10px; align-items: center; padding: 9px 10px; border-radius: 14px; color: var(--fg); text-decoration: none; font-size: 14px; }
.r-item:hover { background: var(--fill); }
.r-item.on { background: var(--fill-strong); color: var(--accent); font-weight: 600; }
.r-id { font: 600 11px/1 var(--mono); color: var(--fg-3); width: 30px; flex: none; }
.r-item.on .r-id { color: var(--accent); }
.stagewrap { display: grid; place-items: center; position: relative; overflow: auto; padding-top: 64px; }
.route { display: none; }
.route.on { display: block; animation: rin var(--d-normal) var(--ease); }
@keyframes rin { from { opacity: 0; transform: scale(.985); } to { opacity: 1; transform: none; } }
.route .desktop { transform: scale(var(--dk, .6)); transform-origin: center; }
.info { margin: 16px; border-radius: 30px; padding: 20px; display: flex; flex-direction: column; gap: 14px; overflow: auto; }
.info .ttl { font: 700 20px/1.2 var(--font); }
.hot [data-go], .hot .tab, .hot .press, .hot .chip, .hot .cmdbar, .hot .device .icon-btn, .hot .task, .hot .send { outline: 2px dashed color-mix(in srgb, var(--accent) 70%, transparent); outline-offset: 2px; }
[data-go], .tab, .chip { cursor: pointer; }
.flash { animation: flash .5s; }
@keyframes flash { 0%,100% { box-shadow: none; } 50% { box-shadow: 0 0 0 4px color-mix(in srgb, var(--accent) 60%, transparent); } }
.kbd { font: 600 11px/1 var(--mono); padding: 3px 6px; border-radius: 6px; background: var(--fill); }
@media (max-width: 1100px) { .shell { grid-template-columns: 1fr; } .routes, .info { display: none; } body { overflow: auto; } .stagewrap { padding: 24px 0 120px; } }
"""

proto_js = r"""
<script>
(() => {
  const MAP = {
    s01: [['.btn.tint','s02'], ['.btn:not(.tint)','s03']],
    s02: [['.btn.tint','s03'], ['.btn:not(.tint)','s02']],
    s03: [['.chip:nth-child(1)','s04'], ['.chip:nth-child(2)','s04'], ['.chip:nth-child(3)','s06'], ['.chip:nth-child(4)','s05'], ['.cmdbar','s05'], ['.task .icon-btn','s07'], ['.task','s06'], ['.card.grow','s08']],
    s04: [['.send','s07'], ['.step.ask','s05']],
    s05: [['.btn.tint','s07'], ['.btn:not(.tint)','s03']],
    s06: [['.toast .act','s07'], ['.glass.float.abs','s17']],
    s07: [['.icon-btn.glass:not(.task .icon-btn)','s03'], ['.task','s06'], ['.list .row','s14'], ['.seg span','s07']],
    s08: [['.icon-btn.tint','s09'], ['.device .icon-btn','s10']],
    s09: [['.seg span','s09']],
    s10: [['.dock .icon-btn:last-child','s08']],
    s11: [['.toolbar .icon-btn:last-child','s12'], ['.list .row','s11']],
    s12: [['.btn.plain','s11']],
    s13: [['.icon-btn.glass','s03']],
  };
  const TABS = { Home: 's03', Devices: 's08', Tasks: 's07', Routines: 's13', Settings: 's15' };
  const routes = [...document.querySelectorAll('.route')].map(r => r.id.slice(6));
  const hist = [];
  let cur = null;

  function wire() {
    for (const [sid, rules] of Object.entries(MAP)) {
      const root = document.getElementById('route-' + sid); if (!root) continue;
      for (const [sel, to] of rules) root.querySelectorAll(sel).forEach(el => { if (!el.dataset.go) el.dataset.go = to; });
    }
    document.querySelectorAll('.route .tab').forEach(t => { const label = t.textContent.trim(); if (TABS[label]) t.dataset.go = TABS[label]; });
    document.querySelectorAll('.route .toolbar .icon-btn:first-child').forEach(b => { if (!b.dataset.go) b.dataset.go = 'back'; });
  }
  function show(id, push = true) {
    if (!routes.includes(id)) id = routes[0];
    if (cur && push && cur !== id) hist.push(cur);
    cur = id;
    document.querySelectorAll('.route').forEach(r => r.classList.toggle('on', r.id === 'route-' + id));
    document.querySelectorAll('.r-item').forEach(a => a.classList.toggle('on', a.dataset.r === id));
    const r = document.getElementById('route-' + id);
    document.getElementById('i-title').textContent = r.dataset.title;
    document.getElementById('i-desc').textContent = r.dataset.desc;
    fitDesktop();
    if (location.hash.slice(1) !== id) history.replaceState(null, '', '#' + id);
  }
  function fitDesktop() {
    const w = document.querySelector('.stagewrap'); if (!w) return;
    const s = Math.min((w.clientWidth - 40) / 1280, (w.clientHeight - 40) / 800, 1);
    document.documentElement.style.setProperty('--dk', s.toFixed(3));
  }
  document.addEventListener('click', (e) => {
    const g = e.target.closest('.route [data-go]');
    if (g) { e.preventDefault(); e.stopPropagation(); const to = g.dataset.go; if (to === 'back') show(hist.pop() || 's03', false); else show(to); return; }
    const inPhone = e.target.closest('.route .phone');
    if (inPhone) { document.body.classList.add('hot'); setTimeout(() => document.body.classList.remove('hot'), 900); }
  }, true);
  window.addEventListener('hashchange', () => show(location.hash.slice(1)));
  window.addEventListener('resize', fitDesktop);
  document.addEventListener('keydown', (e) => {
    const i = routes.indexOf(cur);
    if (e.key === 'ArrowRight') show(routes[Math.min(i + 1, routes.length - 1)]);
    if (e.key === 'ArrowLeft') show(routes[Math.max(i - 1, 0)]);
    if (e.key === 'h') document.body.classList.toggle('hot');
  });
  document.getElementById('hot-toggle').addEventListener('click', () => document.body.classList.toggle('hot'));
  document.addEventListener('DOMContentLoaded', () => {});
  wire(); show(location.hash.slice(1) || 's01', false);
})();
</script>
"""

qr_js = (re.search(r"<script>\s*// deterministic QR-like pattern.*?</script>", src, re.S) or [""])[0]

proto = HEAD.format(title="Hub · Clickable Prototype", style=proto_style) + f"""
<div class="shell">
  <aside class="routes glass thick">
    <h2><div class="orb sm"></div>Prototype</h2>
    {nav_items}
  </aside>
  <main class="stagewrap aurora soft">
    {stage}
  </main>
  <aside class="info glass thick">
    <div class="t-cap fg3">CURRENT SCREEN</div>
    <div class="ttl" id="i-title"></div>
    <div class="t-sub fg2" id="i-desc"></div>
    <div class="card t-foot fg2">Tap buttons, tabs, chips and cards inside the phone to navigate. Tapping a dead area flashes the hotspots.<br><br><span class="kbd">←</span> <span class="kbd">→</span> previous / next screen · <span class="kbd">H</span> toggle hotspots</div>
    <button class="btn glass press" id="hot-toggle">Show hotspots</button>
    <div class="seg glass" style="height:36px"><span class="on press" data-set-theme="light">Light</span><span class="press" data-set-theme="dark">Dark</span></div>
    <div class="seg glass" style="height:36px"><span class="on press" data-set-tier="full">Full</span><span class="press" data-set-tier="lite">Lite</span><span class="press" data-set-tier="solid">Solid</span></div>
    <div><div class="t-foot fg2">Clear ↔ Tinted</div><input class="glass-range" type="range" min="0" max="100" value="35" data-translucency></div>
  </aside>
</div>
{qr_js}
{proto_js}
</body>
</html>
"""
(WEB / "prototype.html").write_text(proto)

# ---------------- rules ----------------
md = (DESIGN.parent / "docs" / "design" / "design-rules.md").read_text()
md = md.replace("(../../design/tokens/tokens.json)", "(tokens.html)").replace("(../../design/web/index.html)", "(index.html)")
body = markdown.markdown(md, extensions=["tables", "fenced_code"])
rules_style = """
.doc { max-width: 980px; margin: 0 auto; padding: 40px 28px 140px; }
.doc table { width: 100%; border-collapse: separate; border-spacing: 0; background: var(--bg-elev); border-radius: 18px; overflow: hidden; margin: 14px 0 24px; font-size: 14px; }
.doc th, .doc td { text-align: left; padding: 10px 12px; border-bottom: 1px solid var(--sep); vertical-align: top; }
.doc th { font-weight: 600; background: var(--fill); }
.doc h1 { font-size: 34px; letter-spacing: -.6px; } .doc h2 { margin-top: 40px; letter-spacing: -.3px; }
.doc code { font-family: var(--mono); font-size: 12.5px; background: var(--fill); padding: 2px 6px; border-radius: 6px; }
.doc pre { background: #0b0f19; color: #c9d4ff; padding: 16px; border-radius: 16px; overflow: auto; }
.doc pre code { background: none; color: inherit; }
.doc a { color: var(--accent); }
.doc li { margin: 4px 0; }
"""
(WEB / "rules.html").write_text(HEAD.format(title="Hub · Design Rules", style=rules_style) + f'<article class="doc">{body}</article>\n</body>\n</html>\n')

# ---------------- tokens ----------------
tok = json.loads((DESIGN / "tokens" / "tokens.json").read_text())
def flat(d, p=""):
    for k, v in d.items():
        if k.startswith("$") and k != "$value": continue
        if isinstance(v, dict) and "$value" in v:
            yield (p + k, v)
        elif isinstance(v, dict):
            yield from flat(v, p + k + ".")
rows = []
for name, v in flat(tok):
    val = v["$value"]; typ = v.get("$type", ""); desc = v.get("$description", "")
    sw = f'<span class="sw" style="background:{val}"></span>' if typ == "color" and isinstance(val, str) else ""
    shown = json.dumps(val, ensure_ascii=False) if not isinstance(val, str) else val
    rows.append(f"<tr><td><code>{html.escape(name)}</code></td><td>{sw}<code>{html.escape(str(shown))}</code></td><td>{typ}</td><td class='fg2'>{html.escape(desc)}</td></tr>")
tok_style = rules_style + ".sw { display:inline-block; width:22px; height:22px; border-radius:7px; vertical-align:middle; margin-right:8px; box-shadow: inset 0 0 0 1px rgba(0,0,0,.1); }"
(WEB / "tokens.html").write_text(HEAD.format(title="Hub · Design Tokens", style=tok_style) +
  f'<article class="doc"><h1>Design tokens</h1><p class="fg2">Generated from <code>design/tokens/tokens.json</code>. Same names are used in <code>glass.css</code> and Compose <code>packages/designsystem</code>.</p><table><tr><th>Token</th><th>Value</th><th>Type</th><th>Description</th></tr>{"".join(rows)}</table></article>\n</body>\n</html>\n')
print("built:", [p.name for p in WEB.glob("*.html")], "screens:", len(screens))
