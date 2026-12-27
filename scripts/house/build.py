"""Builds the Aangan House page.

    npm install            (once, in this folder: the two typefaces)
    python3 build.py --bake --energy

--bake reruns the baked skylight (src/ao.js) and --energy the monthly heat balance (src/energy.js);
both read the geometry in src/model.js, so run them after any change to it.
Writes ../../public/house/index.html (three.js from the copy beside it) and out/index.html (three.js from jsDelivr).
"""
import os,subprocess,sys,base64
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
os.makedirs(d+'out',exist_ok=True)
open(d+'out/index.html','w').write(t.replace('<!--EXTRA-->\n',''))
s=t.replace('https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js','/house/three-0.149.0.min.js').replace('<!--EXTRA-->','<meta name="robots" content="noindex">\n<link rel="icon" href="/favicon.svg">')
open(d+'../../public/house/index.html','w').write(s)
print('page bytes',len(t))
