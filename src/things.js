/* keys, locks, leather: all drawn from scratch */
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import G from './glyphs.json'
const PI=Math.PI
let sd=11;export const R=(a=1,b=0)=>b+(sd=sd*16807%2147483647)/2147483647*(a-b) // same mess every visit

const NOISE=`
float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
`
/* one metal for everything that jangles. pl marks the plastic caps, wd the enamelled keys */
export const UW={value:0}
export function metal(o={}){
  const m=new T.MeshStandardMaterial({color:o.color??'#fff',metalness:1,roughness:o.rough??.3,envMapIntensity:o.env??1.25})
  m.onBeforeCompile=s=>{s.uniforms.uW=UW
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
     varying vec3 vLP,vLN,vTx,vTy;varying float vPl,vWd;varying vec3 vCap;
     #ifdef KEY
     attribute float pl;attribute vec3 iCap;attribute float iWord;
     #endif`)
     .replace('#include <begin_vertex>',`#include <begin_vertex>
     vLP=position;vLN=normal;mat3 kim=mat3(1.);
     #ifdef USE_INSTANCING
     kim=mat3(instanceMatrix);
     #endif
     vTx=normalize(normalMatrix*(kim*vec3(1,0,0)));vTy=normalize(normalMatrix*(kim*vec3(0,1,0)));vPl=0.;vWd=0.;vCap=vec3(0.);
     #ifdef KEY
     vPl=pl;vCap=iCap;vWd=iWord;
     #endif`)
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
     varying vec3 vLP,vLN,vTx,vTy;varying float vPl,vWd;varying vec3 vCap;uniform float uW;${NOISE}
     float gAO;`)
     .replace('#include <color_fragment>',`#include <color_fragment>
     float en=vWd*uW,dr=(1.-vWd)*uW;gAO=1.;diffuseColor.rgb=mix(diffuseColor.rgb,vCap,vPl);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.33,.66,.92),vec3(.17,.46,.7),vPl),dr);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.0,.012),en*(1.-vPl));if(vPl>.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,0.,.012),en);
     float fc=smoothstep(.8,.95,abs(vLN.z));
     ${o.key?`float bl=fc*(1.-vPl)*smoothstep(-.86,-.92,vLP.y)*smoothstep(-2.36,-2.3,vLP.y);float gx=(vLP.x+.045)/.042;float gv=bl*(1.-smoothstep(.75,1.,abs(gx)));diffuseColor.rgb*=1.-.62*gv;`:`float gx=0.,gv=0.;`}
     float sc=fc*(1.-vPl)*(vn(vec2(vLP.x*${o.key?'17.':'9.'}+vLP.y*2.,vLP.y*${o.key?'120.':'95.'}-vLP.x*11.))-.5);diffuseColor.rgb*=1.+sc*.035;`)
     .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
     roughnessFactor=mix(roughnessFactor+sc*.1,.42,max(vPl,en));`)
     .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
     metalnessFactor*=1.-max(vPl,en);`)
     .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
     normal=normalize(normal+vTx*(gv*gx*.7+sc*.015)+vTy*sc*.028);`)}
  m.defines={...m.defines,...(o.key?{KEY:1}:{})};m.customProgramCacheKey=()=>o.key?'key':'metal';return m}
export function leather(color){
  const m=new T.MeshStandardMaterial({color,roughness:.56,metalness:0,envMapIntensity:.55})
  m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vLP,vTx,vTy;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLP=position;vTx=normalize(normalMatrix*vec3(1,0,0));vTy=normalize(normalMatrix*vec3(0,1,0));')
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vLP,vTx,vTy;${NOISE}
     float gr(vec2 p){vec2 i=floor(p),f=fract(p);float d=1.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),o=vec2(h2(i+g),h2(i+g+7.7));d=min(d,length(g+o-f));}return d;}`)
     .replace('#include <color_fragment>','#include <color_fragment>\nvec2 lp=vLP.xy*GS;float g0=gr(lp);diffuseColor.rgb*=.95+.08*(1.-g0)+.1*(vn(vLP.xy*2.3)-.5);')
     .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+.3*(vTx*(gr(lp+vec2(.12,0.))-g0)+vTy*(gr(lp+vec2(0.,.12))-g0))/.5);')}
  m.defines={...m.defines,GS:'44.'};return m}

/* ---------- keys: the hole sits at the origin, so every key swings where a key swings ---------- */
const BITE=[.13,.05,.1,.03,.13,.07]
function blade(s,k=0){ // teeth on the right-hand side
  const b=[];let y=-.98;for(let i=0;i<6;i++){const d=.15-BITE[(i+k*2)%6]*1.15;b.push([.15,y],[d,y-.075],[d,y-.125]);y-=.2}
  s.lineTo(.15,-.8);b.forEach(p=>s.lineTo(...p));s.lineTo(.15,-2.26);s.lineTo(0,-2.42);s.lineTo(-.15,-2.3);s.lineTo(-.15,-.8)}
function bow(k){const s=new T.Shape(),c=-.3,pts=[],a0=-PI/2+.3,a1=PI*1.5-.3,n=k==2?0:k==0||k==4?22:26
  if(k==1){const r=.5,q=.17;[[r,c-r+q],[r,c+r-q],[r-q,c+r],[-r+q,c+r],[-r,c+r-q],[-r,c-r+q]].forEach(p=>pts.push(p));pts.unshift([r-q*.9,c-r+.02]);pts.push([-r+q*.9,c-r+.02])}
  else if(k==2){for(let i=0;i<6;i++){const a=-PI/6+i*PI/3+.0;pts.push([Math.cos(a)*.58,c+Math.sin(a)*.58])}pts.pop()}
  else for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,r=k==3?.44+.12*Math.abs(Math.cos((a-PI/2)*1.5)):.52;pts.push([Math.cos(a)*r,c+Math.sin(a)*r])}
  s.moveTo(-.15,-.8);pts.reverse().forEach(p=>s.lineTo(...p));blade(s,k);s.closePath()
  const h=new T.Path();h.absellipse(0,0,.105,.105,0,PI*2,true);s.holes.push(h);if(k==3){const q=new T.Path();q.absellipse(0,-.36,.13,.13,0,PI*2,true);s.holes.push(q)}return s}
const flag=(g,v)=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');g.setAttribute('pl',new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(v),1));return g}
const ext=(s,d,b=.014,cs=6)=>new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:1,curveSegments:cs}).translate(0,0,-d/2)
export const KINDS=6
export function keyGeo(k){
  if(k==5){const s=new T.Shape();[[0,-1.86],[.42,-1.86],[.42,-2.0],[.27,-2.0],[.27,-2.1],[.42,-2.1],[.42,-2.3],[0,-2.3]].forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p))
    return mergeGeometries([flag(new T.TorusGeometry(.4,.085,8,26).scale(1,.82,1).translate(0,-.33,0),0),flag(new T.CylinderGeometry(.085,.085,1.75,12).translate(0,-1.55,0),0),flag(new T.CylinderGeometry(.14,.14,.09,12).translate(0,-.8,0),0),flag(new T.CylinderGeometry(.12,.12,.07,12).translate(0,-.94,0),0),flag(new T.SphereGeometry(.1,10,8).translate(0,-2.42,0),0),flag(ext(s,.09,.012),0)])}
  const g=[flag(ext(bow(k),.085),0)]
  if(k==4){const s=new T.Shape(),n=26;for(let i=0;i<=n;i++){const a=-PI/2+.42+(PI*2-.84)*i/n;const p=[Math.cos(a)*.6,-.3+Math.sin(a)*.6];i?s.lineTo(...p):s.moveTo(...p)}s.lineTo(-.25,-1.02);s.lineTo(.25,-1.02);const h=new T.Path();h.absellipse(0,0,.13,.13,0,PI*2,true);s.holes.push(h);g.push(flag(ext(s,.15,.035,8),1))}
  return mergeGeometries(g)}

/* ---------- letters: teeth = key steel, plain = stitched leather ---------- */
const path=(c,P)=>{const p=new P();for(let i=0;i<c.length;i+=2)i?p.lineTo(c[i],c[i+1]):p.moveTo(c[0],c[1]);p.closePath();return p}
const shape=cs=>{const s=path(cs[0],T.Shape);s.holes=cs.slice(1).map(c=>path(c,T.Path));return s}
const cache={};export const glyph=G
export function letterGeo(ch,kind){return cache[ch+kind]??=(()=>{const s=shape(kind=='k'?G[ch].k:G[ch].p),h=G[ch].h
  return ext(s,kind=='k'?.13:.17,kind=='k'?.02:.045,8).translate(-h[0],-h[1],0)})()} // hung from its hole
export function stitches(list,color,r=.011,dx=0,dy=0,z=.13){const n=list.length/4,g=new T.CapsuleGeometry(r,1,3,6).rotateZ(PI/2),m=new T.InstancedMesh(g,new T.MeshStandardMaterial({color,roughness:.7}),n),M=new T.Matrix4(),q=new T.Quaternion()
  for(let i=0;i<n;i++){const[x,y,a,l]=list.slice(i*4,i*4+4);m.setMatrixAt(i,M.compose(new T.Vector3(x+dx,y+dy,z),q.setFromEuler(new T.Euler(0,0,a)),new T.Vector3(Math.max(.01,l-r),1,1)))}
  m.frustumCulled=false;return m}
export function letter(ch,kind,mat,thread){const g=new T.Group(),m=new T.Mesh(letterGeo(ch,kind),mat);m.castShadow=m.receiveShadow=true;g.add(m);if(kind=='p'){const s=stitches(G[ch].s,thread,.0125,-G[ch].h[0],-G[ch].h[1],.128);g.add(s)}g.ch=ch;g.g=G[ch];return g}

/* a row of stitches round any closed outline */
export function seam(pts,step){const o=[];let c=0;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),an=Math.atan2(b[1]-a[1],b[0]-a[0]);let t=step-c;for(;t<=l;t+=step)o.push(a[0]+(b[0]-a[0])*t/l,a[1]+(b[1]-a[1])*t/l,an,step*.62);c=l-(t-step)}return o}
export const stadium=(r,y0,y1,n=14)=>{const p=[];for(let i=0;i<=n;i++){const a=PI*i/n;p.push([Math.cos(a)*r,y1+Math.sin(a)*r])}for(let i=0;i<=n;i++){const a=PI+PI*i/n;p.push([Math.cos(a)*r,y0+Math.sin(a)*r])}return p}
export const polyShape=p=>{const s=new T.Shape();p.forEach((q,i)=>i?s.lineTo(...q):s.moveTo(...q));s.closePath();return s}
export {ext}

/* ---------- the lock: two screws for eyes, a keyhole for a mouth ---------- */
export function lock(){
  const g=new T.Group(),steel=metal({color:'#b4bccf',rough:.34}),brass=metal({color:'#ffb52e',rough:.28}),dark=new T.MeshBasicMaterial({color:'#07060f'})
  const ring=(r,i,d,b,m,z)=>{const s=new T.Shape();s.absarc(0,0,r,0,PI*2);if(i){const h=new T.Path();h.absarc(0,0,i,0,PI*2,true);s.holes.push(h)}const q=new T.Mesh(ext(s,d,b,40),m);q.position.z=z;q.castShadow=q.receiveShadow=true;g.add(q);return q}
  ring(3.35,1.32,.7,.14,steel,0);const back=new T.Mesh(new T.CircleGeometry(1.5,32),dark);back.position.z=-.3;g.add(back)
  const ps=new T.Shape();ps.absarc(0,0,1.24,0,PI*2);const k=new T.Path(),a0=-PI/2+.42;k.absarc(0,.2,.4,a0,a0+PI*2-.84,false);k.lineTo(-.3,-.78);k.lineTo(.3,-.78);k.closePath();ps.holes.push(k)
  const plug=new T.Group(),pm=new T.Mesh(ext(ps,.8,.05,40),brass);pm.position.z=.12;pm.castShadow=pm.receiveShadow=true;plug.add(pm);g.add(plug)
  const eyes=[-1,1].map(x=>{const e=new T.Group(),s=new T.Mesh(new T.LatheGeometry([[0,.3],[.3,.27],[.5,.17],[.6,0],[.6,-.1]].map(p=>new T.Vector2(...p)).reverse(),30).rotateX(PI/2),brass);s.castShadow=s.receiveShadow=true;const b=new T.Mesh(new T.BoxGeometry(1.02,.2,.2),dark);b.position.z=.235;e.add(s,b);e.position.set(x*1.55,1.72,.52);e.side=x;g.add(e);return e})
  return{g,plug,eyes}}
