// 繪畫系統：雙圖層、筆壓、防手震、印章、對稱、縮放旋轉
import {drawEye,drawMouth,drawBrow,shade,star} from './face.js';
export const SIZE=1000;const TAU=Math.PI*2;
const mk=(s=SIZE)=>{const c=document.createElement('canvas');c.width=c.height=s;return c};
export const BRUSHES={
  pencil:{name:'鉛筆',size:9,a:1,press:1}, pen:{name:'代針筆',size:8,a:1,press:.75},
  marker:{name:'麥克筆',size:44,a:.62,press:.15}, water:{name:'水彩',size:70,a:.55,press:.6}, eraser:{name:'橡皮擦',size:44,a:1,press:.5},
};
// ---- 印章：基準點為中心、尺寸 s 為參考寬 ----
const ink='#33202f';
const P=(g,c,lw,f,fill)=>{g.beginPath();f();if(fill){g.fillStyle=fill;g.fill()}if(lw){g.strokeStyle=c;g.lineWidth=lw;g.lineCap=g.lineJoin='round';g.stroke()}};
const eye=(type,o={})=>({cat:'eye',draw:(g,s,c,side)=>drawEye(g,type,side,s*.42,{c:c===ink||c==='#2b2230'?'#5b3a29':c,skin:'rgba(255,255,255,0)',...o})});
const mouth=(k,o)=>({cat:'mouth',draw:(g,s,c)=>drawMouth(g,k,s*.42,o)});
const hair=(f)=>({cat:'hair',big:1,draw:(g,s,c)=>{g.save();g.scale(s/200,s/200);f(g,c,shade(c.startsWith('#')?c:'#5a3350',-.35));g.restore()}});
export const STAMPS=[
  eye('round',{lash:1}),eye('sharp'),eye('sleepy',{}),eye('droopy'),eye('dot'),eye('narrow'),eye('round',{star:1,lash:1}),eye('round',{wide:1}),
  {cat:'brow',draw:(g,s,c,side)=>drawBrow(g,side,s*.95,s*.17,-.05,c,.28)},{cat:'brow',draw:(g,s,c,side)=>drawBrow(g,side,s,s*.22,-.42,c,.1)},{cat:'brow',draw:(g,s,c,side)=>drawBrow(g,side,s*.8,s*.1,.3,c,.3)},
  {cat:'nose',draw:(g,s)=>P(g,ink,s*.07,()=>{g.moveTo(-s*.05,-s*.35);g.quadraticCurveTo(s*.28,s*.12,s*.2,s*.2);g.quadraticCurveTo(0,s*.34,-s*.14,s*.2)})},
  {cat:'nose',draw:(g,s)=>{P(g,ink,s*.06,()=>g.ellipse(0,0,s*.3,s*.25,0,0,TAU),'rgba(255,120,100,.55)');P(g,0,0,()=>g.ellipse(-s*.1,-s*.09,s*.07,s*.05,0,0,TAU),'rgba(255,255,255,.8)')}},
  {cat:'nose',draw:(g,s)=>{for(const k of[-1,1])P(g,0,0,()=>g.ellipse(k*s*.12,0,s*.055,s*.08,k*.3,0,TAU),ink)}},
  {cat:'nose',draw:(g,s)=>P(g,ink,s*.07,()=>{g.moveTo(-s*.3,s*.06);g.quadraticCurveTo(-s*.34,s*.26,-s*.12,s*.2);g.quadraticCurveTo(0,s*.32,s*.12,s*.2);g.quadraticCurveTo(s*.34,s*.26,s*.3,s*.06)})},
  mouth('smile'),mouth('happy'),mouth('laugh'),mouth('frown'),mouth('grit'),mouth('o'),mouth('wave'),mouth('smirk'),mouth('smile',{lips:'#e23f4f'}),
  // 髮型（以目前顏色上色）：原點在臉中心
  hair((g,c,d)=>P(g,d,3,()=>{g.moveTo(-86,20);g.bezierCurveTo(-112,-120,112,-120,86,20);g.bezierCurveTo(78,-14,70,-34,52,-46);g.lineTo(40,-26);g.lineTo(26,-50);g.lineTo(8,-26);g.lineTo(-10,-50);g.lineTo(-28,-26);g.lineTo(-44,-48);g.bezierCurveTo(-70,-32,-78,-14,-86,20)},c)),
  hair((g,c,d)=>P(g,d,3,()=>{g.moveTo(-82,140);g.bezierCurveTo(-110,60,-120,-126,0,-122);g.bezierCurveTo(120,-126,110,60,82,140);g.lineTo(62,120);g.bezierCurveTo(76,40,78,0,66,-34);g.bezierCurveTo(30,-30,-10,-46,-24,-66);g.bezierCurveTo(-34,-44,-56,-34,-68,-30);g.bezierCurveTo(-78,0,-76,40,-62,120);g.closePath()},c)),
  hair((g,c,d)=>P(g,d,3,()=>{const n=11;g.moveTo(-84,10);for(let i=0;i<n;i++){const a=Math.PI*(1.02+i/(n-1)*.96),b=Math.PI*(1.02+(i+.5)/(n-1)*.96);g.lineTo(Math.cos(a)*142,Math.sin(a)*138-8);if(i<n-1)g.lineTo(Math.cos(b)*98,Math.sin(b)*98-4)}g.lineTo(84,10);g.lineTo(66,-36);g.lineTo(40,-20);g.lineTo(18,-46);g.lineTo(-6,-14);g.lineTo(-30,-46);g.lineTo(-52,-22);g.lineTo(-68,-36);g.closePath()},c)),
  hair((g,c,d)=>{P(g,d,3,()=>{for(let i=0;i<14;i++){const a=Math.PI*(.88+i/13*1.24),x=Math.cos(a)*92,y=Math.sin(a)*88-14;g.moveTo(x+34,y);g.arc(x,y,34,0,TAU)}},c);P(g,0,0,()=>{g.ellipse(0,-64,86,46,0,0,TAU)},c)}),
  hair((g,c,d)=>{for(const s of[-1,1]){P(g,d,3,()=>{g.moveTo(s*82,-40);g.bezierCurveTo(s*170,-60,s*170,60,s*120,120);g.bezierCurveTo(s*124,60,s*108,20,s*82,-10);g.closePath()},c)}P(g,d,3,()=>{g.moveTo(-88,8);g.bezierCurveTo(-108,-122,108,-122,88,8);g.bezierCurveTo(70,-20,60,-40,0,-46);g.bezierCurveTo(-60,-40,-70,-20,-88,8)},c)}),
  hair((g,c,d)=>{for(let i=-1;i<=1;i++)P(g,c,6,()=>{g.moveTo(i*14,-92);g.quadraticCurveTo(i*14+10,-126,i*34+16,-128)});for(const s of[-1,1])P(g,d,3,()=>{g.ellipse(s*88,-6,18,34,s*.15,0,TAU)},c)}),
  // 其他
  {cat:'etc',mid:1,draw:(g,s,c)=>{for(const k of[-1,1])P(g,c,s*.045,()=>g.ellipse(k*s*.3,0,s*.22,s*.2,0,0,TAU));P(g,c,s*.045,()=>{g.moveTo(-s*.08,-s*.03);g.quadraticCurveTo(0,-s*.09,s*.08,-s*.03)})}},
  {cat:'etc',mid:1,draw:(g,s,c)=>P(g,shade(c.startsWith('#')?c:'#4a2f2a',-.3),s*.015,()=>{g.moveTo(0,-s*.06);g.bezierCurveTo(s*.2,-s*.2,s*.36,s*.02,s*.5,-s*.06);g.bezierCurveTo(s*.42,s*.16,s*.12,s*.16,0,s*.05);g.bezierCurveTo(-s*.12,s*.16,-s*.42,s*.16,-s*.5,-s*.06);g.bezierCurveTo(-s*.36,s*.02,-s*.2,-s*.2,0,-s*.06)},c)},
  {cat:'etc',draw:(g,s)=>{const q=g.createRadialGradient(0,0,0,0,0,s*.5);q.addColorStop(0,'rgba(255,100,110,.7)');q.addColorStop(1,'rgba(255,100,110,0)');g.save();g.scale(1.2,.8);P(g,0,0,()=>g.arc(0,0,s*.5,0,TAU),q);g.restore()}},
  {cat:'etc',mid:1,draw:(g,s)=>P(g,'#c98a1e',s*.03,()=>star(g,0,0,s*.45),'#ffd24a')},
  {cat:'etc',mid:1,draw:(g,s)=>P(g,'#3f7fb0',s*.03,()=>{g.moveTo(0,-s*.5);g.bezierCurveTo(s*.4,s*.05,s*.28,s*.4,0,s*.4);g.bezierCurveTo(-s*.28,s*.4,-s*.4,s*.05,0,-s*.5)},'#8fd3f5')},
  {cat:'etc',mid:1,draw:(g,s)=>P(g,'#a8283f',s*.03,()=>{g.moveTo(0,s*.42);g.bezierCurveTo(-s*.7,-s*.05,-s*.35,-s*.55,0,-s*.18);g.bezierCurveTo(s*.35,-s*.55,s*.7,-s*.05,0,s*.42)},'#ff5d6e')},
];
export const CATS=[['eye','眼睛'],['brow','眉毛'],['nose','鼻子'],['mouth','嘴巴'],['hair','髮型'],['etc','裝飾']];
// 輔助定位（畫布座標）
export const GUIDE={eyeL:[385,500],eyeR:[615,500],browL:[385,405],browR:[615,405],nose:[500,585],mouth:[500,695],hair:[500,520],w:235,h:275,cy:530};

// 依筆觸紀錄重畫（重播、電腦朋友臨摹都靠這個）。n 為只畫到第幾筆、可帶小數
let ghost;export function replay(log,size=500,n=log.length){
  if(!ghost){const w=document.createElement('div');ghost=new Painter(document.createElement('canvas'),w,null);ghost.assist=false}
  const G=ghost;G.reset();G.assist=false;const lay=t=>(['marker','water','fill'].includes(t)?G.color:G.line).getContext('2d');
  log.forEach((l,ix)=>{if(ix>=n)return;const fr=Math.min(1,n-ix);G.col=l.c;G.mirror=!!l.m;G.tool=l.t;
    if(l.t==='fill'){if(l.p[0]){G.fill(l.p[0]);G.undoS=[]}return}
    if(l.t==='stamp'){G.stamp=l.i;G.sizes.stamp=l.s;const g=(STAMPS[l.i].cat==='hair'?G.color:G.line).getContext('2d');g.save();G.drawStamp(g,l.p[0]);g.restore();return}
    const P=l.p.slice(0,Math.max(2,Math.ceil(l.p.length*fr))),w=Math.max(4,l.s||8)*(l.t==='pencil'?.9:1);if(!P.length)return;const path=(g,mx)=>{const f=q=>mx?[SIZE-q[0],q[1]]:q;g.lineCap=g.lineJoin='round';g.lineWidth=w;g.beginPath();g.moveTo(...f(P[0]));for(let i=1;i<P.length-1;i++){const a=f(P[i]),b=f(P[i+1]);g.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}const e=f(P[P.length-1]);g.lineTo(e[0]+.01,e[1]);g.stroke()};
    const go=g=>{path(g);if(l.m)path(g,1)};
    if(l.t==='eraser'){for(const c of[G.color,G.line]){const g=c.getContext('2d');g.save();g.globalCompositeOperation='destination-out';go(g);g.restore()}return}
    const g=lay(l.t);g.save();g.globalAlpha=BRUSHES[l.t]?.a||1;g.strokeStyle=l.c;go(g);g.restore()});
  G.tool='pen';G.mirror=false;return G.export(size)}
export class Painter{
  constructor(view,wrap,loupe){
    this.view=view;this.wrap=wrap;this.loupe=loupe;view.width=view.height=SIZE;this.g=view.getContext('2d');
    this.color=mk();this.line=mk();this.live=mk();this.tmp=mk();this.tool='pen';this.col='#2b2230';this.sizes={};for(const k in BRUSHES)this.sizes[k]=BRUSHES[k].size;this.sizes.stamp=190;
    this.mirror=false;this.assist=true;this.stab=.6;this.stamp=0;this.layer='auto';this.enabled=false;this.ptr=new Map();this.vt={s:1,r:0,x:0,y:0};this.pats={};this.reset();
    const o={passive:false};view.addEventListener('pointerdown',e=>this.down(e),o);view.addEventListener('pointermove',e=>this.move(e),o);
    for(const k of['pointerup','pointercancel'])window.addEventListener(k,e=>this.up(e));
    view.addEventListener('pointerleave',()=>{this.hover=null;this.dirty=1});for(const k of['touchstart','touchmove','contextmenu','selectstart'])wrap.addEventListener(k,e=>e.preventDefault(),o);
    wrap.addEventListener('wheel',e=>{if(!this.enabled)return;e.preventDefault();this.zoomAt(Math.exp(-e.deltaY*.0015),e.clientX,e.clientY)},o);
  }
  reset(){for(const c of[this.color,this.line,this.live])c.getContext('2d').clearRect(0,0,SIZE,SIZE);this.undoS=[];this.redoS=[];this.strokes=0;this.log=[];this.used=new Set();this.cur=null;this.cols=new Set();this.undos=0;this.eraser=0;this.resetView();this.dirty=1;this.onchange?.()}
  resetView(){this.vt={s:1,r:0,x:0,y:0};this.applyView()}
  applyView(){const v=this.vt;if(v.s<=1.001&&Math.abs(v.r)<.03){v.s=1;v.r=0;v.x=v.y=0}this.view.style.transform=`translate(${v.x}px,${v.y}px) rotate(${v.r}rad) scale(${v.s})`;this.onview?.(v.s!==1||v.r!==0)}
  zoomAt(k,cx,cy,dr=0,dx=0,dy=0){const v=this.vt,b=this.wrap.getBoundingClientRect(),ox=cx-b.left-b.width/2,oy=cy-b.top-b.height/2,ns=Math.min(5,Math.max(1,v.s*k));k=ns/v.s;
    let x=v.x-ox,y=v.y-oy;const c=Math.cos(dr),s=Math.sin(dr);[x,y]=[(x*c-y*s)*k,(x*s+y*c)*k];v.x=x+ox+dx;v.y=y+oy+dy;v.s=ns;v.r+=dr;const m=b.width*.5*v.s;v.x=Math.max(-m,Math.min(m,v.x));v.y=Math.max(-m,Math.min(m,v.y));this.applyView()}
  pos(e){const b=this.wrap.getBoundingClientRect(),v=this.vt;let x=e.clientX-b.left-b.width/2-v.x,y=e.clientY-b.top-b.height/2-v.y;const c=Math.cos(-v.r),s=Math.sin(-v.r);[x,y]=[x*c-y*s,x*s+y*c];const k=SIZE/(b.width*v.s);return[x*k+SIZE/2,y*k+SIZE/2]}
  target(){if(this.layer!=='auto')return this[this.layer];return['marker','water','fill'].includes(this.tool)?this.color:this.line}
  snap(layers){this.undoS.push(layers.map(l=>{const c=mk();c.getContext('2d').drawImage(l,0,0);return[l,c]}));if(this.undoS.length>14)this.undoS.shift();this.redoS=[];}
  restore(a,b){const s=a.pop();if(!s)return false;b.push(s.map(([l])=>{const c=mk();c.getContext('2d').drawImage(l,0,0);return[l,c]}));for(const[l,c]of s){const g=l.getContext('2d');g.clearRect(0,0,SIZE,SIZE);g.drawImage(c,0,0)}this.dirty=1;this.onchange?.();return true}
  undo(){if(this.cur)return;if(this.restore(this.undoS,this.redoS)){this.undos++;this.strokes=Math.max(0,this.strokes-1);this.undone=(this.undone||[]);this.undone.push(this.log.pop());this.onundo?.()}}
  redo(){if(this.restore(this.redoS,this.undoS)){this.strokes++;const l=this.undone?.pop();if(l)this.log.push(l)}}
  clear(){this.snap([this.color,this.line]);this.color.getContext('2d').clearRect(0,0,SIZE,SIZE);this.line.getContext('2d').clearRect(0,0,SIZE,SIZE);this.dirty=1;this.onchange?.()}
  // 紙張顆粒筆觸
  pattern(kind,c){const k=kind+c;if(!this.pats[k]){const n=256,q=mk(n),g=q.getContext('2d'),im=g.createImageData(n,n),v=parseInt(c.slice(1),16);
      const base=new Float32Array(33*33);for(let i=0;i<1089;i++)base[i]=Math.random();const sm=(x,y,f)=>{x=x/n*f;y=y/n*f;const a=x|0,b=y|0,u=x-a,w=y-b,G=(i,j)=>base[(j%f)*33+i%f];return(G(a,b)*(1-u)+G(a+1,b)*u)*(1-w)+(G(a,b+1)*(1-u)+G(a+1,b+1)*u)*w};
      for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4;im.data[i]=v>>16;im.data[i+1]=v>>8&255;im.data[i+2]=v&255;im.data[i+3]=kind==='pencil'?(Math.random()*.75+sm(x,y,32)*.5>.42?235:70):120+135*(.6*sm(x,y,6)+.4*sm(x,y,20))}
      g.putImageData(im,0,0);const ks=Object.keys(this.pats);if(ks.length>24)delete this.pats[ks[0]];this.pats[k]=this.g.createPattern(q,'repeat')}return this.pats[k]}
  pinch(){const a=[...this.ptr.values()];const[p,q]=a;return{x:(p.x+q.x)/2,y:(p.y+q.y)/2,d:Math.hypot(p.x-q.x,p.y-q.y),r:Math.atan2(q.y-p.y,q.x-p.x)}}
  down(e){
    if(!this.enabled)return;e.preventDefault();if(e.pointerType==='pen')this.penSeen=performance.now();
    if(e.pointerType==='touch'&&this.penSeen&&performance.now()-this.penSeen<4000)return; // 手掌防誤觸
    if(e.button>0&&e.pointerType==='mouse')return;
    this.ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});try{this.view.setPointerCapture(e.pointerId)}catch{}
    if(this.ptr.size===2){if(this.cur)this.cancel();this.pz=this.pinch();return}if(this.ptr.size>2)return;
    const p=this.pos(e),pr=e.pointerType==='pen'&&e.pressure?e.pressure:.5;
    if(this.tool==='fill'){this.fill(p);return}
    if(this.tool==='stamp'){this.cur={stamp:1,p:this.snapStamp(p),id:e.pointerId,raw:p};this.dirty=1;return}
    if(this.tool==='ellipse'){this.cur={ell:1,a:p,b:p,id:e.pointerId};return}
    this.cur={id:e.pointerId,touch:e.pointerType==='touch',pen:e.pointerType==='pen',last:p,f:p,mid:p,w:0,pts:[p],tool:this.tool,layer:this.target(),lp:pr,t:performance.now(),sp:0};
    if(this.tool==='eraser')this.snap([this.color,this.line]);
    this.seg(p,p,p,this.width(pr,0));this.dirty=1;this.onstroke?.(1);
  }
  width(pr,sp){const b=BRUSHES[this.cur.tool],s=this.sizes[this.cur.tool];const k=this.cur.pen?pr*1.7+.15:1.15-Math.min(.55,sp*.16);return Math.max(1.2,s*(1-b.press+b.press*k))}
  move(e){
    if(!this.enabled)return;const h=this.pos(e);if(e.pointerType!=='touch'){this.hover=h;this.dirty=1}
    if(!this.ptr.has(e.pointerId))return;e.preventDefault();this.ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(this.ptr.size===2&&this.pz){const n=this.pinch(),o=this.pz;this.zoomAt(n.d/o.d,n.x,n.y,this.allowRotate?n.r-o.r:0,n.x-o.x,n.y-o.y);this.pz=n;return}
    const c=this.cur;if(!c||c.id!==e.pointerId)return;
    if(c.stamp){c.raw=h;c.p=this.snapStamp(h);this.dirty=1;return}if(c.ell){c.b=h;this.dirty=1;return}
    const ev=e.getCoalescedEvents?.()||[];for(const q of ev.length?ev:[e])this.push(this.pos(q),q.pointerType==='pen'&&q.pressure?q.pressure:.5);
    if(c.touch)this.showLoupe(h,e);this.dirty=1;
  }
  push(p,pr){const c=this.cur,k=1-this.stab*.82;c.f=[c.f[0]+(p[0]-c.f[0])*k,c.f[1]+(p[1]-c.f[1])*k];c.goal=p;const d=Math.hypot(c.f[0]-c.last[0],c.f[1]-c.last[1]);if(d<1.4)return;
    const n=performance.now(),dt=Math.max(1,n-c.t);c.t=n;c.sp=c.sp*.8+(d/dt)*.2;c.lp=c.lp*.6+pr*.4;const m=[(c.last[0]+c.f[0])/2,(c.last[1]+c.f[1])/2];this.seg(c.mid,c.last,m,this.width(c.lp,c.sp));c.mid=m;c.last=c.f;c.pts.push(c.f);this.onstroke?.(Math.min(2,.3+c.sp))}
  seg(a,q,b,w){
    const c=this.cur;c.w=c.w?c.w*.65+w*.35:w;const paint=(g,mx)=>{const f=p=>mx?[SIZE-p[0],p[1]]:p,[A,Q,B]=[f(a),f(q),f(b)];g.lineCap=g.lineJoin='round';g.lineWidth=c.w;g.beginPath();g.moveTo(...A);g.quadraticCurveTo(...Q,B[0]+.01,B[1]);g.stroke()};
    const both=g=>{paint(g);if(this.mirror)paint(g,1)};
    if(c.tool==='eraser'){for(const l of this.layer==='auto'?[this.color,this.line]:[this[this.layer]]){const g=l.getContext('2d');g.save();g.globalCompositeOperation='destination-out';g.strokeStyle='#000';both(g);g.restore()}return}
    const g=this.live.getContext('2d');g.strokeStyle=this.col;both(g);
  }
  // 筆跡先當遮罩，再整體套上紙紋，重疊處才不會出現珠狀斑點
  inked(){const t=this.cur.tool;if(t!=='pencil'&&t!=='water')return this.live;const g=this.tmp.getContext('2d');g.globalCompositeOperation='copy';g.drawImage(this.live,0,0);g.globalCompositeOperation='source-in';g.fillStyle=this.pattern(t,this.col);g.fillRect(0,0,SIZE,SIZE);g.globalCompositeOperation='source-over';return this.tmp}
  cancel(){this.live.getContext('2d').clearRect(0,0,SIZE,SIZE);if(this.cur?.tool==='eraser')this.restore(this.undoS,[]);this.cur=null;this.dirty=1;this.hideLoupe()}
  up(e){
    if(!this.ptr.delete(e.pointerId))return;if(this.ptr.size<2)this.pz=null;const c=this.cur;if(!c||c.id!==e.pointerId)return;this.hideLoupe();
    if(e.type==='pointercancel'&&!c.pts){this.cur=null;this.dirty=1;return}this.finish();
  }
  finish(){const c=this.cur;if(!c)return;
    if(c.stamp){this.commitStamp(c);this.cur=null;this.done('stamp',[c.p]);return}
    if(c.ell){this.snap([this.line]);const g=this.line.getContext('2d');this.ellipse(g,c);this.cur=null;const pts=[];for(let i=0;i<=24;i++){const a=i/24*TAU;pts.push([(c.a[0]+c.b[0])/2+Math.cos(a)*(c.a[0]-c.b[0])/2,(c.a[1]+c.b[1])/2+Math.sin(a)*(c.a[1]-c.b[1])/2])}this.done('ellipse',pts);return}
    if(c.goal){const k=this.stab;this.stab=0;this.push(c.goal,c.lp);this.stab=k}this.seg(c.mid,c.last,c.last,c.w);
    if(c.tool!=='eraser'){this.snap([c.layer]);const g=c.layer.getContext('2d');g.save();g.globalAlpha=BRUSHES[c.tool].a;if(c.tool==='marker')g.globalCompositeOperation='source-over';g.drawImage(this.inked(),0,0);g.restore();this.live.getContext('2d').clearRect(0,0,SIZE,SIZE)}
    this.cur=null;this.done(c.tool,c.pts)}
  done(tool,pts){this.strokes++;this.used.add(tool);if(tool!=='eraser')this.cols.add(this.col);this.log.push({t:tool,k:tool==='stamp'?STAMPS[this.stamp].cat:0,i:this.stamp,m:this.mirror?1:0,c:this.col,s:this.tool==='stamp'?this.sizes.stamp:tool==='ellipse'?Math.max(3,this.sizes.pen):this.sizes[tool]||0,p:pts.map(p=>[Math.round(p[0]),Math.round(p[1])])});this.undone=[];this.dirty=1;this.onchange?.()}
  // 印章
  snapStamp(p){const S=STAMPS[this.stamp];if(!this.assist||this.guideKind==='grid')return p;const G=GUIDE;let c=[];if(S.cat==='eye')c=[G.eyeL,G.eyeR];if(S.cat==='brow')c=[G.browL,G.browR];if(S.cat==='nose')c=[G.nose];if(S.cat==='mouth')c=[G.mouth];if(S.cat==='hair')c=[G.hair];
    for(const q of c)if(Math.hypot(q[0]-p[0],q[1]-p[1])<(S.cat==='hair'?150:58))return q.slice();return p}
  stampSize(){const S=STAMPS[this.stamp],s=this.sizes.stamp;return S.cat==='hair'?s*2.75:S.cat==='nose'?s*.8:S.cat==='mouth'?s*1.05:S.cat==='etc'&&S.mid?s*1.7:s}
  drawStamp(g,p){const S=STAMPS[this.stamp],z=this.stampSize(),one=(x,y,side)=>{g.save();g.translate(x,y);S.draw(g,z,this.col,side);g.restore()};one(p[0],p[1],p[0]<SIZE/2?-1:1);
    if(this.mirror&&['eye','brow','etc'].includes(S.cat)&&Math.abs(p[0]-SIZE/2)>50){g.save();g.translate(SIZE,0);g.scale(-1,1);one(p[0],p[1],p[0]<SIZE/2?-1:1);g.restore()}}
  commitStamp(c){const l=STAMPS[this.stamp].cat==='hair'?this.color:this.line,t=this.layer==='auto'?l:this[this.layer];this.snap([t]);this.drawStamp(t.getContext('2d'),c.p)}
  ellipse(g,c){g.strokeStyle=this.col;g.lineWidth=Math.max(3,this.sizes.pen);const f=m=>{g.beginPath();const x=(c.a[0]+c.b[0])/2;g.ellipse(m?SIZE-x:x,(c.a[1]+c.b[1])/2,Math.abs(c.a[0]-c.b[0])/2,Math.abs(c.a[1]-c.b[1])/2,0,0,TAU);g.stroke()};f();if(this.mirror)f(1)}
  // 一鍵填色（可容忍小縫隙）
  fill(p){
    const n=SIZE/2,q=mk(n),g=q.getContext('2d',{willReadFrequently:true});g.drawImage(this.color,0,0,n,n);g.drawImage(this.line,0,0,n,n);const D=g.getImageData(0,0,n,n).data;
    const x0=Math.max(0,Math.min(n-1,p[0]/2|0)),y0=Math.max(0,Math.min(n-1,p[1]/2|0)),at=(x,y)=>(y*n+x)*4,s=at(x0,y0),R=[D[s],D[s+1],D[s+2],D[s+3]];
    const same=i=>{const a=D[i+3],b=R[3];if(Math.abs(a-b)>70)return false;if(a<40&&b<40)return true;return Math.abs(D[i]-R[0])+Math.abs(D[i+1]-R[1])+Math.abs(D[i+2]-R[2])<78};
    const M=new Uint8Array(n*n),st=[y0*n+x0];M[y0*n+x0]=1;const r=this.assist?2:0;
    const ok=k=>{if(!same(k*4))return false;if(r){const x=k%n,y=k/n|0;if(x>=r&&x<n-r&&y>=r&&y<n-r)return same((k-r)*4)&&same((k+r)*4)&&same((k-r*n)*4)&&same((k+r*n)*4)}return true};
    let cnt=0;while(st.length){const k=st.pop();cnt++;const x=k%n,y=k/n|0;if(x>0&&!M[k-1]&&ok(k-1)){M[k-1]=1;st.push(k-1)}if(x<n-1&&!M[k+1]&&ok(k+1)){M[k+1]=1;st.push(k+1)}if(y>0&&!M[k-n]&&ok(k-n)){M[k-n]=1;st.push(k-n)}if(y<n-1&&!M[k+n]&&ok(k+n)){M[k+n]=1;st.push(k+n)}}
    const e=r+2,H=new Uint8Array(n*n),im=g.createImageData(n,n),v=parseInt(this.col.slice(1),16);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(M[y*n+x])for(let a=Math.max(0,x-e);a<=Math.min(n-1,x+e);a++)H[y*n+a]=1;
    for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(H[y*n+x])for(let b=Math.max(0,y-e);b<=Math.min(n-1,y+e);b++){const i=(b*n+x)*4;im.data[i]=v>>16;im.data[i+1]=v>>8&255;im.data[i+2]=v&255;im.data[i+3]=255}
    g.putImageData(im,0,0);const t=this.layer==='line'?this.line:this.color;this.snap([t]);const c=t.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(q,0,0,SIZE,SIZE);this.done('fill',[p]);this.onfill?.();this.filled=cnt;
  }
  showLoupe(p,e){const L=this.loupe;if(!L||!this.assist)return;const b=this.wrap.getBoundingClientRect(),S=L.width,g=L.getContext('2d'),w=110/1.8*SIZE/(b.width*this.vt.s);L.style.display='block';const left=e.clientX-b.left<b.width/2;L.style.left=left?'auto':'8px';L.style.right=left?'8px':'auto';
    g.fillStyle='#fffdf6';g.fillRect(0,0,S,S);g.drawImage(this.view,p[0]-w/2,p[1]-w/2,w,w,0,0,S,S);g.strokeStyle=this.col;g.lineWidth=2;g.beginPath();g.arc(S/2,S/2,Math.max(3,(this.sizes[this.tool]||8)/w*S/2),0,TAU);g.stroke()}
  hideLoupe(){if(this.loupe)this.loupe.style.display='none'}
  composite(g=this.g,ui=true){
    g.fillStyle='#fffdf6';g.fillRect(0,0,SIZE,SIZE);const c=this.cur,lv=()=>{if(c&&c.pts&&c.tool!=='eraser'){g.save();g.globalAlpha=BRUSHES[c.tool].a;g.drawImage(this.inked(),0,0);g.restore()}};
    if(ui&&(this.gridOn??this.assist))this.guide(g);
    g.drawImage(this.color,0,0);if(c?.layer===this.color)lv();g.drawImage(this.line,0,0);if(c?.layer===this.line)lv();
    if(!ui)return;if(c?.stamp){g.save();g.globalAlpha=.85;this.drawStamp(g,c.p);g.restore()}else if(this.tool==='stamp'&&this.hover&&this.enabled){g.save();g.globalAlpha=.35;this.drawStamp(g,this.snapStamp(this.hover));g.restore()}
    if(c?.ell)this.ellipse(g,c);
    if(this.hover&&!c&&this.sizes[this.tool]&&this.tool!=='stamp'){g.strokeStyle='rgba(60,30,60,.5)';g.lineWidth=2;g.beginPath();g.arc(...this.hover,this.sizes[this.tool]/2,0,TAU);g.stroke()}
    if(this.mirror){g.strokeStyle='rgba(47,158,147,.5)';g.setLineDash([12,12]);g.lineWidth=2;g.beginPath();g.moveTo(SIZE/2,0);g.lineTo(SIZE/2,SIZE);g.stroke();g.setLineDash([])}
  }
  guide(g){if(this.guideKind==='grid'){g.save();g.strokeStyle='rgba(88,169,224,.34)';g.lineWidth=3;g.setLineDash([4,14]);g.lineCap='round';g.beginPath();for(const k of[250,500,750]){g.moveTo(k,40);g.lineTo(k,960);g.moveTo(40,k);g.lineTo(960,k)}g.stroke();g.restore();return}const G=GUIDE;g.save();g.strokeStyle='rgba(88,169,224,.42)';g.lineWidth=3;g.setLineDash([4,13]);g.lineCap='round';g.beginPath();g.ellipse(500,G.cy,G.w,G.h,0,0,TAU);g.moveTo(265,500);g.lineTo(735,500);g.moveTo(500,262);g.lineTo(500,800);g.stroke();g.beginPath();for(const p of[G.eyeL,G.eyeR]){g.moveTo(p[0]+52,p[1]);g.ellipse(p[0],p[1],52,38,0,0,TAU)}g.moveTo(555,695);g.ellipse(500,695,55,16,0,0,TAU);g.stroke();g.restore()}
  render(){if(!this.dirty)return;this.dirty=0;this.composite()}
  export(s=SIZE){const c=mk(),g=c.getContext('2d');this.composite(g,false);if(s===SIZE)return c;const d=mk(s),q=d.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(c,0,0,s,s);return d}
}
