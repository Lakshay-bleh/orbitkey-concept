/* every clink is made here, sample by sample: no recordings */
let ac,out,B={},on=false,last=0
const buf=(d,f)=>{const n=ac.sampleRate*d|0,b=ac.createBuffer(1,n,ac.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=f(i/ac.sampleRate,i/n);return b}
const clink=()=>{const f=2100+Math.random()*3300,p=[1,1.47+Math.random()*.1,2.09,2.76+Math.random()*.2,3.9].map((r,i)=>({w:f*r*6.283,a:[.5,.42,.3,.24,.12][i]*(0.6+Math.random()*.6),k:18+i*17+Math.random()*16}));return buf(.32,(t,u)=>{let v=0;for(const q of p)v+=Math.sin(q.w*t)*q.a*Math.exp(-t*q.k);return(v+(Math.random()-.5)*Math.exp(-t*420))*.42*(1-u)})}
const thud=(f,k,g=.8)=>buf(.4,(t,u)=>(Math.sin(6.283*f*t*(1-.35*u))*Math.exp(-t*k)+(Math.random()-.5)*.7*Math.exp(-t*k*5))*g*(1-u))
function make(){ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.gain.value=0;const c=ac.createDynamicsCompressor();c.threshold.value=-16;c.ratio.value=7;out.connect(c).connect(ac.destination)
  B.clink=Array.from({length:12},clink);B.bonk=[thud(170,16)];B.clunk=[thud(88,11,1)];B.leather=[buf(.5,(t,u)=>(Math.random()-.5)*.5*Math.sin(Math.PI*u)**2*(.6+.4*Math.sin(t*90)))]
  B.snap=[buf(.3,(t)=>((Math.random()-.5)*1.6*Math.exp(-t*190)+Math.sin(t*6.283*240)*.7*Math.exp(-t*42)))]}
export const audio={
  get on(){return on},
  toggle(){if(!ac)make();ac.resume();on=!on;out.gain.cancelScheduledValues(ac.currentTime);out.gain.setTargetAtTime(on?.8:0,ac.currentTime,.02);return on},
  play(k,g=1,r=1){if(!on||!ac||document.hidden)return;const l=B[k],s=ac.createBufferSource(),v=ac.createGain();s.buffer=l[Math.random()*l.length|0];s.playbackRate.value=r*(k=='clink'?.75+Math.random()*.7:.95+Math.random()*.1);v.gain.value=g;s.connect(v).connect(out);s.start(ac.currentTime+(k=='clink'?Math.random()*.03:0))},
  /* e: how much is rattling right now, 0..1 */
  jangle(e,dt){if(!on||e<.01)return;last+=dt*(4+e*46)*Math.min(1,e*3);let n=0;while(last>1&&n++<4){last--;this.play('clink',.06+.34*e*Math.random())}if(last>1)last=0},
  hush(){last=0}
}
