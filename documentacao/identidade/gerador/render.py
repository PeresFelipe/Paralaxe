"""Esculpe as formas: chanfro pela distância até a borda, luz do alto à esquerda e textura de pedra."""
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as gf
from shapely import affinity as af
from formas import *
rng=np.random.default_rng(7)
def mascara(g,W,H,ss=2):
    im=Image.new('L',(W*ss,H*ss)); d=ImageDraw.Draw(im)
    for p in (g.geoms if hasattr(g,'geoms') else [g]):
        if p.is_empty or p.geom_type!='Polygon': continue
        d.polygon([(x*ss,y*ss) for x,y in p.exterior.coords],fill=255)
        for i in p.interiors: d.polygon([(x*ss,y*ss) for x,y in i.coords],fill=0)
    return np.asarray(im.resize((W,H),Image.LANCZOS),np.float32)/255
def cor(h): return np.array([int(h[i:i+2],16) for i in(1,3,5)],np.float32)/255
def rampa(v,paradas):
    xs=[p[0] for p in paradas]; cs=np.array([cor(p[1]) for p in paradas]); return np.stack([np.interp(v,xs,cs[:,k]) for k in range(3)],-1)
def ruido(W,H,e):
    n=np.zeros((H,W),np.float32)
    for s,a in((e,1),(e/3,.5),(e/9,.28)): r=gf(rng.standard_normal((H,W)).astype(np.float32),s); n+=a*r/r.std()
    return n/1.4
OURO=[(0,'#2a1408'),(.22,'#6b3c18'),(.45,'#b87c33'),(.64,'#e6b45c'),(.82,'#ffe2a0'),(1,'#fffbe8')]
FRIO=[(0,'#071a1a'),(.22,'#1c4442'),(.45,'#4b8379'),(.64,'#93c4b2'),(.82,'#d3efe2'),(1,'#ffffff')]
BRASA=[(0,'#4a1508'),(.2,'#9c3a14'),(.42,'#e2742c'),(.62,'#ffa657'),(.82,'#ffd99a'),(1,'#fff6de')]
def esculpir(m,bisel,pal,e,luz=(-.55,-.72,.62),pedra=.5):
    """Altura vinda da distância até a borda: faces chanfradas de verdade, iluminadas do alto à esquerda."""
    H,W=m.shape; d=edt(m>.5).astype(np.float32); h=np.minimum(d,bisel); h=gf(h,e*.35)+ruido(W,H,e*3)*e*.10*pedra
    gy,gx=np.gradient(h); n=np.stack([-gx,-gy,np.full_like(gx,1.05)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True)
    L=np.array(luz)/np.linalg.norm(luz); dif=np.clip((n*L).sum(-1),0,1); meio=L+np.array([0,0,1]); meio/=np.linalg.norm(meio); esp=np.clip((n*meio).sum(-1),0,1)**38
    ys=np.where(m.max(1)>.5)[0]; v=np.clip((np.arange(H)-ys[0])/(ys[-1]-ys[0]),0,1)[:,None]
    val=.10+.74*dif**1.15+.34*esp-.14*v+ruido(W,H,e*8)*.016*pedra; borda=np.exp(-d/(e*.9)); val=val-borda*.12
    return rampa(np.clip(val,0,1),pal)
class Tela:
    def __init__(s,W,H): s.W,s.H=W,H; s.c=np.zeros((H,W,3),np.float32); s.a=np.zeros((H,W),np.float32)
    def sobre(s,rgb,al):
        al=np.clip(al,0,1); na=al+s.a*(1-al); s.c=np.where(na[...,None]>1e-5,(rgb*al[...,None]+s.c*(s.a*(1-al))[...,None])/np.maximum(na,1e-5)[...,None],0); s.a=na
    def img(s): return Image.fromarray((np.dstack([s.c,s.a])*255+.5).clip(0,255).astype(np.uint8),'RGBA')
def bloco(t,m,bisel,pal,e,contorno,pedra=.5,sombra=True):
    fora=edt(m<.5); cont=np.clip(contorno-fora+.5,0,1)
    if sombra: t.sobre(cor('#020807'),np.roll(gf(cont,contorno*.9),int(contorno*.8),0)*.75)
    t.sobre(cor('#0a1512'),cont); t.sobre(esculpir(m,bisel,pal,e,pedra=pedra),m)
def brilho(t,m,r,c,f): t.sobre(cor(c),np.clip(gf(m,r)*f,0,.95))
def desenhar_palavra(alt=700):
    l,x1,x2,(cx,cy),w=palavra(alt); mg=int(alt*.34); W,H=int(w+2*mg),int(alt+2*mg); mv=lambda g:af.translate(g,mg,mg)
    t=Tela(W,H); e=alt/150; tudo=mascara(mv(l.union(x1).union(x2)),W,H); dx=int(alt*.030)
    for s,c in((-dx,'#5fd0ae'),(dx,'#ff8a3c')): t.sobre(cor(c),np.roll(tudo,(int(-s*.28),s),(0,1))*.82)
    bloco(t,mascara(mv(l),W,H),alt*.062,OURO,e,alt*.017)
    bloco(t,mascara(mv(x2),W,H),alt*.07,FRIO,e,alt*.015)
    bloco(t,mascara(mv(x1),W,H),alt*.10,BRASA,e,alt*.015)
    st=mascara(mv(estrela(cx,cy,alt*.21)),W,H); brilho(t,st,alt*.05,'#ffdf9a',2.2); t.sobre(cor('#fffdf0'),st)
    return t.img()
def desenhar_simbolo(N=1024,fundo=False,escala=1):
    k=N/1000; e_,d_,(sx,sy)=portal(); mv=lambda g:af.scale(af.scale(g,escala,escala,origin=(500,500)),k,k,origin=(0,0)); t=Tela(N,N)
    if fundo:
        y,x=np.mgrid[0:N,0:N]/N; r=np.hypot(x-.5,y-.45); t.sobre(rampa(np.clip(r/.75,0,1),[(0,'#34705d'),(.5,'#17362c'),(1,'#081411')]),np.ones((N,N)))
    k2=k*escala
    for g,p in((e_,FRIO),(d_,OURO)): bloco(t,mascara(mv(g),N,N),34*k2,p,6*k2,12*k2)
    st=mascara(mv(estrela(sx,sy,235)),N,N); brilho(t,st,34*k2,'#ffdf9a',2.2); t.sobre(cor('#fffdf0'),st)
    return t.img()
