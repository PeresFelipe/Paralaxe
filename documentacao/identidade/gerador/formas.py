"""Geometria do logo: letras a partir da Metamorphous (OFL) engrossada, X e portal autorais."""
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from shapely.geometry import Polygon, box
from shapely.ops import unary_union
from shapely import affinity as af
import math, os
FONTE=os.environ.get('FONTE_DO_LOGO','Metamorphous-Regular.ttf')
def q(p,n=14):
    a,b,c=p; return [((1-t)**2*a[0]+2*t*(1-t)*b[0]+t*t*c[0],(1-t)**2*a[1]+2*t*(1-t)*b[1]+t*t*c[1]) for t in [i/n for i in range(1,n+1)]]
def cub(a,b,c,d,n=18):
    return [tuple((1-t)**3*a[k]+3*t*(1-t)**2*b[k]+3*t*t*(1-t)*c[k]+t**3*d[k] for k in (0,1)) for t in [i/n for i in range(1,n+1)]]
def glifo(ft,ch):
    gs=ft.getGlyphSet(); n=ft.getBestCmap()[ord(ch)]; pen=DecomposingRecordingPen(gs); gs[n].draw(pen)
    cs=[];at=[]
    for op,a in pen.value:
        if op=='moveTo': at=[a[0]]
        elif op=='lineTo': at.append(a[0])
        elif op=='curveTo': at+=cub(at[-1],*a)
        elif op=='qCurveTo':
            pts=list(a)
            for i in range(len(pts)-1):
                fim=pts[i+1] if i==len(pts)-2 else ((pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2)
                at+=q((at[-1],pts[i],fim))
        elif op in('closePath','endPath'): cs.append(at)
    r=Polygon()
    for c in sorted((Polygon(c).buffer(0) for c in cs),key=lambda p:-p.area): r=r.symmetric_difference(c)
    return r,gs[n].width
def estrela(x,y,r,f=.13):
    return Polygon([(x+(r if i%2==0 else r*f*1.6)*math.sin(i*math.pi/4)*(1 if i%4 else 1),y-(r if i%2==0 else r*f*1.6)*math.cos(i*math.pi/4)) for i in range(8)])
def lamina(a,b,larg,ponta=.0):
    """Traço que afina nas duas pontas: uma linha de visão."""
    (x1,y1),(x2,y2)=a,b; L=math.hypot(x2-x1,y2-y1); nx,ny=-(y2-y1)/L,(x2-x1)/L; e=[];d=[]
    for i in range(41):
        t=i/40; w=larg/2*min(1,min(t,1-t)/.2); x,y=x1+(x2-x1)*t,y1+(y2-y1)*t
        e.append((x+nx*w,y+ny*w)); d.append((x-nx*w,y-ny*w))
    return Polygon(e+d[::-1]).buffer(0)
def palavra(altura=1000,peso=.030):
    """Devolve (letras, x_a, x_b, estrela), com y para baixo; topo das letras em 0 e base em `altura`."""
    ft=TTFont(FONTE); cap=glifo(ft,'E')[0].bounds; H=cap[3]-cap[1]; k=altura/H
    x=0;ls=[];pos={}
    esp=.085*altura
    for i,ch in enumerate('PARALAXE'):
        if ch=='X':
            w=.80*altura; g1=lamina((x-.02*altura,-.20*altura),(x+w+.02*altura,1.20*altura),.185*altura); g2=lamina((x+w+.04*altura,-.20*altura),(x-.04*altura,1.20*altura),.145*altura)
            pos=(g1,g2,(x+w/2,altura/2)); x+=w+esp*.6; continue
        g,_=glifo(ft,ch); g=af.scale(g,k,-k,origin=(0,0)); g=g.buffer(peso*altura,join_style=2,mitre_limit=2)
        b=g.bounds; g=af.translate(g,x-b[0],altura); ls.append(g); w=b[2]-b[0]
        if ch=='R': w*=.90
        if ch=='L': w*=.93
        x+=w+esp*(-.35 if ch=='P' else .75 if ch=='A' and 'PARALAXE'[i+1]=='X' else 1)
    return unary_union(ls),pos[0],pos[1],pos[2],x
def partir(t,racha,v=8):
    esq=Polygon([(-50,-50),(racha[0][0],-50)]+racha+[(racha[-1][0],1050),(-50,1050)]); d=Polygon([(1050,-50),(racha[0][0],-50)]+racha+[(racha[-1][0],1050),(1050,1050)])
    f=lambda g:t.intersection(g).buffer(-v,join_style=2).buffer(v*.6,join_style=2)
    return f(esq),f(d)
def portal():
    """Arco gótico, o mesmo dos três A do nome, com as metades fora de alinhamento."""
    def arco(lx,topo,base,c2):
        cy=540; p=cub((lx,cy),(lx,cy-215),(500-c2[0],topo+c2[1]),(500,topo)); return [(lx,base),(lx,cy)]+p+[(1000-x,y) for x,y in p[::-1][1:]]+[(1000-lx,cy),(1000-lx,base)]
    fora=Polygon(arco(200,30,880,(150,125))); dentro=Polygon(arco(352,262,1000,(68,72)))
    pe=box(140,858,412,960).union(box(588,858,860,960))
    t=fora.difference(dentro).union(pe)
    e,d=partir(t,[(500,-50),(500,30),(462,105),(538,175),(500,250),(500,1000)],9)
    g=lambda p,x,y:af.scale(af.translate(p,x,y),.88,.88,origin=(500,500))
    return g(e,-14,24),g(d,14,-24),(500,575)
