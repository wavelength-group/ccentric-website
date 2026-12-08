# Ccentric LinkedIn appointment graphic (Mark Whitty final design): dark contour background,
# photo in a corner circle top right with outer ring, "Appointment" + partnership wording.
import re, base64, sys, json
S, repo, cfgfile = sys.argv[1], sys.argv[2], sys.argv[3]
c = json.load(open(cfgfile))
idx = open(repo + '/src/static/index.html').read()
logo = re.search(r'<img class="logo-img" src="(data:image/png;base64,[^"]+)"', idx).group(1)
svg = re.search(r'<div class="map-backdrop">(<svg.*?</svg>)</div>', idx, re.S).group(1)
b64 = lambda p: 'data:image/png;base64,' + base64.b64encode(open(p, 'rb').read()).decode()
photo = b64(c['photo'])
shape = ('<img class="shape" src="%s">' % b64(c['shape'])) if c.get('shape') else ''
client = ('<div class="client"><img src="%s"></div>' % b64(c['client_logo'])) if c.get('client_logo') else '<div class="client ph">Client logo<br>goes here</div>'
css = '''*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:1200px;overflow:hidden;font-family:'Public Sans',Arial,sans-serif;background:#001F1E}
.c{position:relative;width:1200px;height:1200px;overflow:hidden;background:radial-gradient(ellipse 80% 70% at 70% 40%,#00403f 0%,#001F1E 70%)}
.map{position:absolute;inset:0;-webkit-mask-image:linear-gradient(90deg,#000 0%,#000 30%,rgba(0,0,0,.35) 58%,transparent 82%),linear-gradient(180deg,#000 0%,#000 45%,transparent 95%);-webkit-mask-composite:source-in;mask-image:linear-gradient(90deg,#000 0%,#000 30%,rgba(0,0,0,.35) 58%,transparent 82%),linear-gradient(180deg,#000 0%,#000 45%,transparent 95%);mask-composite:intersect}
.map svg{position:absolute;left:-150px;top:-120px;width:1500px;height:1000px;opacity:.22}
.map svg path{fill:none;stroke:#00B9B5;stroke-width:1.2}
.shape{position:absolute;right:SHAPERIGHTpx;bottom:SHAPEBOTTOMpx;width:SHAPEWpx;opacity:SHAPEOPACITY}
.logo{position:absolute;left:90px;top:76px;height:96px}
.grp{position:absolute;left:92px;top:204px;font-size:19px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#7FD6D2}
.client{position:absolute;left:92px;top:300px;width:CLIENTWpx}
.client img{width:100%;display:block}
.client.ph{width:340px;height:130px;border:2px dashed rgba(127,214,210,.6);display:flex;align-items:center;justify-content:center;text-align:center;font-size:22px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#7FD6D2;line-height:1.4}
.ring{position:absolute;right:-150px;top:-140px;width:780px;height:780px;border-radius:50%;border:2px solid rgba(127,214,210,.32)}
.photo{position:absolute;right:-70px;top:-60px;width:620px;height:620px;border-radius:50%;overflow:hidden;border:6px solid #00B9B5;background:#EAEAE8}
.photo img{width:100%;height:100%;object-fit:cover;transform:translate(PXpx,PYpx) scale(PSCALE)}
.txt{position:absolute;left:90px;right:90px;top:650px}
.eb{font-size:40px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#00B9B5;margin-bottom:26px}
.lead{font-size:30px;font-weight:600;color:#7FD6D2;margin-bottom:14px}
h1{font-size:NAMESIZEpx;font-weight:800;line-height:1.0;letter-spacing:-.02em;color:#fff;text-transform:uppercase}
.role{margin-top:22px;font-size:40px;font-weight:800;color:#fff;line-height:1.2}
.foot{position:absolute;left:90px;right:90px;bottom:70px;display:flex;justify-content:space-between;font-size:22px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#7FD6D2;border-top:1px solid rgba(255,255,255,.18);padding-top:26px}'''
for k, v in {'CLIENTW': c.get('client_w', 380), 'PX': c.get('px', 0), 'PY': c.get('py', 30), 'PSCALE': c.get('pscale', 1.0), 'NAMESIZE': c.get('name_size', 96), 'SHAPERIGHT': c.get('shape_right', 60), 'SHAPEBOTTOM': c.get('shape_bottom', 150), 'SHAPEW': c.get('shape_w', 460), 'SHAPEOPACITY': c.get('shape_opacity', 0.09)}.items():
    css = css.replace(k, str(v))
html = ('<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Public+Sans:wght@400;600;700;800;900&display=swap" rel="stylesheet">'
        '<style>' + css + '</style></head><body><div class="c"><div class="map">' + svg + '</div>' + shape +
        '<img class="logo" src="' + logo + '"><div class="grp">A Wavelength Group Company</div>' + client +
        '<div class="ring"></div><div class="photo"><img src="' + photo + '"></div>'
        '<div class="txt"><div class="eb">Appointment</div><div class="lead">' + c['lead'] + '</div><h1>' + c['name'] + '</h1><div class="role">' + c['role'] + '</div></div>'
        '<div class="foot"><span>' + c.get('foot_left', 'Executive Search | Healthcare') + '</span><span>ccentricsearch.com</span></div></div></body></html>')
open(c['out_html'], 'w').write(html); print('ok')
