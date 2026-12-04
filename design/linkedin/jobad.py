# Ccentric LinkedIn job-ad graphic: the Forensicare template (Jason-announcement background, contours fading left to right).
import re, base64, sys, json
S, repo, cfgfile = sys.argv[1], sys.argv[2], sys.argv[3]
cfg = json.load(open(cfgfile))
idx = open(repo + '/src/static/index.html').read()
logo = re.search(r'<img class="logo-img" src="(data:image/png;base64,[^"]+)"', idx).group(1)
svg = re.search(r'<div class="map-backdrop">(<svg.*?</svg>)</div>', idx, re.S).group(1)
team = open(repo + '/src/static/ccentric-team.html').read()
photo = re.search(r'<img src="(data:image/[a-z]+;base64,[^"]+)" alt="%s"' % re.escape(cfg['consultant']), team).group(1)
client = ('data:image/png;base64,' + base64.b64encode(open(cfg['client_logo'], 'rb').read()).decode()) if cfg.get('client_logo') else None
css = '''
*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:1200px;overflow:hidden;font-family:'Public Sans',Arial,sans-serif;background:#001F1E}
.c{position:relative;width:1200px;height:1200px;overflow:hidden;background:radial-gradient(ellipse 80% 70% at 70% 40%,#00403f 0%,#001F1E 70%)}
.map{position:absolute;inset:0;-webkit-mask-image:linear-gradient(90deg,#000 0%,#000 30%,rgba(0,0,0,.35) 58%,transparent 82%),linear-gradient(180deg,#000 0%,#000 45%,transparent 95%);-webkit-mask-composite:source-in;mask-image:linear-gradient(90deg,#000 0%,#000 30%,rgba(0,0,0,.35) 58%,transparent 82%),linear-gradient(180deg,#000 0%,#000 45%,transparent 95%);mask-composite:intersect}
.map svg{position:absolute;left:-150px;top:-120px;width:1500px;height:1000px;opacity:.22}
.map svg path{fill:none;stroke:#00B9B5;stroke-width:1.2}
.logo{position:absolute;left:90px;top:76px;height:96px}
.grp{position:absolute;left:92px;top:204px;font-size:19px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#7FD6D2}
.client{position:absolute;right:90px;top:%(client_top)spx;width:%(client_w)spx}
.client img{width:100%;display:block}
.client.ph{height:120px;border:2px dashed rgba(127,214,210,.6);display:flex;align-items:center;justify-content:center;text-align:center;font-size:22px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#7FD6D2;line-height:1.4}
.photo{position:absolute;right:90px;bottom:178px;width:250px;height:250px;border-radius:50%;overflow:hidden;border:4px solid #00B9B5;background:#EAEAE8}
.photo img{width:100%;height:100%;object-fit:cover;object-position:center 20%;filter:grayscale(1)}
.txt{position:absolute;left:90px;right:90px;top:400px}
.eb{font-size:24px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#00B9B5;margin-bottom:26px}
h1{font-size:92px;font-weight:800;line-height:1.0;letter-spacing:-.02em;color:#fff;text-transform:uppercase}
.sub{margin-top:28px;font-size:34px;line-height:1.5;font-weight:600;color:#7FD6D2}
.foot{position:absolute;left:90px;right:90px;bottom:70px;display:flex;justify-content:space-between;font-size:22px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#7FD6D2;border-top:1px solid rgba(255,255,255,.18);padding-top:26px}
.foot span:last-child{text-align:right}
'''.replace('%(client_top)s', str(cfg.get('client_top', 84))).replace('%(client_w)s', str(cfg.get('client_w', 320)))
html = ('<!doctype html><html><head><meta charset="utf-8">'
        '<link href="https://fonts.googleapis.com/css2?family=Public+Sans:wght@400;600;700;800;900&display=swap" rel="stylesheet">'
        '<style>' + css + '</style></head><body><div class="c">'
        '<div class="map">' + svg + '</div>'
        '<img class="logo" src="' + logo + '"><div class="grp">A Wavelength Group Company</div>'
        + (('<div class="client"><img src="' + client + '" alt=""></div>') if client else '<div class="client ph">Client logo<br>goes here</div>') +
        '<div class="txt"><div class="eb">' + cfg['eyebrow'] + '</div><h1>' + cfg['title'] + '</h1><div class="sub">' + cfg['subtitle'] + '</div></div>'
        '<div class="photo"><img src="' + photo + '"></div>'
        '<div class="foot"><span>ccentricsearch.com</span><span>' + cfg['consultant'] + ' &nbsp;|&nbsp; ' + cfg['role'] + '</span></div>'
        '</div></body></html>')
open(cfg['out_html'], 'w').write(html); print('ok')
