"""be rude to it: shake with mouse, keys and touch, point at the tidy keys, brush the mat, sound on/off, tab order, ?still. python tools/toy.py URL OUTDIR"""
import sys
from playwright.sync_api import sync_playwright
url,out=sys.argv[1],sys.argv[2]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=vulkan','--enable-gpu','--ignore-gpu-blocklist'])
    E=[]
    def page(w,h,m=False,**k):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=m,is_mobile=m,device_scale_factor=2 if m else 1,**k);g=c.new_page()
        g.on('console',lambda m:m.type in('error','warning') and E.append(m.text[:300]));g.on('pageerror',lambda e:E.append(str(e)[:300]));g.goto(url);g.wait_for_timeout(2500);return g
    g=page(1366,768);n=lambda:g.inner_text('#nb')+' '+g.inner_text('#nbt')
    g.click('#snd');print('sound:',g.inner_text('#snd'))
    g.evaluate('__go(4.7)');g.wait_for_timeout(3000);print('at rest',n(),'rattle',g.evaluate("document.documentElement.classList.contains('rattle')"));g.screenshot(path=out+'/t0.png')
    g.mouse.move(950,300);g.mouse.down()
    for i in range(14):
        g.mouse.move(950+(330 if i%2 else -330),300+(i%3)*50,steps=4);g.wait_for_timeout(60)
        if i==12:g.screenshot(path=out+'/t1.png')
    g.mouse.up();print('mouse',n());g.keyboard.press('ArrowLeft');g.keyboard.press('ArrowRight');print('keys',n())
    g.evaluate('__go(10.9)');g.wait_for_timeout(1500);g.mouse.move(500,330,steps=8);g.wait_for_timeout(700);g.screenshot(path=out+'/t2.png')
    g.evaluate('__go(14.4)');g.wait_for_timeout(1500);g.mouse.move(600,350,steps=8);g.wait_for_timeout(500);g.screenshot(path=out+'/t3.png')
    g.click('#snd');print('sound:',g.inner_text('#snd'));print('overflow x',g.evaluate('document.documentElement.scrollWidth>innerWidth'));g.evaluate('scrollTo(0,1e6)');g.wait_for_timeout(600);g.screenshot(path=out+'/t4.png');g.context.close()
    g=page(390,844,True);g.evaluate('__go(4.7)');g.wait_for_timeout(2500);cd=g.context.new_cdp_session(g);T=lambda t,x,y:cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[] if t=='touchEnd' else [{'x':x,'y':y}]})
    T('touchStart',195,380)
    for i in range(80):
        T('touchMove',195+(150 if (i//5)%2 else -150)*((i%5)+1)/5,380);g.wait_for_timeout(14)
        if i==66:g.screenshot(path=out+'/t5.png')
    T('touchEnd',0,0);print('touch',g.inner_text('#nb'));g.context.close()
    g=b.new_context(viewport={'width':1366,'height':768}).new_page();g.goto(url+'?still');g.wait_for_timeout(1500);g.screenshot(path=out+'/s0.png',full_page=True)
    print('still live?',g.evaluate("document.documentElement.classList.contains('live')"),g.evaluate('document.documentElement.scrollHeight'),g.evaluate('scrollWidth=document.documentElement.scrollWidth'))
    print(E[:5]);b.close()
