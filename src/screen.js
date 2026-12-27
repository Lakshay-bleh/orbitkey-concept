/* the flat colours behind, the gouges in them, and the page itself turning like a lock */
import * as T from 'three'
import {R} from './things.js'
const N=`float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`
/* mode 0 flat a, 1 b above a line, 2 b inside a circle, 3 b left of a leaning line */
export const BG={a:{value:new T.Color()},b:{value:new T.Color()},mode:{value:0},k:{value:0},c:{value:new T.Vector2()},asp:{value:1},pk:{value:0},t:{value:0},lean:{value:0}}
export function backdrop(){const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:BG,depthTest:false,depthWrite:false,vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,1.,1.);}',
 fragmentShader:`uniform vec3 a,b;uniform vec2 c;uniform float k,asp,pk,t,lean;uniform int mode;varying vec2 q;${N}
 void main(){vec2 p=vec2(q.x*asp,q.y);vec3 o=a;
  if(pk>0.){ // inside of a pocket: twill, a hem, two rows of orange stitching, daylight up top
   float e=.66-.2*cos(p.x*1.1/max(asp,.7))+.02*sin(p.x*7.+1.);float d=q.y-e+.06*(1.-pk);
   float tw=smoothstep(.25,.6,sin((p.x+p.y*1.25)*150.)*.5+.5);vec3 cl=a*(.82+.3*tw)*(1.+.25*(vn(p*vec2(90.,24.))-.5));cl*=.72+.55*smoothstep(-1.9,.6,q.y);
   float hem=smoothstep(-.2,-.195,d);cl*=1.+.35*hem;cl*=1.-.55*smoothstep(-.235,-.2,d)*(1.-hem);
   for(int i=0;i<2;i++){float y=abs(d+(i==0?.16:.045))-.0075;float s=p.x*17.+float(i)*.4;float x=abs(fract(s)-.5)-.33;float th=1.-smoothstep(-.002,.003,max(y,x*.05));cl=mix(cl,vec3(1.,.36,.04),th);}
   vec3 li=mix(vec3(1.,.42,.05),vec3(1.,.72,.1),smoothstep(0.,.6,d));o=mix(cl,li,smoothstep(-.004,.004,d));o=mix(o,o*.55,smoothstep(-.03,0.,d)*(1.-smoothstep(0.,.004,d)));}
  if(mode==1)o=mix(o,b,step(k+.0*p.x,q.y));
  if(mode==2)o=mix(o,b,step(length(p-c),k));
  if(mode==3)o=mix(o,b,step(p.x+q.y*lean,k));
  o*=1.03-.05*dot(q,q)*.7;gl_FragColor=linearToOutputTexel(vec4(o,1.));gl_FragColor.rgb+=(h2(gl_FragCoord.xy)-.5)/110.;}`}))
 m.frustumCulled=false;m.renderOrder=-20;return m}

/* gouges: every one is a tapered strip that is cut from one end to the other as you scroll */
export function gouges(){
  const P=[],A=[],B=[],n=230,quad=(x,y,an,l,w,t0,d,z)=>{for(const[u,v]of[[0,-1],[1,-1],[1,1],[0,-1],[1,1],[0,1]]){P.push(u,v,z);A.push(x,y,an,l);B.push(w,t0,d)}}
  for(let i=0;i<n;i++){const k=i/n,x=R(1,-1),y=R(1.05,-1.05),an=R(.9,-.9)+(R()>.5?Math.PI:0)+(R()>.8?1.2:0),l=.35+R()*1.1,w=.004+R()*.012+k*.012,t=.06+1.02*Math.pow(k,.8),g=1+(R()*4|0);for(let j=0;j<g;j++)quad(x+Math.sin(an)*j*.035/1.4,y+Math.cos(an)*j*.045,an+R(.05,-.05),l*R(1.1,.7),w*R(1.3,.5),t+j*.006,.07+R()*.08,i)}
  for(let i=0;i<13;i++){const y=1.12-i/12*2.24,f=i%2;quad(f?1.25:-1.25,y,(f?Math.PI:0)+R(.13,-.13),2.9,.135,1.0+i*.026+R()*.02,.14,n+i)} // then the paint comes off in sheets
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('A',new T.Float32BufferAttribute(A,4));g.setAttribute('B',new T.Float32BufferAttribute(B,3))
  const U={s:{value:0},asp:BG.asp,b:{value:new T.Color('#ff3a1d')}}
  const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,side:T.DoubleSide,
   vertexShader:`attribute vec4 A;attribute vec3 B;uniform float s,asp;varying vec2 q;varying float gr,L,W,sd;void main(){gr=clamp((s-B.y)/B.z,0.,1.);float u=position.x,v=position.y;q=vec2(u,v);sd=position.z;float sx=B.x>.1?asp*1.02:1.;L=A.w*sx;W=B.x;
    vec2 d=vec2(cos(A.z),sin(A.z)),n=vec2(-d.y,d.x);vec2 p=vec2(A.x*asp,A.y)+d*u*L+n*v*W*1.3+n*sin(u*2.6+position.z)*W*(B.x>.1?.25:1.4);if(gr<=0.)p=vec2(9.);gl_Position=vec4(p.x/asp,p.y,0.,1.);}`,
   fragmentShader:`uniform vec3 b;varying vec2 q;varying float gr,L,W,sd;${N}
   void main(){float x=q.x*L,bigg=step(.1,W);float n=vn(vec2(x*42.+sd*7.,sd))*.5+vn(vec2(x*130.,sd+3.))*.3;float edge=(.7+n*.4)*mix(smoothstep(0.,.08,q.x)*smoothstep(1.,.75,q.x)*.8+.2,1.,bigg);float v=abs(q.y);if(v>edge||q.x>gr+(vn(vec2(q.y*6.,sd))-.5)*.03)discard;
    float r=v/edge;vec3 c=b;float hi=smoothstep(.62,1.,r);float up=step(0.,q.y);
    float st=vn(vec2(q.y*(bigg>.5?26.:7.)+sd,x*1.5));c*=1.-.1*st;c=mix(c,up>.5?vec3(.25,.01,.05):vec3(1.,.8,.62),hi*mix(.85,.55,bigg));gl_FragColor=linearToOutputTexel(vec4(c,1.));}`}))
  m.frustumCulled=false;m.renderOrder=-19;m.u=U;return m}

/* scratches left on the glass when the bunch gets rude */
export function scars(max=70){const g=new T.BufferGeometry(),P=new Float32Array(max*18),V=new Float32Array(max*12);g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(V,2));let i=0
  const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,uniforms:{al:{value:1}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`varying vec2 q;uniform float al;${N}void main(){float e=(.35+.65*vn(vec2(q.x*60.,q.y>0.?1.:4.)))*sin(clamp(q.x,0.,1.)*3.14159);if(abs(q.y)>e)discard;gl_FragColor=vec4(q.y>0.?vec3(1.):vec3(.35,.2,0.),(q.y>0.?.95:.6)*al);}`}))
  m.frustumCulled=false;m.renderOrder=40
  m.add_=(x,y,an,l,w,asp)=>{const d=[Math.cos(an),Math.sin(an)],k=i++%max;[[0,-1],[1,-1],[1,1],[0,-1],[1,1],[0,1]].forEach(([u,v],j)=>{P.set([(x*asp+d[0]*u*l-d[1]*v*w)/asp,y+d[1]*u*l+d[0]*v*w,0],(k*6+j)*3);V.set([u,v],(k*6+j)*2)});g.attributes.position.needsUpdate=g.attributes.uv.needsUpdate=true}
  m.clear_=()=>{P.fill(0);g.attributes.position.needsUpdate=true;i=0};return m}

/* last pass: copy, or turn a disc of the page, or swing the whole page on its hinge */
export function pager(tex){
  const U={t:{value:tex},asp:BG.asp,c:{value:new T.Vector2()},r:{value:1},turn:{value:0},door:{value:0},flat_:{value:new T.Color()},next:{value:new T.Color()},sh:{value:new T.Vector2()}}
  const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,toneMapped:false,vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`uniform sampler2D t;uniform float asp,r,turn,door;uniform vec2 c,sh;uniform vec3 next,flat_;varying vec2 q;
   vec3 page(vec2 p){float sd=1.;if(turn>0.){vec2 d=p-c;float l=length(d);if(l<r){float s=sin(-turn),k=cos(turn);d=mat2(k,s,-s,k)*d;p=c+d;}sd=1.-.75*exp(-abs(l-r)*mix(300.,70.,smoothstep(0.,.3,turn)))-(l>r?.32*smoothstep(.16,0.,l-r)*smoothstep(0.,.3,turn):0.);}
    vec2 u=vec2(p.x/asp,p.y)*.5+.5;vec2 g=abs(u-.5);return (max(g.x,g.y)>.5?flat_:texture2D(t,u).rgb)*sd;}
   void main(){vec2 p=vec2(q.x*asp,q.y)+sh;vec3 o;
    if(door<=0.)o=page(p);else{float D=3.6,s=sin(door),k=cos(door),e=D*(p.x+asp)/(D*k-p.x*s);float y=p.y*(D+e*s)/D;vec3 nx=next;
      float ed=-asp+2.*asp*k;nx*=1.-.5*smoothstep(1.4,0.,p.x+asp)*(1.-door/1.5708)-.0;
      if(e>=0.&&e<=2.*asp&&abs(y)<=1.&&D*k-p.x*s>0.)o=page(vec2(e-asp,y))*(1.-.6*s*(.35+.65*(1.-e/(2.*asp))));else{o=nx;float th=.05;float e2=D*(p.x-th*s+asp)/(D*k-(p.x-th*s)*s);if(e2>0.&&e2<=2.*asp&&abs(p.y*(D+e2*s)/D)<=1.)o=vec3(.95,.6,.12);}}
    gl_FragColor=vec4(o,1.);}`}));m.frustumCulled=false;const s=new T.Scene();s.add(m);return{s,U}}
