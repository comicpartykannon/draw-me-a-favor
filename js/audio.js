// 全程序化音效與手風琴圓舞曲，不含外部音檔
let A,out,mus,sfx,nb,timer,step=0,next=0;const on={music:true,sfx:true};
const now=()=>A.currentTime;
export function init(){if(A){if(A.state==='suspended')A.resume();return}try{A=new(window.AudioContext||window.webkitAudioContext)()}catch{return}
  out=A.createDynamicsCompressor();out.connect(A.destination);mus=A.createGain();sfx=A.createGain();mus.gain.value=on.music?.16:0;sfx.gain.value=on.sfx?.6:0;mus.connect(out);sfx.connect(out);
  nb=A.createBuffer(1,A.sampleRate,A.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;next=now()+.2;timer=setInterval(sched,120);scratchInit()}
export function set(k,v){on[k]=v;if(!A)return;(k==='music'?mus:sfx).gain.setTargetAtTime(v?(k==='music'?.16:.6):0,now(),.08)}
export const get=k=>on[k];
export function hush(v){if(A&&on.music)mus.gain.setTargetAtTime(v?.015:.16,now(),v?.08:.5)}
export function suspend(v){if(A)v?A.suspend():A.resume()}
function tone(f,t,d,{type='sine',g=.3,dest=sfx,to,a=.006}={}){const o=A.createOscillator(),e=A.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+a);e.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(e).connect(dest);o.start(t);o.stop(t+d+.02)}
function noise(t,d,f,g,q=1,type='bandpass'){const s=A.createBufferSource(),b=A.createBiquadFilter(),e=A.createGain();s.buffer=nb;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;e.gain.setValueAtTime(g,t);e.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(b).connect(e).connect(sfx);s.start(t,Math.random());s.stop(t+d)}
const n=m=>440*2**((m-69)/12);
// 圓舞曲：低音 + 兩拍和弦 + 旋律（隨機變奏）
const CH=[[57,60,64],[57,60,64],[50,57,65],[50,57,65],[52,56,62],[52,56,62],[57,60,64],[57,60,64],[53,57,60],[53,57,60],[48,55,64],[48,55,64],[50,57,65],[52,56,62],[57,60,64],[57,60,64]];
const ME=[76,74,72, 71,72,76, 77,76,74, 72,74,77, 76,74,71, 68,71,74, 72,71,69, 0,69,71, 72,0,72, 77,76,72, 76,0,72, 67,72,76, 74,77,74, 71,74,71, 69,0,0, 0,64,68];
function sched(){if(!on.music||A.state!=='running'){next=Math.max(next,now()+.1);return}while(next<now()+.4){const bar=(step/3|0)%16,b=step%3,c=CH[bar],t=next,B=.34;
    if(b===0)tone(n(c[0]-12),t,.6,{type:'triangle',g:.55,dest:mus});else for(const k of c.slice(1))tone(n(k),t,.2,{type:'triangle',g:.18,dest:mus});
    let m=ME[step%48];if(m&&(step/48|0)%2&&Math.random()<.3)m+=[12,-5,3][Math.random()*3|0]===3?0:0;if(m){for(const dt of[-5,6]){const o=A.createOscillator(),e=A.createGain(),f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=1900;o.type='sawtooth';o.frequency.value=n(m);o.detune.value=dt;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.13,t+.05);e.gain.setValueAtTime(.12,t+B*.6);e.gain.linearRampToValueAtTime(0,t+B*1.15);o.connect(f).connect(e).connect(mus);o.start(t);o.stop(t+B*1.3)}}
    step++;next+=B}}
let sg,sfb;function scratchInit(){const s=A.createBufferSource();s.buffer=nb;s.loop=true;sfb=A.createBiquadFilter();sfb.type='bandpass';sfb.frequency.value=2600;sfb.Q.value=.8;sg=A.createGain();sg.gain.value=0;s.connect(sfb).connect(sg).connect(sfx);s.start()}
export function scratch(v,tool){if(!A)return;sfb.frequency.value=tool==='marker'?1300:tool==='water'?700:tool==='pencil'?3300:2500;sg.gain.cancelScheduledValues(now());sg.gain.setTargetAtTime(Math.min(.16,.07*v),now(),.01);sg.gain.setTargetAtTime(0,now()+.05,.04)}
export const S={
  click(){tone(620,now(),.07,{type:'triangle',g:.25,to:420})}, pop(){tone(340,now(),.12,{g:.35,to:760})}, stamp(){noise(now(),.09,420,.7,1);tone(150,now(),.12,{g:.5,to:80})}, fill(){tone(260,now(),.25,{g:.3,to:620});noise(now(),.2,900,.15)},
  undo(){tone(520,now(),.12,{type:'triangle',g:.2,to:260})}, tick(h){tone(h?1250:880,now(),.05,{type:'square',g:.10})}, bell(){for(const[f,g]of[[1318,.3],[2637,.12],[3951,.06]])tone(f,now(),.9,{g})},
  whoosh(){noise(now(),.35,900,.4,.6)}, paper(){for(let i=0;i<4;i++)noise(now()+i*.045,.05,3200+i*500,.25,.8)},
  coin(k=0){const t=now()+k;tone(988,t,.08,{type:'square',g:.10});tone(1319,t+.07,.3,{type:'square',g:.10})}, good(){[72,76,79,84].forEach((m,i)=>tone(n(m),now()+i*.09,.35,{type:'triangle',g:.3}))}, bad(){[58,57,56,55].forEach((m,i)=>tone(n(m),now()+i*.21,i===3?.8:.2,{type:'sawtooth',g:.14}))},
  title(){[67,72,76,79,84].forEach((m,i)=>tone(n(m),now()+i*.07,.5,{type:'triangle',g:.25}))}, cricket(){for(let k=0;k<3;k++)for(let i=0;i<5;i++)tone(4300,now()+k*.55+i*.045,.03,{g:.05})}, timeup(){tone(700,now(),.5,{type:'square',g:.14});tone(530,now()+.25,.6,{type:'square',g:.14})},
  rip(){for(let i=0;i<9;i++)noise(now()+i*.026,.05,1500+Math.random()*3500,.42,.6)},stone(){tone(110,now(),.5,{type:'square',g:.18,to:60});noise(now(),.3,300,.5,.7)},laugh(){for(let i=0;i<7;i++)tone(430-i*18+(i%2)*60,now()+i*.13,.10,{type:'triangle',g:.28,to:330})},pat(){tone(210,now(),.05,{g:.25,to:120})},meow(){const t=now(),o=A.createOscillator(),e=A.createGain(),f=A.createBiquadFilter();o.type='sawtooth';f.type='bandpass';f.Q.value=2.5;f.frequency.setValueAtTime(900,t);f.frequency.linearRampToValueAtTime(1900,t+.18);f.frequency.linearRampToValueAtTime(800,t+.55);o.frequency.setValueAtTime(520,t);o.frequency.linearRampToValueAtTime(760,t+.16);o.frequency.linearRampToValueAtTime(430,t+.55);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.4,t+.06);e.gain.linearRampToValueAtTime(0,t+.58);o.connect(f).connect(e).connect(sfx);o.start(t);o.stop(t+.6)},
  voice(p,ch){const t=now();tone(170*p+(ch%7)*14*p,t,.06,{type:'triangle',g:.22,to:190*p+(ch%5)*16*p})},
};
for(const k in S){const f=S[k];S[k]=(...a)=>{if(A&&on.sfx&&A.state==='running')f(...a)}}
