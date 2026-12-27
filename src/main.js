import './style.css'
import * as T from 'three'
import {R,metal,leather,keyGeo,KINDS,letter,glyph,lock,seam,stadium,polyShape,ext,stitches,UW} from './things.js'
import {BG,backdrop,gouges,scars,pager} from './screen.js'
import {doormat} from './mat.js'
import {audio} from './sound.js'
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],root=document.documentElement,PI=Math.PI
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,lin=(a,b,x)=>clamp((x-a)/(b-a)),ss=(a,b,x)=>{x=lin(a,b,x);return x*x*(3-2*x)},V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=c=>new T.Color(c)
const back=t=>{t=clamp(t);const c=2.2;return 1+(c+1)*(t-1)**3+c*(t-1)**2}
const still=matchMedia('(prefers-reduced-motion: reduce)').matches||/[?&]still/.test(location.search)
let gl;if(!still)try{gl=new T.WebGLRenderer({canvas:$('#gl'),antialias:false,depth:false,powerPreference:'high-performance'})}catch(e){gl=null}
if(gl){root.classList.add('live');start()}

function start(){
const END=14.45,coarse=matchMedia('(pointer: coarse)').matches,small=coarse||innerWidth<700
let dpr=Math.min(devicePixelRatio,1.5),w=1,h=1,asp=1,tall=false,W=10
const spacer=document.body.appendChild(document.createElement('div'));$('main').after(spacer)

/* our own multisampled buffer: the page itself gets turned and swung about at the end of the pipe */
const buf=new T.WebGLRenderTarget(4,4,{samples:4,colorSpace:T.SRGBColorSpace,internalFormat:'RGBA8'});buf.isXRRenderTarget=true
const pg=pager(buf.texture)
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;gl.toneMapping=T.NoToneMapping
const scene=new T.Scene(),D=5/Math.tan(12*PI/180),cam=new T.PerspectiveCamera(24,1,2,80)
{const s=new T.Scene(),q=(c,i,x,y,z,a,b)=>{const m=new T.Mesh(new T.PlaneGeometry(a,b),new T.MeshBasicMaterial({color:C(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)}
 s.background=C('#dcd6d2');q('#fff',5.5,-6,7,6,5,4);q('#fff',3.2,3,3,10,3,9);q('#fff',2.4,-5,-2,9,1.2,8);q('#ffe9d0',3,9,2,2,3,9);q('#2a2030',1,0,-8,4,16,5);q('#2a2030',1,6,1,9,1.6,10);q('#fff',2,0,9,-2,12,2);q('#1c1424',1,-1.500,6,9,2,4)
 const pm=new T.PMREMGenerator(gl);scene.environment=pm.fromScene(s,.02).texture;scene.environmentIntensity=.95;pm.dispose()}
const sun=new T.DirectionalLight('#fff4e2',2.6);sun.castShadow=true;sun.shadow.mapSize.setScalar(small?1024:2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;sun.shadow.radius=2;sun.position.set(-9,12,17);scene.add(sun,sun.target)
const bg=backdrop(),gou=gouges(),scar=scars();scene.add(bg,gou,scar)
const shM=new T.ShadowMaterial({color:'#1a0526',opacity:.42,depthWrite:false}),wall=new T.Mesh(new T.PlaneGeometry(60,30),shM);wall.position.z=-1.5;wall.receiveShadow=true;wall.renderOrder=-5;scene.add(wall)

/* ---------- the keys ---------- */
const N=small?320:560,GN=small?300:380,METAL=['#ffb62e','#ffb62e','#ff9d1f','#cdd3e2','#b9c1d4','#ff7a45'].map(C),CAP=['#ff2f8e','#0fbf6a','#1748ff','#ff3a1d','#170d2b','#fff'].map(C)
const km=metal({key:true,rough:.27}),sets=Array.from({length:KINDS},()=>[]),K=[]
for(let i=0;i<N;i++){const k=i<8?[0,1,3,2,4,5,1,0][i]:Math.min(5,[0,1,2,3,4,0,1,4,3,2,5,0][R()*12|0]);const o={i,k,p:V(),q:new T.Quaternion(),s:0,n:sets[k].length,met:i<8?[0,3,5,2,0,5,4,0][i]:R()*6|0,r:[R(),R(),R(),R(),R(),R()],a:0,off:V()};sets[k].push(o);K.push(o)}
const IM=sets.map((l,k)=>{const g=keyGeo(k);g.setAttribute('iCap',new T.InstancedBufferAttribute(new Float32Array(l.length*3),3));g.setAttribute('iWord',new T.InstancedBufferAttribute(new Float32Array(l.length),1));const m=new T.InstancedMesh(g,km,l.length);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;l.forEach((o,i)=>{o.im=m;m.setColorAt(i,METAL[o.met]);const c=CAP[o.i==4?0:(o.r[0]*6)|0];g.attributes.iCap.setXYZ(i,c.r,c.g,c.b)});scene.add(m);return m})
const eu=new T.Euler(),M=new T.Matrix4(),q1=new T.Quaternion(),q2=new T.Quaternion(),v1=V(),v2=V(),v3=V(),Zx=V(0,0,1)
const rot=(o,x,y,z,ord='ZYX')=>o.q.setFromEuler(eu.set(x,y,z,ord))

/* flood: where each key comes to rest */
let pile=[]
function layPile(){const ks=tall?.86:.98;pile=K.map((o,i)=>{const f=i/N,x=((i*.754877+.31)%1*2-1)*(W/2+.7),bump=Math.exp(-x*x/(W*W*.12))*1.3-.65;return{x,y:lerp(-6.2,6.6,f)+bump*(1-Math.abs(f-.5))+(o.r[1]-.5)*1.4,z:(o.r[2]-.35)*2.1,rx:(o.r[3]-.5)*.9,ry:(o.r[4]-.5)*1.1,rz:o.r[5]*6.283,s:ks*(.9+o.r[0]*.3),t:lerp(1.95,3.2,Math.pow(f,.92))}})}

/* knolled: every key gets a cell, sorted by colour, and a few of them get to be a word */
const FONT={S:['0111','1000','0110','0001','1110'],H:['1001','1001','1111','1001','1001']}
let grid={}
function layGrid(){const y0=tall?-2.95:-2.95,y1=5.35,Wd=W+1.2,ar=3.75,A=Wd*(y1-y0+.4)/GN;let cw=Math.sqrt(A/ar);let cols=Math.floor(Wd/cw);cw=Wd/cols;let rows=Math.floor(GN/cols),ch=(y1-y0+.35)/rows;const px=(tall?cols*W/Wd-1.4:cols-11)/14,pr=Math.max(1,Math.floor((rows-1)/5)),ww=14*px,c0=(cols-ww)/2,r0=Math.min(rows-5*pr,Math.max(1,Math.ceil((rows-5*pr)/2)))
  K.forEach(o=>o.gx=99);const ord=K.slice(0,GN).sort((a,b)=>(a.k-b.k)*10+(a.met-b.met));grid={cw,ch,cols,rows,s:Math.min(ch/2.78,cw/.71),y0};IM.forEach(m=>m.geometry.attributes.iWord.array.fill(0))
  ord.forEach((o,n)=>{const c=Math.floor(n/rows),r=n%rows,out=c>=cols;o.gx=out?99:-Wd/2+cw*(c+.5);o.gy=y1+.17-ch*(r+.5);let on=0;const cc=Math.floor((c+.5-c0)/px),rr=Math.floor((r-r0)/pr);if(!out&&cc>=0&&cc<14&&rr>=0&&rr<5){const L='SHH'[Math.floor(cc/5)],x=cc%5;if(L&&x<4)on=+FONT[L][rr][x]}o.word=on;o.im.geometry.attributes.iWord.array[o.n]=on;o.c=c;o.rw=r
    0})
  IM.forEach(m=>m.geometry.attributes.iWord.needsUpdate=true)}

/* ---------- words ---------- */
const BR=metal({color:'#ffb01f',rough:.26,env:1.3}),NI=metal({color:'#cfd6ea',rough:.27,env:1.25}),WH=leather('#fff6e6'),CO=leather('#8c2f06')
const mk=(t,kind,mat,th)=>[...t].filter(c=>c!=' '&&c!='/').map((c,i)=>{const g=letter(c,kind,mat,th);g.visible=false;scene.add(g);g.i=i;g.th=0;g.om=0;return g})
const WD={
 jan:{L:mk('JANGLE','k',BR),sets:[['JAN','GLE'],['JA','NG','LE']],box:()=>tall?[0,-.1,W*.93,6.9,.22]:[0,-.3,W*.86,7.3,.18],stretch:()=>tall?1.18:1},
 shh:{L:mk('SHH.','p',WH,'#ff3a1d'),sets:[['SHH.'],['S','H','H.']],box:()=>tall?[0,.1,W*.9,8.2,.16]:[0,-.1,W*.9,7,.2]},
 no1:{L:mk('NO.','k',NI),sets:[['NO.']],box:nb},no2:{L:mk('NO.','k',BR),sets:[['NO.']],box:nb},no3:{L:mk('ALSONO.','k',BR),sets:[['ALSO','NO.']],box:nb},oh:{L:mk('OH.','k',BR),sets:[['OH.']],box:nb},
 neat:{L:mk('NEAT.','p',CO,'#fff2cf'),sets:[['NEAT.'],['NE','AT.']],box:()=>tall?[0,2.15,W*.9,4.1,.16]:[0,2.3,W*.85,5,.14]}}
function nb(){return tall?[0,2.35,W*.9,2.5,.14]:[-W*.245,-.1,W*.405,7.4,.14]}
function layWords(){for(const k in WD){const o=WD[k],[cx,cy,mw,mh,gap]=o.box(),st=o.stretch?.()||1;let best;for(const set of o.sets){if(k=='shh'&&!tall&&set.length>1)continue;const ws=set.map(r=>[...r].reduce((a,c)=>a+glyph[c].w+.07,-.07)),F=Math.min(mw/Math.max(...ws),mh/((set.length+(set.length-1)*gap)*st));if(!best||F>best.F)best={set,ws,F}}
  o.F=best.F;o.st=st;const H=(best.set.length+(best.set.length-1)*gap)*o.F*st;let n=0;best.set.forEach((r,ri)=>{let x=cx-best.ws[ri]*o.F/2;const base=cy+H/2-o.F*st*(1+ri*(1+gap));for(const c of r){const l=o.L[n++],g=glyph[c];l.hx=x+g.h[0]*o.F;l.hy=base+g.h[1]*o.F*st;l.row=ri;l.mid=x+g.w*o.F/2;l.my=base+o.F*st/2;x+=(g.w+.07)*o.F}})
  o.rows=best.set.length}}
/* big ring wires the letters hang from */
const wireM=metal({color:'#f4f6ff',rough:.2,env:1.4}),RR=26,wires=[0,1,2].map(()=>{const m=new T.Mesh(new T.TorusGeometry(RR,.085,10,160,1).rotateZ(-PI/2-.5),wireM);m.castShadow=true;scene.add(m);return m}),links=WD.jan.L.map(()=>{const m=new T.Mesh(new T.TorusGeometry(1,.17,8,26),wireM);m.castShadow=true;scene.add(m);return m})
const arc=x=>RR-Math.sqrt(RR*RR-x*x)

/* ---------- the bunch ---------- */
const NB=small?17:21,B=Array.from({length:NB},(_,j)=>({o:K[j+0],th:0,om:0,ph:0,op:0}))
const ring=new T.Mesh(new T.TorusGeometry(1,.075,12,60),wireM),cord=new T.Mesh(new T.CylinderGeometry(.13,.13,1,10),leather('#ff2f8e'));ring.castShadow=cord.castShadow=true;scene.add(ring,cord)
const rg={p:V(0,3),v:V(),a:V(),E:0,hx:0,hy:0,on:false,shakes:0,dir:0}
/* a paper tag, for honesty */
const tag=(()=>{const c=document.createElement('canvas');c.width=512;c.height=300;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,512,300);x.fillStyle='#170d2b';x.font='88px Dela, sans-serif';x.textAlign='center';const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const dr=()=>{x.fillStyle='#fff';x.fillRect(0,0,512,300);x.fillStyle='#170d2b';x.font='70px Dela, sans-serif';x.fillText('WHAT IS',256,138);x.fillText('THIS FOR?',256,232);t.needsUpdate=true};document.fonts.load('92px Dela').then(dr);dr()
 const s=polyShape([[-.72,-.3],[-.5,-.12],[.5,-.12],[.72,-.3],[.72,-1.0],[-.72,-1.0]]),g=new T.ExtrudeGeometry(s,{depth:.03,bevelEnabled:false}),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+.72)/1.44,(p.getY(i)+1.06)/.88);const m=new T.Mesh(g,new T.MeshStandardMaterial({map:t,roughness:.8}));m.castShadow=true;scene.add(m);return m})()

/* ---------- lock ---------- */
const LK=lock();scene.add(LK.g);const HIT=[6.42,6.92,7.42],HOLE=V(0,-.15,.5)
/* ---------- the strip of leather ---------- */
const BW=()=>tall?1.5:2.5,band=new T.Group();{const s=polyShape([[-.5,-8],[.5,-8],[.5,8],[-.5,8]]);band.m=new T.Mesh(ext(s,.3,.06),leather('#8c2f06'));band.m.castShadow=true;band.add(band.m);const L=[];for(const x of[-.42,.42])for(let y=-7;y<7;y+=.24)L.push(x,y,PI/2,.15);band.s=stitches(L,'#fff2cf',.026,0,0,.225);band.add(band.s);scene.add(band)}
/* ---------- the organiser: a folded strap, two posts. my own, not a copy of theirs ---------- */
const org=new T.Group();{const out=stadium(.66,-2.72,0,16),s=polyShape(out),st=seam(stadium(.545,-2.72,0,16),.15),post=new T.CylinderGeometry(.2,.2,.1,28).rotateX(PI/2);for(const z of[-.42,.42]){const m=new T.Mesh(ext(s,.12,.05),CO);m.position.z=z;m.castShadow=m.receiveShadow=true;org.add(m);if(z>0){const q=stitches(st,'#fff2cf',.017,0,0,z+.125);org.add(q);for(const y of[0,-2.72]){const p=new T.Mesh(post,NI);p.position.set(0,y,z+.15);p.castShadow=true;const c=new T.Mesh(new T.BoxGeometry(.24,.045,.03),new T.MeshBasicMaterial({color:'#170d2b'}));c.position.set(0,y,z+.2);c.rotation.z=y?.5:-.7;org.add(p,c)}}}
 const back=new T.Mesh(ext(polyShape(stadium(.5,-2.9,-2.7,10)),.7,.02),CO);back.castShadow=true;org.add(back);scene.add(org)}
/* ---------- mat ---------- */
const mat=doormat(small?16:26);scene.add(mat)

/* ---------- sizes ---------- */
let unit=1,lw=0,S=0,now=0,last=0,vel=0
const LP={p:V(),s:1},FP={}
function fit(){w=innerWidth;const H=$('#gl').clientHeight;if(coarse&&w==lw&&Math.abs(H-h)<130&&h>1)return;lw=w;h=H;asp=w/h;tall=asp<.8;W=10*asp;unit=Math.min(innerHeight,1000);window.__unit=unit;spacer.style.height=END*unit+innerHeight+'px'
  cam.aspect=asp;cam.updateProjectionMatrix();res();BG.asp.value=asp;const r=Math.max(W/2,5)+2.5,c=sun.shadow.camera;Object.assign(c,{left:-r,right:r,top:7.5,bottom:-7.5,near:5,far:40});c.updateProjectionMatrix()
  layWords();layPile();layGrid();if(tall){LP.p.set(0,-1.35,0);LP.s=.64}else{LP.p.set(W*.245,-.35,0);LP.s=1.14}
  const Fm=tall?[W*1.02,7.1,["YOU'RE",'HOME.']]:[W*.8,8.6,["YOU'RE",'HOME.']];mat.fit(...Fm);mat.w=Fm[0];mat.h=Fm[1];const bw=BW();band.m.scale.set(bw,1,1);band.bw=bw;band.s.scale.set(1,1,1);{const m=band.s;let i=0;for(const x of[-1,1])for(let y=-7;y<7;y+=.24)m.setMatrixAt(i++,M.compose(v1.set(x*(bw/2-.17),y,.225),q1.setFromEuler(eu.set(0,0,PI/2)),v2.set(.13,1,1)));m.instanceMatrix.needsUpdate=true}}
function res(){gl.setPixelRatio(dpr);gl.setSize(w,h,false);buf.setSize(gl.domElement.width,gl.domElement.height)}

/* ---------- pointer ---------- */
const ptr={x:0,y:0,t:-9,on:false,down:false,sx:0,sy:0,k:0,wx:0,wy:0}
const wx=x=>(x/w-.5)*W,wy=y=>(.5-y/h)*10
addEventListener('pointermove',e=>{ptr.x=wx(e.clientX);ptr.y=wy(e.clientY);ptr.t=now;ptr.on=true},{passive:true})
$('#gl').addEventListener('pointerdown',e=>{ptr.x=wx(e.clientX);ptr.y=wy(e.clientY);ptr.t=now;ptr.on=true;if(e.pointerType=='mouse')e.preventDefault();if(S>3.75&&S<5.65){rg.on=true;rg.id=e.pointerId;rg.gx=rg.p.x-ptr.x;rg.gy=rg.p.y-ptr.y;if(Math.hypot(rg.gx,rg.gy)>3){rg.gx=0;rg.gy=1.5}root.classList.add('grab');try{$('#gl').setPointerCapture(e.pointerId)}catch(x){}}})
const drop=()=>{rg.on=false;root.classList.remove('grab')};addEventListener('pointerup',drop);addEventListener('pointercancel',drop);document.addEventListener('pointerleave',()=>ptr.on=false)
$('#gl').addEventListener('touchmove',e=>{if(rg.on&&Math.abs(rg.v.x)>4&&e.cancelable)e.preventDefault()},{passive:false})
/* the arrow keys shake too, and so does a real phone */
addEventListener('keydown',e=>{if(S>3.9&&S<5.6&&(e.key=='ArrowLeft'||e.key=='ArrowRight'||e.key=='s')){rg.v.x+=(e.key=='ArrowLeft'?-1:e.key=='s'?Math.sign(Math.sin(now*20)):1)*34;rg.v.y+=9;wake()}})
let mo=null;const motion=()=>addEventListener('devicemotion',e=>{const a=e.accelerationIncludingGravity;if(!a||a.x==null)return;if(mo&&S>3.75&&S<5.65){const dx=a.x-mo.x,dy=a.y-mo.y;if(Math.hypot(dx,dy)>3){rg.v.x-=dx*2.6;rg.v.y-=dy*2;if(Math.sign(dx)!=mo.d)wake();mo.d=Math.sign(dx)}}mo={x:a.x,y:a.y,d:mo?.d}})
if(window.DeviceMotionEvent&&!DeviceMotionEvent.requestPermission)motion()
if(coarse)$('#how').textContent='Drag the ring. Or shake your actual phone.'
$('#snd').onclick=e=>{const on=audio.toggle();e.target.textContent=on?'Mute':'Sound on';e.target.setAttribute('aria-pressed',on);if(on&&window.DeviceMotionEvent?.requestPermission&&!mo)DeviceMotionEvent.requestPermission().then(r=>r=='granted'&&motion()).catch(()=>{})}
const goTo=s=>scrollTo(0,s*unit);$$('[data-s]').forEach(a=>a.onclick=e=>{e.preventDefault();goTo(+a.dataset.s)})
function wake(){rg.shakes++;$('#nb').textContent=rg.shakes;$('#nbt').textContent=rg.shakes<2?'neighbour awake':rg.shakes<12?'neighbours awake':rg.shakes<30?'neighbours awake, and a dog':'neighbours awake. They have a group chat now.'}

/* ---------- scenes ---------- */
const COL={ind:C('#211c86'),red:C('#ff3a1d'),yel:C('#ffc400'),cob:C('#1737ff'),org:C('#ff6a00'),vio:C('#7a1fff'),tur:C('#00b3a4'),mag:C('#ff2a8a'),sky:C('#7fd4ff'),lim:C('#c3f01e'),pin:C('#ff9ccf')}
const slam=(a,b,mode=0,k=0,lean=0)=>{BG.a.value.copy(COL[a]);BG.b.value.copy(COL[b]);BG.mode.value=mode;BG.k.value=k;BG.lean.value=lean}
let ink='',nav='',theme='';const inks=(a,b,c)=>{if(ink!=a)root.style.setProperty('--ink',ink=a);if(nav!=b)root.style.setProperty('--nav',nav=b);if(theme!=c)$('meta[name=theme-color]').content=theme=c}
function colours(s){BG.pk.value=s<1.62?1:0;gou.visible=s>.02&&s<1.62;gou.u.s.value=s
  const dk='#170d2b',mouth=v2.copy(HOLE).multiplyScalar(LP.s).add(LP.p);BG.c.value.set(mouth.x/5,mouth.y/5);const far=asp+1.6
  if(s<1.62)slam('ind','red');else if(s<3.9)slam('red','yel',1,lerp(1.15,-1.05,ss(3.5,3.88,s)));else if(s<6)slam('yel','cob',3,lerp(-asp-.8,asp+.8,ss(5.58,5.92,s)),.6)
  else if(s<HIT[1]-.05)slam('cob','org',2,far*lin(HIT[0],HIT[0]+.09,s));else if(s<HIT[2]-.05)slam('org','vio',2,far*lin(HIT[1],HIT[1]+.09,s));else if(s<9.1)slam('vio','tur',2,far*lin(HIT[2],HIT[2]+.09,s))
  else if(s<11.3)slam('mag','sky',3,bandX(s)/5,.12);else if(s<13)slam('sky','lim',1,lerp(1.1,-1.1,ss(11.36,11.74,s)));else slam('lim','pin',3,lerp(-asp-.8,asp+.8,ss(13.05,13.34,s)),-.6)
  inks(s<3.7||s>5.75&&s<9.1?'#fff':dk,s<1.45||s>3.52&&s<5.7||s>9.1?dk:'#fff','#'+(BG.k.value>.2||s<1.62?BG.a:BG.b).value.getHexString())
  shM.opacity=s<1.62?.55:.4;}
const bandX=s=>lerp(-W/2-BW()/2-1.2,W/2+BW()/2+1.2,ss(9.82,10.6,s)*.5+.5*lin(9.82,10.6,s))

/* 1: the pocket */
let jolt=0
function pocket(s,dt){const on=s<1.75,o=WD.jan;wires.forEach((m,i)=>m.visible=on&&i<o.rows);if(!on){for(const l of o.L)l.visible=false;links.forEach(l=>l.visible=false);return}
  const go=lin(1.22,1.62,s),f=go*go*15,step=Math.sin(now*5.2);jolt-=dt;let hit=0;if(jolt<0&&dt){jolt=.42+Math.random()*.3;o.L.forEach(l=>l.om+=(Math.random()-.5)*2.6)}
  o.L.forEach((l,i)=>{const n=Math.max(1,Math.ceil(dt/.01)),d=dt/n;for(let j=0;j<n;j++){l.om+=(-l.th*46-l.om*2.1+vel*(i%2?-1:1)*(5+i))*d;l.th+=l.om*d}l.th=clamp(l.th,-.62,.62)
    const nx=o.L[i+1];if(nx&&nx.row==l.row&&nx.th-l.th<-.15){const a=l.om;l.om=nx.om*.8;nx.om=a*.8;const c=(l.th+nx.th)/2;l.th=c+.075;nx.th=c-.075;hit+=Math.abs(l.om-nx.om)}
    l.visible=true;const y=l.hy+arc(l.hx)*.6+step*.05-f*(1+i*.13),F=o.F;l.position.set(l.hx,y,.2+.12*(i%2));l.scale.set(F,F*o.st,F);l.rotation.set(go*i*.4,go*(i%2?2:-2)+l.th*.5,l.th+[-.07,.05,-.03,.06,-.05,.04][i]+go*(i%2?3:-2.4))
    const k=links[i];k.visible=true;k.position.set(l.hx,y+.13*F*.75,.2+.12*(i%2));k.scale.setScalar(.16*F);k.rotation.set(0,1.1+l.th,l.th*.6)})
  wires.forEach((m,i)=>{const l=o.L.find(l=>l.row==i);if(!l)return;m.position.set(0,l.hy+RR*1+.2*o.F+step*.05+go*go*9,.25);m.scale.set(1.28,1,1)})
  if(hit>1.5&&s>.02)audio.play('clink',clamp(hit*.05,.1,.5))
  /* the big ones, right up against your face */
  const H=tall?[[-2.55,-3.3,2.2,2.95,1.4],[2.6,-1.2,2.4,-2.95,1.5],[2.6,4.6,2.6,-.12,1.1],[-2.75,4.9,1.4,.2,1.2],[1.9,-6.6,3,-2.9,1.3]]:[[-9.3,-2.2,2.6,2.0,2.5],[9.2,-1.2,2.8,-1.9,2.7],[-8.3,4.9,1.5,.35,1.9],[9.4,-6.6,3,-2.6,2.2],[-10.6,-5.6,2.5,2.2,1.9]]
  H.forEach(([x,y,z,r,sc],i)=>{const k=K[i],j=Math.sin(now*(3.1+i)+i*2)*.09+clamp(vel*.09,-.5,.5)*(i%2?1:-1);k.p.set(x*(1-z*.035)*(1+go*1.2),y*(1-z*.03)+step*.12+Math.sin(now*7+i)*.04-f*(i%2?1.2:.9),z);rot(k,.15,(i%2?-.5:.45)+j,r+j);k.s=sc})
  return clamp(Math.abs(vel)*.3+.18)}

/* 2: shh, and the answer */
let poured=0
function flood(s,dt){const on=s>1.5&&s<4,o=WD.shh;const dr=lin(3.5,3.98,s);let deep=0
  o.L.forEach((l,i)=>{const u=lin(1.5+i*.035,1.72+i*.035,s);l.visible=on&&u>0&&s<3.98;if(!l.visible)return;const hitT=ss(2.0+i*.12,3,s),g=dr*dr*13;const k=back(u);l.position.set(l.hx,l.hy-hitT*.5+Math.sin(hitT*9)*.04-g*(1+i*.1),-.5);l.scale.setScalar(o.F*k);l.rotation.set(0,0,hitT*[-.16,.1,-.09,.4][i]+dr*(i%2?1:-1))})
  if(!on)return 0;let falling=0
  K.forEach((k,i)=>{const p=pile[i],u=(s-p.t+.2)/.2;if(u<=0){if(s>1.75)k.s=0;return}const c=clamp(u),a=1-c*c,b=u>1?Math.exp(-(u-1)*5)*Math.abs(Math.sin((u-1)*7))*.35:0;if(u<1.4)falling++
    const de=(k.r[2]*.35+(p.x/W+.5)*.25),dd=lin(3.45+de*.4,3.86+de*.2,s),g=dd*dd*17,jig=clamp(Math.abs(vel)*.06,0,.12)
    k.p.set(p.x*(1-a*.25)+Math.sin(now*31+i)*jig*.4,p.y+a*(13-p.y*.4)+b-g,p.z+a*1.5);rot(k,p.rx+a*5*(k.r[3]-.5)+dd*2*(k.r[1]-.5),p.ry+a*4*(k.r[4]-.5),p.rz+a*7*(k.r[5]-.5)+Math.sin(now*37+i*2)*jig+dd*3*(k.r[0]-.5));k.s=p.s})
  if(falling>poured&&dt)audio.play('clink',.22);poured=falling
  return clamp(falling/40+Math.abs(vel)*.08*(s>2.1)+(dr>0&&dr<1?.8:0))}

/* 3: the bunch */
const RS=()=>tall?.85:1.15
function bunch(s,dt){const on=s>3.6&&s<6.1;ring.visible=cord.visible=tag.visible=on;if(!on){rg.E=0;return 0}
  const inn=1-ss(3.66,4.02,s),out=ss(5.55,5.95,s),hx=tall?0:W*.2,hy=(tall?.35:2.35)+inn*14+out*15,rs=RS()
  let tx=hx,ty=hy;if(rg.on){tx=clamp(ptr.x+rg.gx,-W/2,W/2);ty=clamp(ptr.y+rg.gy,-3.5,4.6)}
  const n=Math.max(1,Math.ceil(dt/.006)),d=dt/n,kk=rg.on?420:120,cc=rg.on?26:5.5;let E=0
  for(let q=0;q<n;q++){const ax=(tx-rg.p.x)*kk-rg.v.x*cc+(rg.on?0:vel*(tall?2:4)*Math.sin(now*9)),ay=(ty-rg.p.y)*kk-rg.v.y*cc;rg.v.x+=ax*d;rg.v.y+=ay*d;rg.p.x+=rg.v.x*d;rg.p.y+=rg.v.y*d
    B.forEach((b,j)=>{const L=1.2+(j*7%5)*.12,rest=(j/(NB-1)-.5)*(tall?1.55:1.9);b.om+=(-(62+ay)*Math.sin(b.th-rest*.55)/L-clamp(ax,-900,900)*Math.cos(b.th)/L*.62+(rest-b.th)*24-b.om*(2.3+(j%4)*.4))*d;b.om=clamp(b.om,-46,46);b.th+=b.om*d;if(b.th>PI*1.4)b.th-=PI*2;if(b.th<-PI*1.4)b.th+=PI*2})}
  const dir=Math.abs(rg.v.x)>13?Math.sign(rg.v.x):0;if(dir&&dir!=rg.dir){rg.dir=dir;if(rg.on){wake();for(let i=0;i<2;i++)scar.add_(rg.p.x/W*2+(Math.random()-.5)*1.1,rg.p.y/5-Math.random()*1.1,Math.random()*1.2-.6+(dir<0?PI:0),.12+Math.random()*.4,.004+Math.random()*.006,asp)}}
  ring.position.set(rg.p.x,rg.p.y,.1);ring.scale.setScalar(1.12*rs);ring.rotation.set(0,.32,clamp(-rg.v.x*.012,-.5,.5));const top=rg.p.y+1.12*rs;v1.set(hx,Math.max(9,top+2),0);v2.set(rg.p.x,top,.1);cord.position.copy(v1).add(v2).multiplyScalar(.5);cord.scale.y=v1.distanceTo(v2);cord.quaternion.setFromUnitVectors(v3.set(0,1,0),v1.sub(v2).normalize())
  B.forEach((b,j)=>{const a=-PI/2+clamp((j/(NB-1)-.5)*1.9+b.th*.35,-1.5,1.5),r=1.12*rs;E+=Math.abs(b.om);const o=b.o;o.p.set(rg.p.x+Math.cos(a)*r,rg.p.y+Math.sin(a)*r,-.55+((j*8)%NB)/NB*1.9);rot(o,.1*Math.sin(j*3),((j*5%7)/7-.5)*1.15+clamp(b.om*.02,-.6,.6),b.th);o.s=(tall?1.55:2.35)*(.86+.2*((j*3)%5)/5)})
  {const b=B[NB>>1],o=b.o;tag.position.set(o.p.x-.1,o.p.y-.05,1.9);tag.scale.setScalar(tall?1.15:1.5);tag.rotation.set(0,.12,b.th*1.1+.22)}
  rg.E=lerp(rg.E,clamp(E/NB/13),1-Math.exp(-dt*9));return clamp(rg.E*1.1+.03)*(1-out)}

/* 4: the lock */
const TR=[{i:0,t:HIT[0]},{i:3,t:HIT[1]},{i:4,t:HIT[2]}];let bonks=-1
function door(s,dt){const on=s>5.55&&s<9.1;LK.g.visible=on;for(const k of['no1','no2','no3','oh'])if(!on)WD[k].L.forEach(l=>l.visible=false);if(!on)return 0
  const e=back(lin(5.72,6.02,s)),gw=TR.reduce((a,t)=>a+back(lin(t.t,t.t+.1,s)),0)*(1-ss(7.98,8.1,s)),L={s:LP.s*(1+gw*.11),p:v2.copy(LP.p).add(v1.set(tall?0:gw*.35,tall?-gw*.12:0,0)).clone()};LK.g.position.copy(L.p);LK.g.scale.setScalar(L.s*Math.max(.001,e));let sh=0;TR.forEach(t=>{const u=s-t.t;if(u>-.02&&u<.3)sh+=Math.sin(u*75)*Math.exp(-u*13)});const open=ss(7.98,8.1,s),turn=ss(8.36,8.64,s)
  LK.g.rotation.set(sh*.06,(tall?0:-.3)*(1-ss(8.1,8.34,s))+sh*.1+ (ptr.on?ptr.sx*.05:0),sh*.05+(1-lin(5.72,6.02,s))*3)
  const n=TR.filter(t=>s>t.t).length,blink=now%3.7<.13?1:0;LK.eyes.forEach(q=>{const sd=q.side,a=[-.05,.26,.42,.62][n]*sd;q.rotation.z=lerp(a+Math.sin(now*.9+sd)*.03,-.55*sd+turn*PI,open);q.scale.set(1+open*.2,(1+open*.2)*(blink?.55:1),1)})
  const no=(k,t,end)=>{const o=WD[k];o.L.forEach((l,i)=>{const u=lin(t+i*.02,t+.14+i*.02,s),g=lin(end-.13+i*.012,end+.02+i*.012,s);l.visible=u>0&&g<1;if(!l.visible)return;const b=back(u);v1.copy(HOLE).multiplyScalar(L.s).add(L.p);l.position.set(lerp(v1.x,l.hx,b),lerp(v1.y,l.hy,b)-g*g*12,.9);l.scale.setScalar(Math.max(.001,o.F*b));l.rotation.set(0,0,(1-b)*1.5+sh*.1*(i%2?1:-1)+[-.05,.06,-.03,.04,.05,-.05,.03][i]+g*(i-1)*.5)})}
  no('no1',HIT[0],HIT[1]);no('no2',HIT[1],HIT[2]);no('no3',HIT[2],7.98);no('oh',8.02,99)
  const kh=v3.copy(HOLE).applyEuler(LK.g.rotation).multiplyScalar(L.s).add(L.p).clone(),ks=(tall?1.35:2.15),from=tall?V(.62,-.62,1.0):V(.52,-.66,.98);const dir=from.clone().normalize()
  const put=(o,tipd,dr,roll,sc)=>{q1.setFromUnitVectors(v1.set(0,1,0),dr);q2.setFromAxisAngle(dr,roll);o.q.copy(q2.multiply(q1));o.p.copy(kh).addScaledVector(dr,2.42*sc+tipd);o.s=sc}
  TR.forEach((t,j)=>{const u=s-t.t;if(u<-.36||u>.34){return}const o=K[t.i];const inn=1-ss(-.36,-.02,u),jab=u>-.04&&u<.14?Math.abs(Math.sin((u+.04)*52))*.42:0,go=lin(.14,.34,u);put(o,inn*13+jab,dir,(j==1?2.6:-.5)+inn*2+(u>0&&u<.14?Math.sin(u*90)*.12:0),ks);if(go>0){o.p.x+=go*go*(tall?4:9);o.p.y+=go*3.5-go*go*15;o.p.z+=go*2;q1.setFromAxisAngle(v1.set(.3,.4,-1).normalize(),go*7);o.q.premultiply(q1)}})
  if(s>7.62){const o=K[0],a=ss(7.62,7.86,s),b=ss(7.88,8.0,s);v2.copy(dir).lerp(v1.set(tall?.1:.16,-.16,1),a).normalize();put(o,(1-a)*13-b*2.5*ks*.62,v2.clone(),lerp(3.5,PI/2,a),ks);if(a<=0)o.s=0}
  const m=n+(s>8?1:0);if(m!=bonks){if(bonks>=0&&dt&&m>bonks){audio.play(m==4?'clunk':'bonk',.9)}bonks=m}
  const U=pg.U;U.c.value.set(L.p.x/5,L.p.y/5+.02);U.flat_.value.copy(COL.tur).convertLinearToSRGB();U.r.value=tall?asp*1.5:1.22;return clamp(Math.abs(sh)*.5)}
function paging(s){const U=pg.U,t=ss(8.36,8.64,s),o=lin(8.68,9.1,s);U.turn.value=s<9.1?t*PI/2:0;U.door.value=s<9.1?o*o*(3-2*o)*PI/2:0;U.next.value.copy(COL.mag).convertLinearToSRGB();const a=s<9.1&&s>8.36,cl=s>8.6?1:0;if(paging.c!==cl){if(paging.c!=null&&cl&&s<9.3)audio.play('clunk',1);paging.c=cl}return a}

/* 5: chaos, one strip of leather, order */
let hushed=null
function order(s,dt){const on=s>=9.1&&s<11.9;band.visible=on&&s>9.78&&s<10.64;if(!on)return 0;const bx=bandX(s),G=grid,clr=s>11.36,live=ptr.on&&now-ptr.t<2.5;let ch=0
  band.position.set(bx,0,2.6);band.rotation.set(0,.0,.12);band.scale.setScalar(1)
  const burst=1-ss(9.06,9.26,s);ptr.k=lerp(ptr.k,live&&s>10.62&&!clr?1:0,1-Math.exp(-dt*7));UW.value=ss(10.3,10.62,s)
  const wave=s>10.6?1:0;if(wave!==hushed){if(hushed!=null&&wave&&dt){audio.play('snap',1);audio.hush();order.t=now}hushed=wave}
  const kick=order.t!=null?Math.exp(-(now-order.t)*14)*Math.sin((now-order.t)*60)*.1:0
  const ex=tall?.62:1.7,r0=tall?3.3:2.5,r1=tall?9.2:7.9
  K.forEach((k,i)=>{const lx=k.gx+k.gy*.12,swept=k.gx<90&&bx>lx
    if(!swept){ // still in orbit round the complaint
      const f=(i*.618034)%1,r=Math.sqrt(lerp(r0*r0,r1*r1,f))*(1+burst*1.3),a=i*2.39996+(now*1.5+s*5)*(4.2/r+.25),tw=now*9+i;k.p.set(Math.cos(a)*r*ex+Math.sin(tw*1.3)*.07,Math.sin(a)*r+Math.cos(tw)*.07,(k.r[2]-.3)*2.2)
      if(k.p.x+k.p.y*.12<bx){k.s=0;return}
      ch++;rot(k,(k.r[3]-.5)*1.2+Math.sin(tw*.5)*.3,(k.r[4]-.5)*1.2+Math.cos(tw*.4)*.3,a+(k.r[5]-.5)*.9+Math.sin(tw*.7)*.15);k.s=(tall?.42:.52)+k.r[0]*.42;return}
    const fl=k.c%2?-1:1;k.p.set(k.gx,k.gy+fl*G.s*1.12+kick,0)
    if(clr){const d=k.rw%2?1:-1,u=lin(11.34+(k.rw%5)*.012,11.7+(k.rw%5)*.012,s);k.p.x+=d*u*u*(W*1.4+2)}
    let a=0;if(ptr.k>.01){const dx=ptr.x-k.gx,dy=ptr.y-k.gy,r2=dx*dx+dy*dy;a=(fl<0?Math.atan2(-dx,dy):Math.atan2(dx,-dy))*Math.exp(-r2/(tall?5:26))*ptr.k*(k.word?0:1)}
    k.a+=(a-k.a)*(1-Math.exp(-dt*(k.word?20:9)));rot(k,0,0,k.a+(fl<0?PI:0));v1.set(0,-G.s*1.12,0).applyQuaternion(k.q);k.p.x-=v1.x;k.p.y-=v1.y+fl*G.s*1.12;k.s=G.s})
  return ch/N>.004?clamp(.25+ch/N):0}

/* 6: neat */
const FAN=()=>tall?{p:V(.85,-1.75),s:1.15,b:0,a:[2.0,2.45,2.9,3.38,3.85]}:{p:V(-W*.1,-2.3),s:2.4,b:-PI/2,a:[1.24,1.41,1.58,1.75,1.92]}
let flick=-1
function neat(s,dt){const on=s>11.6&&s<13.4,o=WD.neat,F=FAN();org.visible=on;const inn=1-ss(11.62,11.86,s),out=ss(13.04,13.32,s);let cnt=0
  o.L.forEach((l,i)=>{const u=back(lin(11.66+i*.03,11.86+i*.03,s)),st=ss(11.95+i*.06,12.05+i*.06,s);l.visible=on&&u>0;if(!l.visible)return;l.scale.setScalar(Math.max(.001,o.F*u));l.position.set(l.hx+out*(W+3),l.hy+[-.3,.35,-.42,.28,.2][i]*(1-st)*o.F*.5,-.75);l.rotation.set(0,0,[.3,-.36,.28,-.42,.5][i]*(1-back(st)))})
  if(!on)return 0;const sway=ptr.on?ptr.sx*.04:0;org.position.set(F.p.x-(tall?0:inn*10)+out*(W+4),F.p.y-(tall?inn*8:0),.6);org.scale.setScalar(F.s);org.rotation.set(tall?-.06:0,tall?.12:0,F.b+sway)
  for(let i=0;i<5;i++){const k=K[[0,1,3,2,4][i]],u=lin(11.9+i*.06,12.06+i*.06,s),b=back(u);if(u>.5)cnt++;k.p.set(0,0,(i-2)*.135).multiplyScalar(F.s).applyEuler(org.rotation).add(org.position);const th=lerp(F.b,F.a[i],b)+sway*(1+i*.4);rot(k,0,0,th);k.s=F.s*.97;tips[i]={x:k.p.x+Math.sin(th)*2.62*F.s,y:k.p.y-Math.cos(th)*2.62*F.s,u}}
  if(cnt!=flick){if(flick>=0&&cnt>flick&&dt)audio.play('clink',.3,.7);flick=cnt}
  if(!tall)$$t.forEach((a,i)=>{const t=tips[i];if(t)a.style.transform=`translate(${((t.x+.25)/W+.5)*w}px,${(.5-t.y/10)*h}px) translateY(-50%)`})
  return 0}
const tips=[],$$t=$$('.links a')

/* 7: home */
let landed=null
function home(s,dt){const on=s>13.02;mat.visible=on;if(!on)return 0;const u=lin(13.02,13.36,s),f=1-u*u,b=u>=1?Math.exp(-(s-13.36)*16)*Math.sin((s-13.36)*40)*.05:0
  mat.position.set(0,(tall?.25:.55)+f*13,-.5);mat.rotation.set(-.62+f*1.2+b,0,-.045+f*.5)
  const k=K[0],d=lin(13.58,13.8,s),g=1-d*d,bo=d>=1?Math.exp(-(s-13.8)*18)*Math.abs(Math.sin((s-13.8)*26))*.9:0,sc=tall?1.25:1.75;const px=tall?1.25:mat.w*.27,py=tall?-1.9:-1.75
  if(d>0){v1.set(px,py,.36+g*11+bo).applyEuler(mat.rotation).add(mat.position);k.p.copy(v1);q1.setFromEuler(mat.rotation);rot(k,g*3+bo*.4,g*2,-1.15+g*5);k.q.premultiply(q1);k.s=sc}
  mat.U.K.value.set(px-1.1*sc*.9,py-.45*sc*.9,1.25*sc,d>=1?1:0);v1.set(ptr.x,ptr.y,0);mat.U.P.value.set(ptr.x,(ptr.y-mat.position.y)/Math.cos(.62),0,lerp(mat.U.P.value.w,ptr.on&&now-ptr.t<1.5?1:0,1-Math.exp(-dt*6)))
  const l=d>=1?1:0;if(l!==landed){if(landed!=null&&l&&dt){audio.play('clink',.5,.8);audio.play('bonk',.25)}landed=l}return 0}

/* ---------- run ---------- */
const caps=$$('[data-in]').map(e=>({e,a:+e.dataset.in,b:+e.dataset.out,o:-1}));let nF=0,slow=0,rat=false,pS=0
function frame(t,once){
  if(!once)requestAnimationFrame(frame);if(document.hidden||!once&&scrollY>spacer.offsetHeight+innerHeight*.2){last=t;return}
  const raw=(t-last)/1000,dt=once?0:clamp(raw,0,.05);last=t;now+=dt;const goal=clamp(scrollY/unit,0,END),jump=Math.abs(goal-S)>1.4;let ds=(goal-S)*(1-Math.exp(-dt*10));if(S>6.2&&S<7.7)ds=clamp(ds,-1.3*dt,1.3*dt)/* never more than three colour slams a second */;S=jump?goal:S+ds;const s=S;vel=lerp(vel,dt&&!jump?clamp((s-pS)/dt,-5,5):0,.25);pS=s
  ptr.sx=lerp(ptr.sx,ptr.on?ptr.x/W*2:0,1-Math.exp(-dt*4));ptr.sy=lerp(ptr.sy,ptr.on?ptr.y/5:0,1-Math.exp(-dt*4))
  for(const k of K)k.s=0
  colours(s);let E=0;E=Math.max(E,pocket(s,dt)||0);E=Math.max(E,flood(s,dt));const eb=bunch(s,dt);E=Math.max(E,eb,door(s,dt),order(s,dt));neat(s,dt);home(s,dt);if(s<10.2||s>11.9)UW.value=0
  if(!s&&nF<3)E=0;audio.jangle(s>1.62&&s<2?0:E,dt)
  for(const k of K){k.im.setMatrixAt(k.n,M.compose(k.p,k.q,v1.setScalar(k.s||1e-5)))}for(const m of IM)m.instanceMatrix.needsUpdate=true
  scar.visible=s>3.9&&s<5.95;scar.material.uniforms.al.value=1-ss(5.55,5.9,s);if(s<3.5||s>6)if(scar.dirty!==0){scar.clear_();scar.dirty=0}if(scar.visible)scar.dirty=1
  /* the page rattles with it */
  const rr=eb>.3?(eb-.3)*1.4:0;if(rr>0||rat){rat=rr>0;root.classList.toggle('rattle',rat);const j=()=>(Math.random()-.5)*2*rr;root.style.setProperty('--rx',(j()*9).toFixed(1)+'px');root.style.setProperty('--ry',(j()*7).toFixed(1)+'px');root.style.setProperty('--rr',(j()*.5).toFixed(2)+'deg')}
  const px=s<9.1&&s>5.6?0:ptr.sx,bob=s<1.6?Math.sin(now*5.2)*.05:0;cam.position.set(px*.5,-ptr.sy*-.25+bob,D);cam.lookAt(0,bob*.5,0)
  for(const c of caps){const o=Math.min(ss(c.a,c.a+.08,s),1-ss(c.b-.07,c.b,s));if(Math.abs(o-c.o)>.004||o==0&&c.o!=0||o==1&&c.o!=1){c.o=o;c.e.style.opacity=o.toFixed(3);c.e.style.visibility=o>.02?'visible':'hidden'}}
  paging(s);gl.setRenderTarget(buf);gl.setClearColor(0,1);gl.render(scene,cam);gl.setRenderTarget(null);gl.render(pg.s,cam)
  if(!once&&nF++>90&&raw<.2){slow=lerp(slow,raw,.03);if(slow>.021&&dpr>.8){dpr=Math.max(.8,dpr*.85);slow=.012;res()}}
  if(nF==2)root.classList.add('go');window.__stat={n:nF,dpr,tri:gl.info.render.triangles}}
fit();addEventListener('resize',fit);S=pS=clamp(scrollY/unit,0,END);rg.p.y=14
gl.compile(scene,cam)
if(location.hash){const a=$(`[data-s][href="${location.hash}"]`);if(a)goTo(+a.dataset.s)}
requestAnimationFrame(frame);window.__go=goTo
}
