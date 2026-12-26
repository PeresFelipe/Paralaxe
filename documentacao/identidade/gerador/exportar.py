"""Gera todos os arquivos do logo. Uso na raiz do repositório, com numpy, scipy, pillow, shapely e fonttools:
FONTE_DO_LOGO=/caminho/Metamorphous-Regular.ttf python3 documentacao/identidade/gerador/exportar.py"""
from pathlib import Path
from PIL import Image
from shapely import affinity as af
from formas import palavra, portal, estrela
from render import desenhar_palavra, desenhar_simbolo
RAIZ=Path(__file__).resolve().parents[3]; PUB=RAIZ/'aplicativos/jogo/publico'; DOC=RAIZ/'documentacao/identidade'
def reduzir(im,w): return im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
def d(g,casas=1):
    s=''
    for p in (g.geoms if hasattr(g,'geoms') else [g]):
        if p.geom_type=='Polygon' and p.area>0:
            for a in [p.exterior,*p.interiors]:
                c=list(a.coords)[:-1]; s+='M'+'L'.join(f'{x:.{casas}f} {y:.{casas}f}' for x,y in c)+'Z'
    return s
GRAD={'ouro':('#ffe9b0','#dba650','#7a4419'),'frio':('#dff6ea','#74ad9c','#1f4a45'),'brasa':('#ffd99a','#ee7f34','#8f3412')}
def grads(ids): return ''.join(f'<linearGradient id="{i}" x2=".6" y2="1"><stop stop-color="{GRAD[i][0]}"/><stop offset=".5" stop-color="{GRAD[i][1]}"/><stop offset="1" stop-color="{GRAD[i][2]}"/></linearGradient>' for i in ids)
def simbolo64():
    f=lambda g,t=.05:af.scale(g,.064,.064,origin=(0,0)).simplify(t); e,di,(x,y)=portal()
    return f(e),f(di),f(estrela(x,y,235))
def main():
    mestre=desenhar_palavra(560); mestre=mestre.crop(mestre.getchannel('A').point(lambda v:255 if v>10 else 0).getbbox())
    (PUB/'arte/marca').mkdir(parents=True,exist_ok=True)
    reduzir(mestre,3840).save(DOC/'paralaxe-logo-4k.png',optimize=True)
    reduzir(mestre,1200).save(PUB/'arte/marca/paralaxe.webp',quality=88,method=6)
    s=desenhar_simbolo(2048); reduzir(s,2048).save(DOC/'paralaxe-simbolo-2048.png',optimize=True)
    ic=desenhar_simbolo(1024,True); reduzir(ic,512).save(PUB/'icones/paralaxe-512.png',optimize=True); reduzir(ic,192).save(PUB/'icones/paralaxe-192.png',optimize=True)
    reduzir(desenhar_simbolo(1024,True,.72),512).save(PUB/'icones/paralaxe-mascara-512.png',optimize=True)
    e,di,st=simbolo64(); borda='stroke="#0a1512" stroke-width="1.6" stroke-linejoin="round" paint-order="stroke"'
    (PUB/'favicon.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><title>Paralaxe</title><defs><radialGradient id="fundo" cy=".45"><stop stop-color="#34705d"/><stop offset="1" stop-color="#0b1b16"/></radialGradient>{grads(("frio","ouro"))}</defs><rect width="64" height="64" rx="12" fill="url(#fundo)"/><path d="{d(e)}" fill="url(#frio)" {borda}/><path d="{d(di)}" fill="url(#ouro)" {borda}/><path d="{d(st)}" fill="#fffdf0"/></svg>\n')
    l,x1,x2,(cx,cy),w=palavra(200); m=70; f=lambda g:af.translate(g,m,m).simplify(.15); b='stroke="#0a1512" stroke-width="7" stroke-linejoin="round" paint-order="stroke"'
    (DOC/'paralaxe-logo.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w+2*m:.0f} {200+2*m}"><title>Paralaxe</title><defs>{grads(GRAD)}</defs><path d="{d(f(l))}" fill="url(#ouro)" {b}/><path d="{d(f(x2))}" fill="url(#frio)" {b}/><path d="{d(f(x1))}" fill="url(#brasa)" {b}/><path d="{d(f(estrela(cx,cy,42)))}" fill="#fffdf0"/></svg>\n')
    print('esquerda',d(e)); print('direita',d(di)); print('estrela',d(st)); print('miolo-esquerda',d(e.buffer(-1.9,join_style=2).simplify(.08))); print('miolo-direita',d(di.buffer(-1.9,join_style=2).simplify(.08)))
if __name__=='__main__': main()
