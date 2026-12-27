"""Turns letters into keys: outlines from Dela Gothic One, a row of key teeth filed into the long edges, a hole for the ring,
and stitch marks for the leather versions. Also subsets the page fonts. Needs fonttools, brotli, shapely."""
import json,math,os,random
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools import subset
from shapely.geometry import Polygon,Point,LineString
from shapely.ops import unary_union
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');N=R+'/node_modules/@fontsource/'
D=N+'dela-gothic-one/files/dela-gothic-one-latin-400-normal.woff2'
f=TTFont(D);cm=f.getBestCmap();gs=f.getGlyphSet()
def contours(ch):
    pen=DecomposingRecordingPen(gs);gs[cm[ord(ch)]].draw(pen);cs=[];c=None
    for op,a in pen.value:
        if op=='moveTo':c=[a[0]]
        elif op=='lineTo':c.append(a[0])
        elif op in('qCurveTo','curveTo'):
            p0=c[-1]
            if op=='curveTo':
                p1,p2,p3=a
                for i in range(1,8):
                    t=i/7;u=1-t;c.append(tuple(u**3*p0[k]+3*u*u*t*p1[k]+3*u*t*t*p2[k]+t**3*p3[k] for k in(0,1)))
            else:
                off=a[:-1];end=a[-1]
                for i,q in enumerate(off):
                    e=end if i==len(off)-1 else tuple((q[k]+off[i+1][k])/2 for k in(0,1))
                    for j in range(1,6):
                        t=j/5;c.append(tuple((1-t)**2*p0[k]+2*t*(1-t)*q[k]+t*t*e[k] for k in(0,1)))
                    p0=e
        elif op in('closePath','endPath'):cs.append(c)
    return cs
cap=max(p[1] for p in contours('H')[0])
def poly(ch):
    ps=[Polygon([(x/cap,y/cap) for x,y in c]).buffer(0) for c in contours(ch)];ps.sort(key=lambda p:-p.area);o=ps[0]
    for p in ps[1:]:o=o.difference(p) if o.contains(p.representative_point()) else o.union(p)
    return o.simplify(.003)
def teeth(P,rng,mx):
    """cut V-and-flat notches into up to mx long edges of the outer line"""
    c=list(P.exterior.coords);E=[]
    for a,b in zip(c,c[1:]):
        l=math.dist(a,b);dx,dy=(b[0]-a[0])/l if l else 0,(b[1]-a[1])/l if l else 0
        n=(dy,-dx) if P.exterior.is_ccw else (-dy,dx)
        if l<.42:continue
        x0,_,x1,_=P.bounds;mid=((a[0]+b[0])/2,(a[1]+b[1])/2)
        ray=LineString([(mid[0]+n[0]*.01,mid[1]+n[1]*.01),(mid[0]+n[0]*3,mid[1]+n[1]*3)])
        if ray.intersects(P):continue # only edges that face away from the letter
        score=l*(1.35 if abs(dy)>.8 else 1)*(1.15 if n[0]>0 else 1);E.append((score,a,(dx,dy),n,l))
    E.sort(key=lambda e:-e[0]);cuts=[]
    for _,a,d,n,l in E[:mx]:
        m=.09;pitch=.165;k=int((l-2*m)/pitch);s0=(l-k*pitch)/2;last=-1
        for i in range(k):
            q=rng.choice([z for z in(.05,.09,.125,.15) if z!=last]);last=q
            t=s0+(i+.5)*pitch;w=.03;o=.02
            at=lambda u,v:(a[0]+d[0]*u+n[0]*v,a[1]+d[1]*u+n[1]*v)
            cuts.append(Polygon([at(t-w-(q+o)*.55,o),at(t-w,-q),at(t+w,-q),at(t+w+(q+o)*.55,o)]))
    if not cuts and mx: # round letters: file the notches along the right-hand curve
        r=P.exterior;n=int(r.length/.165);last=-1;x1=P.bounds[2]
        for i in range(n):
            s=(i+.5)/n;a,b=r.interpolate(s-.004,normalized=True),r.interpolate(s+.004,normalized=True);l=math.dist(a.coords[0],b.coords[0]);d=((b.x-a.x)/l,(b.y-a.y)/l);nn=(d[1],-d[0]) if r.is_ccw else (-d[1],d[0])
            c=((a.x+b.x)/2,(a.y+b.y)/2)
            if nn[0]<.45 or c[0]<x1*.62:continue
            q=rng.choice([z for z in(.05,.09,.125) if z!=last]);last=q;w=.03;o=.03;at=lambda u,v:(c[0]+d[0]*u+nn[0]*v,c[1]+d[1]*u+nn[1]*v)
            cuts.append(Polygon([at(-w-(q+o)*.55,o),at(-w,-q),at(w,-q),at(w+(q+o)*.55,o)]))
    return P.difference(unary_union(cuts)).buffer(-.006).buffer(.006) if cuts else P
def biggest(P):return P if P.geom_type=='Polygon' else max(P.geoms,key=lambda g:g.area)
def hole(P):
    x0,y0,x1,y1=P.bounds;best=None
    for i in range(40):
        for j in range(10):
            p=Point(x0+(x1-x0)*i/39,y1-.05-(y1-y0)*.18*j/9)
            if P.contains(p):
                d=P.boundary.distance(p);s=min(d,.13)-abs(p.x-(x0+x1)/2)*.03
                if best is None or s>best[0]:best=(s,p,d)
    return best[1]
def stitches(P,inset,step):
    o=[];Q=P.buffer(-inset,join_style=1);gs_=[Q] if Q.geom_type=='Polygon' else list(Q.geoms)
    for g in gs_:
        for ring in[g.exterior,*g.interiors]:
            n=max(4,round(ring.length/step))
            for i in range(n):
                a=ring.interpolate((i+.2)/n,normalized=True);b=ring.interpolate((i+.78)/n,normalized=True)
                o+=[round((a.x+b.x)/2,3),round((a.y+b.y)/2,3),round(math.atan2(b.y-a.y,b.x-a.x),2),round(math.dist(a.coords[0],b.coords[0]),3)]
    return o
fl=lambda c:[round(v,3) for p in list(c)[:-1] for v in p]
G={}
for i,ch in enumerate('JANGLESHOT.UR\'MY'):
    P=biggest(poly(ch));x0,y0,x1,y1=P.bounds;rng=random.Random(ord(ch)*7+3)
    from shapely.affinity import translate
    P=translate(P,-x0,0);w=x1-x0;g={'w':round(w,3),'p':[fl(P.exterior.coords),*[fl(h.coords) for h in P.interiors]]}
    if ch not in"UR'MY":
        K=biggest(teeth(P,rng,{'N':3,'.':0}.get(ch,2)));h=hole(K)
        if ch!='.':K=K.difference(h.buffer(.05,8))
        g['k']=[fl(K.exterior.coords),*[fl(q.coords) for q in K.interiors]];g['h']=[round(h.x,3),round(h.y,3)];g['s']=stitches(P.buffer(0),.075,.082)
    G[ch]=g
json.dump(G,open(R+'/src/glyphs.json','w'),separators=(',',':'))
os.makedirs(R+'/src/fonts',exist_ok=True)
def sub(src,out,text):
    t=TTFont(src);o=subset.Options();o.flavor='woff2';o.layout_features=['kern','liga'];s=subset.Subsetter(o);s.populate(text=text);s.subset(t);t.flavor='woff2';t.save(R+'/src/fonts/'+out)
A=''.join(map(chr,range(32,127)))+'–‘’“”·→°'
sub(D,'dela.woff2',A)
for w in(600,800):sub(f'{N}schibsted-grotesk/files/schibsted-grotesk-latin-{w}-normal.woff2',f'schibsted-{w}.woff2',A)
from PIL import Image,ImageDraw
im=Image.new('RGB',(1700,330),'#15124a');d=ImageDraw.Draw(im);x=10
for ch in"JANGLESHOT.":
    g=G[ch]
    for q,c in enumerate(g['k']):d.polygon([(x+c[i]*130,150-c[i+1]*130) for i in range(0,len(c),2)],fill='#ffc24a' if not q else '#15124a')
    for i in range(0,len(g['s']),4):
        a=g['s'][i:i+4];d.line([(x+(a[0]-math.cos(a[2])*a[3]/2)*130,300-(a[1]-math.sin(a[2])*a[3]/2)*130),(x+(a[0]+math.cos(a[2])*a[3]/2)*130,300-(a[1]+math.sin(a[2])*a[3]/2)*130)],fill='white')
    x+=g['w']*130+14
os.makedirs(R+'/.tmp',exist_ok=True);im.save(R+'/.tmp/glyphs.png')
print({k:os.path.getsize(R+'/src/'+k) for k in('glyphs.json','fonts/dela.woff2','fonts/schibsted-600.woff2')})
