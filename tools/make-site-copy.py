#!/usr/bin/env python3
"""Copy this app into Mrs. Ardagna's classroom site folder (<site>/quiet-water/) and add the few site-only bits:
   the site nav strip + footer, canonical/og tags, favicons, a Dashboard button in the top bar, and a separate
   service-worker cache name. The standalone app (ardza.github.io/water-safari/) never gets these.
   Usage:  python3 tools/make-site-copy.py /workspace/mrsardagna/quiet-water
   Only the given folder is written."""
import sys, shutil, re
from pathlib import Path

SRC = Path(__file__).resolve().parent.parent
DEST = Path(sys.argv[1]).resolve()
assert DEST.name == 'quiet-water', 'refusing to write anywhere but a folder named quiet-water'
FILES = ['README.md', 'css/style.css', 'docs/PARITY.md', 'docs/RESEARCH-shy-safari-features.md', 'icon.svg', 'index.html',
         'js/art.js', 'js/audio.js', 'js/engine.js', 'js/i18n.js', 'js/main.js', 'js/scenes.js', 'js/store.js', 'js/ui.js', 'js/ui2.js', 'js/words.js',
         'manifest.webmanifest', 'sw.js']
for f in FILES:
    (DEST / f).parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(SRC / f, DEST / f)

def edit(rel, fn):
    p = DEST / rel; s = p.read_text(); n = fn(s); assert n != s, 'no change for ' + rel; p.write_text(n)

def index(s):
    s = s.replace('<meta name="robots" content="noindex, nofollow">', '<meta name="robots" content="noindex, nofollow"><!--NOINDEX-->')
    s = s.replace('<link rel="icon" href="icon.svg" type="image/svg+xml">',
        '<link rel="canonical" href="https://mrsardagna.com/quiet-water/">\n'
        '<meta property="og:type" content="website">\n<meta property="og:site_name" content="Mrs. Ardagna\'s Classroom">\n'
        '<meta property="og:title" content="Quiet Time: classroom quiet monitor">\n'
        '<meta property="og:description" content="A calm classroom noise monitor where shy water-unit vocabulary words come out while the room stays quiet. Free, no sign-up, nothing recorded.">\n'
        '<meta property="og:url" content="https://mrsardagna.com/quiet-water/">\n<meta property="og:image" content="https://mrsardagna.com/og-image.png">\n'
        '<meta name="twitter:card" content="summary_large_image">\n'
        '<link rel="icon" href="icon.svg" type="image/svg+xml">\n<link rel="icon" href="../favicon-32.png" sizes="32x32" type="image/png">\n<link rel="apple-touch-icon" href="../apple-touch-icon.png">')
    s = s.replace('<div id="app" data-screen="start">',
        '<main id="app" data-screen="start">\n  <nav id="sitenav" aria-label="Site"><a class="brand" href="../">Mrs. Ardagna\'s Classroom</a><a href="../">Dashboard</a>'
        '<a href="../countdown/">Countdown</a><a href="./" aria-current="page">Quiet Time</a><span class="soon">Coming soon: more classroom tools</span></nav>')
    s = s.replace('  <noscript>', '  <footer id="sitefoot">Mrs. Ardagna\'s Classroom · Quiet Time listens only to measure loudness. Nothing is recorded or sent anywhere.</footer>\n  <noscript>')
    s = s.replace('</div>\n<script src="js/words.js">', '</main>\n<script src="js/words.js">')
    return s
edit('index.html', index)

def ui_js(s):
    # Dashboard link right after the Menu button in the top bar
    anchor = "      b('🏠', 'menu', () => A.leave()),\n"
    assert anchor in s
    link = "      el('a', { class: 'tb', href: '../', title: t('dashboard'), 'aria-label': t('dashboard') }, el('span', { class: 'ic', text: '🏫' }), el('span', { class: 'lbl', text: t('dashboard') })),\n"
    return s.replace(anchor, anchor + link, 1)
edit('js/ui.js', ui_js)

def css(s):
    return s.rstrip() + '''

/* site strip (shown on the start screen only) */
#sitenav{position:absolute;top:0;left:0;right:0;z-index:35;display:none;align-items:center;gap:6px 18px;flex-wrap:wrap;padding:10px 3vmin;background:#06223d;border-bottom:1px solid #ffffff33;font-size:clamp(14px,1.6vmin,18px)}
#app[data-screen=start] #sitenav{display:flex}
#sitenav a{color:#fff;text-decoration:none;font-weight:700;padding:6px 4px;border-bottom:3px solid transparent}
#sitenav a:hover{border-bottom-color:#ffd23f}
#sitenav a[aria-current=page]{border-bottom-color:#ffd23f}
#sitenav .brand{font-weight:900;margin-right:auto}
#sitenav .soon{color:#cfe3f5;font-size:.9em}
#app[data-screen=start] #start{padding-top:calc(3vmin + 56px);padding-bottom:calc(3vmin + 40px)}
#sitefoot{position:absolute;left:0;right:0;bottom:0;z-index:35;display:none;padding:8px 3vmin;background:#06223d;color:#cfe3f5;font-size:clamp(12px,1.5vmin,15px);text-align:center}
#app[data-screen=start] #sitefoot{display:block}
@media (max-width:600px){#sitenav .soon{display:none}}
'''
edit('css/style.css', css)
edit('sw.js', lambda s: re.sub(r"const CACHE = 'quiet-water-v(\d+)';", lambda m: "const CACHE = 'quiet-water-site-v%s';" % m.group(1), s))
print('site copy written to', DEST)
