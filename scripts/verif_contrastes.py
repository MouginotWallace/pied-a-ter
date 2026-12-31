"""Contrôle les contrastes de docs/style.css, en clair et en sombre (RGAA 3.2 : textes 4,5 ; RGAA 3.3 : composants 3)."""
import re,sys
S=open('docs/style.css',encoding='utf8').read()
V={k:re.findall('#[0-9a-f]{3,6}',v) for k,v in re.findall(r'--([\w-]+):(light-dark\([^)]*\)|#[0-9a-f]+)',S)}
def lum(h):
    h=h[1:];h=''.join(c*2 for c in h) if len(h)==3 else h
    r,g,b=(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in (int(h[i:i+2],16)/255 for i in (0,2,4)))
    return .2126*r+.7152*g+.0722*b
def ratio(a,b):
    a,b=sorted((lum(a),lum(b)),reverse=True);return (a+.05)/(b+.05)
TEXTE=[('ink','bg'),('ink','bg2'),('mute','bg'),('mute','bg2'),('lien','bg'),('lien','bg2'),('bg','ink'),('sur-a','a'),('sur-b','b'),('sur-c','c'),('sur-d','d'),('#fff','marque'),('#fff','marque2'),('marque','#fff'),('ink','land')]
FORME=[('champ','bg'),('champ','bg2'),('focus','bg'),('focus','bg2'),('hot','bg'),('hot','land'),('b','bg'),('lien','bg2')]
bad=0
for i,m in enumerate(('clair','sombre')):
    for L,mini in ((TEXTE,4.5),(FORME,3)):
        for a,b in L:
            c=[x if x[0]=='#' else V[x][min(i,len(V[x])-1)] for x in (a,b)];r=ratio(*c);ko=r<mini;bad+=ko
            print(f"{'ÉCHEC' if ko else 'ok   '} {m:7}{a:8} sur {b:8}{r:5.1f} (minimum {mini})")
sys.exit(bool(bad))
