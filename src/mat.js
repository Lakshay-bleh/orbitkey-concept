/* the doormat: real bristles, drawn as a stack of thin slices */
import * as T from 'three'
import {glyph} from './things.js'
export function doormat(shells){
  const g=new T.Group(),cv=document.createElement('canvas'),tx=new T.CanvasTexture(cv);tx.anisotropy=4
  const U={t:{value:tx},size:{value:new T.Vector2(1,1)},H:{value:.34},K:{value:new T.Vector4(0,0,0,0)},P:{value:new T.Vector4(0,0,0,0)}}
  const geo=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1,1,1));geo.instanceCount=shells;geo.setAttribute('lv',new T.InstancedBufferAttribute(new Float32Array(shells).map((_,i)=>i/(shells-1)),1))
  const m=new T.Mesh(geo,new T.ShaderMaterial({uniforms:U,vertexShader:`attribute float lv;uniform vec2 size;uniform float H;varying vec2 p;varying float l;void main(){l=lv;p=position.xy*size;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,lv*H,1.);}`,
   fragmentShader:`uniform sampler2D t;uniform vec2 size;uniform vec4 K,P;varying vec2 p;varying float l;
   float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
   void main(){float pr=P.w*exp(-dot(p-P.xy,p-P.xy)*1.6);vec2 dir=normalize(p-P.xy+.0001);vec2 q=(p-dir*pr*l*l*.42)*15.;vec2 i=floor(q),f=fract(q)-.5;float r=h2(i),r2=h2(i+31.7);f+=(vec2(r,r2)-.5)*(.4+l*.5);
    vec2 c=(i+.5)/15.;vec2 e=size*.5-abs(c);float ed=min(e.x,e.y);
    float kd=length((c-K.xy)*vec2(1.,.55));float mx=(.72+.28*r)*(1.-.55*K.w*smoothstep(K.z,K.z*.3,kd))*(1.-.35*pr)*smoothstep(-.02,.09,ed);
    if(l>mx||length(f)>.52*(1.-.6*l/mx)&&l>.001)discard;
    float ink=texture2D(t,c/size+.5).r;float bd=step(.2,ed)*(1.-step(.34,ed));vec3 co=mix(vec3(.93,.5,.1),vec3(1.,.68,.2),r2);vec3 dk=mix(vec3(.05,.015,.07),vec3(.12,.05,.16),r2);
    vec3 o=mix(co,dk,max(step(.5,ink),bd));float s=l/mx;o*=mix(.2,1.12,s*s*.6+s*.4)*(.86+.24*r);gl_FragColor=linearToOutputTexel(vec4(o,1.));}`}))
  m.frustumCulled=false
  const sh=new T.Mesh(new T.BoxGeometry(1,1,.16),new T.MeshBasicMaterial({color:'#3a1605'}));sh.castShadow=true;sh.position.z=-.08;g.add(sh,m);g.U=U
  g.fit=(w,h,lines)=>{U.size.value.set(w,h);sh.scale.set(w,h,1);const S=Math.min(150,1500/Math.max(w,h));cv.width=w*S;cv.height=h*S;const x=cv.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,cv.width,cv.height);x.fillStyle='#fff';const pad=.62,W=w-pad*2,gap=.3
    const ls=lines.map(t=>{let a=0;const L=[...t].map(c=>{const o=[c,a];a+=glyph[c].w+(c=="'"?.02:.06);return o});return{L,w:a-.06}});let hs=ls.map(l=>W/l.w);const tot=hs.reduce((a,b)=>a+b)+gap*(ls.length-1),k=(h-pad*2)/tot
    let y=pad;const sy=Math.min(3.7,k);const used=hs.reduce((a,b)=>a+b*sy,0)+gap*(ls.length-1);y=(h-used)/2;ls.forEach((l,i)=>{const F=hs[i];const base=y+F*sy;for(const[c,a]of l.L){x.beginPath();for(const p of glyph[c].p){for(let j=0;j<p.length;j+=2){const X=(pad+(a+p[j])*F)*S,Y=(base-p[j+1]*F*sy)*S;j?x.lineTo(X,Y):x.moveTo(X,Y)}x.closePath()}x.fill('evenodd')}y=base+gap});tx.dispose();tx.needsUpdate=true}
  return g}
