"""Builds the Aangan House page.

    npm install            (once, in this folder: the two typefaces)
    python3 build.py --bake --energy

--bake reruns the baked skylight (src/ao.js) and --energy the monthly heat balance (src/energy.js);
both read the geometry in src/model.js, so run them after any change to it.
Writes ../../public/house/index.html (three.js and poster.jpg from the copies beside it) and out/index.html
(three.js from jsDelivr, the poster embedded). src/poster.jpg is a still of the opening view: it shows while the 3D
view loads, stays if the view cannot start, and is the link preview image.
"""
import os,re,json,subprocess,sys,base64
d=os.path.dirname(os.path.abspath(__file__))+'/';src=d+'src/';F=d+'node_modules/@fontsource/'
if '--bake' in sys.argv or not os.path.exists(src+'ao.js'): print(subprocess.check_output(['node',d+'bake.js']).decode().strip())
if '--energy' in sys.argv or not os.path.exists(src+'energy.js'): subprocess.check_output(['node',d+'energy.js'])
def face(fam,w,st,f):
    b=base64.b64encode(open(F+f,'rb').read()).decode()
    return '@font-face{font-family:"%s";font-weight:%d;font-style:%s;font-display:swap;src:url(data:font/woff2;base64,%s) format("woff2")}'%(fam,w,st,b)
fonts=''.join([face('Josefin Sans',300,'normal','josefin-sans/files/josefin-sans-latin-300-normal.woff2'),face('Josefin Sans',400,'normal','josefin-sans/files/josefin-sans-latin-400-normal.woff2'),face('Josefin Sans',600,'normal','josefin-sans/files/josefin-sans-latin-600-normal.woff2'),
 face('Spectral',400,'normal','spectral/files/spectral-latin-400-normal.woff2'),face('Spectral',400,'italic','spectral/files/spectral-latin-400-italic.woff2')])
t=open(src+'page.html').read().replace('<!--BODY-->',open(src+'body.html').read()).replace('/*FONTS*/',fonts)
for k in('MODEL','GEO','AO','ENERGY','DRAW','SCENE'):
    t=t.replace('/*%s*/'%k,open(src+k.lower()+'.js').read())
# the figures in the text come from the heat model, so the page reads right before (and without) its scripts
E=open(src+'energy.js').read();fig=json.loads(E[E.index('{'):E.rindex('}')+1])['fig']
t=re.sub(r'(data-f="(\w+)"[^>]*>)[^<]*(?=<)',lambda m:m[1]+fig[m[2]],t)
os.makedirs(d+'out',exist_ok=True)
poster=open(src+'poster.jpg','rb').read()
open(d+'out/index.html','w').write(t.replace('<!--EXTRA-->\n','').replace('/*POSTER*/','data:image/jpeg;base64,'+base64.b64encode(poster).decode()))
s=t.replace('https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js','/house/three-0.149.0.min.js').replace('<!--EXTRA-->','<meta name="robots" content="noindex">\n<link rel="icon" href="/favicon.svg">\n<meta property="og:type" content="website">\n<meta property="og:url" content="https://arizvi.com/house/">\n<meta property="og:title" content="Aangan House">\n<meta property="og:description" content="A courtyard house under a Pennsylvania meadow. 1,000 sq ft, heated mostly by the sun.">\n<meta property="og:image" content="https://arizvi.com/house/poster.jpg">\n<meta property="og:image:width" content="1440">\n<meta property="og:image:height" content="774">\n<meta name="twitter:card" content="summary_large_image">')
open(d+'../../public/house/index.html','w').write(s.replace('/*POSTER*/','/house/poster.jpg'))
open(d+'../../public/house/poster.jpg','wb').write(poster)
print('page bytes',len(t))
