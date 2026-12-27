"""contact sheets: python tools/shots.py URL OUT.png W H N|s1,s2,... [cell]   (N = that many frames evenly down the scroll)"""
import sys,io
sys.path.append("/usr/lib/python3/dist-packages")
from PIL import Image
from playwright.sync_api import sync_playwright
url,out,w,h,ss=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
cell=int(sys.argv[6]) if len(sys.argv)>6 else 480
ARGS=['--use-angle=vulkan','--enable-gpu','--ignore-gpu-blocklist']
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=ARGS)
    m=w<700
    c=b.new_context(viewport={'width':w,'height':h},has_touch=m,is_mobile=m,device_scale_factor=2 if m else 1);pg=c.new_page();E=[]
    pg.on('console',lambda m:m.type in('error','warning') and E.append(m.text[:600]));pg.on('pageerror',lambda e:E.append(str(e)[:400]))
    pg.goto(url);pg.wait_for_timeout(3500);im=[]
    print(pg.evaluate("()=>{const g=document.createElement('canvas').getContext('webgl2');const e=g&&g.getExtension('WEBGL_debug_renderer_info');return g?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'none'}"),'height',pg.evaluate('document.documentElement.scrollHeight'))
    frac=',' not in ss and float(ss)>=2 and '.' not in ss
    pts=[i/(int(ss)-1) for i in range(int(ss))] if frac else [float(x) for x in ss.split(',')]
    y0=0
    for x in pts:
        y=pg.evaluate('x=>x*(document.documentElement.scrollHeight-innerHeight)',x) if frac else pg.evaluate('x=>x*(window.__unit||innerHeight)',x)
        # glide there, the way a person would, so scroll-driven physics gets its run-up
        for k in range(1,13):
            pg.evaluate('y=>scrollTo(0,y)',y0+(y-y0)*k/12);pg.wait_for_timeout(28)
        y0=y;pg.wait_for_timeout(1100);im.append(Image.open(io.BytesIO(pg.screenshot())).convert('RGB'))
    print(E[:5]);b.close()
ch=round(cell*h/w);n=max(1,1920//cell) if w>700 else 9;n=min(n,len(im)) if w<700 else (3 if len(im)==9 and cell>=480 else n)
s=Image.new('RGB',(n*cell,-(-len(im)//n)*ch))
for i,x in enumerate(im):s.paste(x.resize((cell,ch),Image.LANCZOS),(i%n*cell,i//n*ch))
s.save(out)
