"""Contrôle les contrastes de docs/style.css, en clair et en sombre (RGAA 3.2 : textes 4,5 ; RGAA 3.3 : composants 3)."""
import re,sys
S=open('docs/style.css',encoding='utf8').read()
V={k:re.findall('#[0-9a-fA-F]{3,6}',v) for k,v in re.findall(r'--([\w-]+):(light-dark\([^)]*\)|#[0-9a-fA-F]+)',S)}
def lum(h):
    h=h[1:];h=''.join(c*2 for c in h) if len(h)==3 else h
    r,g,b=(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in (int(h[i:i+2],16)/255 for i in (0,2,4)))
    return .2126*r+.7152*g+.0722*b
def ratio(a,b):
    a,b=sorted((lum(a),lum(b)),reverse=True);return (a+.05)/(b+.05)
TEXTE=[(t,f) for t in ('encre','encre-douce','encre-tuile') for f in ('fond','surface','surface-douce')]+[(t,f) for t in ('encre','encre-douce') for f in ('mieux','terre','ciel','brume','ble','sable')]+[('chaux','sapin-vif'),('sur-choisi','choisi')]+[('sur-tuile',f) for f in ('tuile','colza','t1','t2','t3','t4','#FF7653','#E95D3A')]+[('chaux','sapin'),('alerte','surface'),('alerte','fond')]
FORME=[(t,f) for t in ('trait-fort','focus') for f in ('fond','surface')]+[('focus',f) for f in ('surface-douce','terre','ciel','brume','ble','sable')]+[('colza','sapin'),('colza','sur-tuile'),('encre','surface-douce'),('tuile','sapin'),('chaux','sapin'),('encre','fond'),('choisi','surface'),('choisi','fond')]
bad=0
for i,m in enumerate(('clair','sombre')):
    for L,mini in ((TEXTE,4.5),(FORME,3)):
        for a,b in L:
            c=[x if x[0]=='#' else V[x][min(i,len(V[x])-1)] for x in (a,b)];r=ratio(*c);ko=r<mini;bad+=ko
            print(f"{'ÉCHEC' if ko else 'ok   '} {m:7}{a:12} sur {b:14}{r:5.1f} (minimum {mini})")
sys.exit(bool(bad))
