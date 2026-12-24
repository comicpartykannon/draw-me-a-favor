// 程序化角色：頭型曲面 + 髮束 + 服裝 + IK 四肢 + 表情貼圖
import * as THREE from 'three';
import {patchToon,V,C,T,Builder,grid,lock,rbox,lathe,ball,cyl,blob,toonMat,outlineMat,gradientMap,lerp,clamp,sstep,rnd,pick,seeded} from './geo.js';
import {paintFace,shade} from './face.js';
import {LOOKS} from './data.js';
const D=Math.PI/180;
const dark=(c,k=.25)=>'#'+C(c).lerp(C('#5a2350'),k).getHexString();
const lite=(c,k=.3)=>{const q=C(c),h={};q.getHSL(h);return'#'+q.setHSL(h.h,Math.min(1,h.s*1.05+.03),Math.min(.92,h.l+k*.42)).getHexString()};

// 頭部表面點。az：0 正面、+90 為 +x；el：90 頭頂
export function headP(L,az,el,off=0,out=V()){
  const h=L.head,y=Math.sin(el),r=Math.cos(el);let x=Math.sin(az)*r,z=Math.cos(az)*r;
  const k=clamp((.25-y)/1.25);
  const sx=(1+h.jaw*Math.sin(Math.PI*Math.min(1,k*1.02))*.62)*(1+h.cheek*1.15*Math.exp(-(((y+.42)/.40)**2)))*(1+.10*Math.sin(Math.PI*k));
  out.set(x*h.w*sx,y*h.h*(y<0?h.chin:1),z*(h.w*.5+.15)*(1+h.jaw*.25*k)*(z>0?.95:1.02));
  if(off){const l=out.length();out.multiplyScalar(1+off/l)}
  return out;
}
// 路人用較少的面數（LOD=.6）；坐下來的客人維持完整精度
let LOD=1;const qn=n=>Math.max(6,Math.round(n*LOD));
const headGrid=(L,nu,nv,off)=>grid(qn(nu),qn(nv),(u,v,o)=>{const az=(u*360-180)*D,el=(v*180-90)*D;headP(L,az,el,off(az,el),o)});
function frontZ(L,x,y){let lo=0,el=Math.asin(clamp(y/(L.head.h*(y<0?L.head.chin:1)),-.99,.99)),hi=Math.PI/2;const p=V();
  for(let i=0;i<18;i++){const m=(lo+hi)/2;headP(L,m,el,0,p);p.x<Math.abs(x)?lo=m:hi=m}return p.z}

export function randomLook(prev){
  let base;do base=pick(LOOKS);while(prev&&prev.includes(base.id));
  const L=structuredClone(base),j=(v,a)=>v*rnd(1-a,1+a);
  L.head.w=j(L.head.w,.05);L.head.h=j(L.head.h,.05);L.eye.x=j(L.eye.x,.08);L.eye.s=j(L.eye.s,.12);L.nose.s=j(L.nose.s,.18);L.mouth.w=j(L.mouth.w,.16);L.brow.t=j(L.brow.t,.2);
  L.hairColor=pick(L.hairC);L.browC=L.hair==='bun'?'#a59aa8':dark(L.hairColor,.35);
  return L;
}

function buildHair(b,L){
  const H=L.hairColor||(L.hairColor=L.hairC[0]),hi=lite(H,.42),lo=dark(H,.42),r=seeded(L.id.length*97+L.id.charCodeAt(0));
  const P=(az,el,off=0)=>headP(L,az*D,el*D,off);
  const h=L.head;
  const cap=(line,th=.045,groove=.008)=>{
    b.add(headGrid(L,72,44,(az,el)=>{const a=Math.abs(az)/D,e=el/D;let l=line[line.length-1][1];
      for(let i=1;i<line.length;i++)if(a<=line[i][0]){l=lerp(line[i-1][1],line[i][1],sstep(line[i-1][0],line[i][0],a));break}
      const t=sstep(l-3,l+7,e);return lerp(-.05,th,t)+(LOD<1?0:t*groove)*Math.sin(az*26)*Math.cos(el)}),
      {c:H,paint:(p,n,c)=>{const el=Math.asin(clamp(p.y/p.length(),-1,1))/D,az=Math.atan2(p.x,p.z);
        const ring=Math.exp(-(((el-52-Math.sin(az*13)*4)/6)**2));c.lerp(C(lo),clamp((35-el)/90)).lerp(C(hi),ring*.75)}});
  };
  const strand=(pts,w,th,c=H)=>b.add(lock(pts,w,th,V(0,0,0),LOD<1?8:18),{c,paint:(p,n,col)=>{col.lerp(C(lo),clamp((.05-p.y)*1.1)*.7);if(n.y>.55)col.lerp(C(hi),.35)}});
  const bang=(az0,el0,az1,el1,w,off=.05,th=.03)=>strand([P(az0,el0,.03),P(lerp(az0,az1,.45),lerp(el0,el1,.45),off+.012),P(az1,el1,off*.7)],w,th);
  switch(L.hair){
    case'bald':b.shine=1;break;
    case'fringe':cap([[0,95],[62,95],[78,14],[110,6],[180,2]],.05,.012);
      for(let i=-1;i<=1;i++)strand([P(i*22-55,62,.0),P(i*16-15,86,.07),P(i*18+42,64,.035)],.012,.01);
      for(const s of[-1,1])for(let i=0;i<4;i++)strand([P(s*(82+i*10),14,.04),P(s*(86+i*11),0,.10),P(s*(88+i*13),-16+i*3,.08)],.05,.035);break;
    case'side':cap([[0,44],[40,42],[70,18],[92,-8],[120,-22],[180,-34]],.045);
      [-38,-24,-8,8,24,40,54].forEach((a,i)=>bang(-30+i*4,64,a+8,36-(i%3)*3-(i>4?6:0),.052,.055));
      strand([P(150,82,.03),P(170,84,.12),P(120,70,.16)],.018,.014);strand([P(-150,86,.03),P(-100,84,.10),P(-80,66,.13)],.014,.012);break;
    case'long':cap([[0,40],[45,36],[72,6],[100,-30],[180,-48]],.055);
      [-46,-31,-16,0,15,30,45].forEach((a,i)=>bang(a*.5,72,a,20+(i%2)*4,.055,.06));
      for(const s of[-1,1]){strand([P(s*50,58,.05),P(s*68,10,.075),V(s*h.w*1.02,-.34,.13),V(s*h.w*.92,-.66,.17)],.062,.04);
        strand([P(s*74,40,.05),P(s*88,-8,.08),V(s*h.w*1.12,-.42,.02),V(s*h.w*1.02,-.80,.08)],.085,.05)}
      for(let i=-3;i<=3;i++)strand([P(180+i*24,50,.05),P(180+i*24,-15,.09),V(-Math.sin(i*24*D)*.33,-.5,-Math.cos(i*24*D)*.24-.02),V(-Math.sin(i*24*D)*.30,-.92,-.2)],.1,.05);break;
    case'bob':cap([[0,38],[48,34],[74,0],[100,-30],[180,-42]],.06);
      [-48,-34,-20,-7,7,20,34,48].forEach((a,i)=>bang(a*.6,72,a*1.02,17+(i%2)*2,.05,.062));
      for(let i=0;i<9;i++){const a=62+i*29.5;strand([P(a,48,.05),P(a,0,.10),P(a,-34,.115),P(a+(a<180?-7:7),-50,.03)],.095,.05)}break;
    case'bowl':cap([[0,24],[60,20],[95,10],[180,-8]],.085,.005);
      for(let i=0;i<22;i++){const a=i*360/22;const e=Math.abs(((a+180)%360)-180)<70?14:Math.abs(((a+180)%360)-180)<110?3:-14;strand([P(a,52,.07),P(a,e+16,.095),P(a,e,.075)],.058,.028)}break;
    case'afro':cap([[0,44],[60,38],[90,6],[180,-20]],.05);
      b.add(blob(1,3,.06,4),{c:H,paint:(p,n,c)=>c.lerp(C(lo),clamp(.4-p.y*.6)).lerp(C(hi),clamp(n.y*n.y*n.y)*.35)},T(0,.27,-.10,0,0,0,.46,.37,.38));
      for(let i=0;i<34;i++){const a=r()*360,e=r()*95-5;if(e<34&&(a<75||a>285))continue;const q=V(Math.sin(a*D)*Math.cos(e*D)*.44,.27+Math.sin(e*D)*.39,-.10+Math.cos(a*D)*Math.cos(e*D)*.35);b.add(blob(.075+r()*.035,i,.15,1),{c:i%3?H:hi,c2:lo},T(q.x,q.y,q.z))}break;
    case'perm':cap([[0,42],[55,38],[82,4],[180,-30]],.05);
      for(let i=0;i<78;i++){const y=1-(i+.5)/78*1.45,q=i*2.39996,e=Math.asin(clamp(y,-1,1))/D,a=(q/D)%360,f=Math.min(a,360-a);if(e<(f<56?37:f<84?6:-32))continue;
        const p=P(a,e,.07);b.add(blob(.062+r()*.022,i,.12,1),{c:i%4?H:hi,c2:lo},T(p.x,p.y,p.z))}break;
    case'bun':cap([[0,50],[45,42],[74,12],[100,-12],[180,-34]],.04,.012);
      b.add(blob(.15,5,.06,2),{c:H,c2:lo,paint:(p,n,c)=>{if(Math.sin(p.y*70+p.x*20)>.7)c.lerp(C(lo),.45)}},T(0,h.h+.12,-.05,.2,0,0,1.1,.9,1));
      b.add(new THREE.TorusGeometry(.085,.02,8,18),{c:'#d9487a'},T(0,h.h+.02,-.05,Math.PI/2+.2));
      for(const s of[-1,1])strand([P(s*8,76,.03),P(s*36,52,.055),P(s*72,18,.04)],.075,.03);
      b.add(cyl(.008,.008,.42,6),{c:'#c9963c'},T(0,h.h+.13,-.05,0,.4,1.2));b.add(ball(.028),{c:'#e2574c'},T(.2,h.h+.205,-.12));break;
    case'spiky':cap([[0,42],[50,36],[76,8],[105,-18],[180,-36]],.05);
      for(let i=0;i<30;i++){const a=r()*360,e=22+r()*66,p=P(a,e,.02),up=p.clone().normalize(),q=p.clone().addScaledVector(up,.14),t=p.clone().addScaledVector(up,.27+r()*.08);t.y+=.05;t.x+=.05;if(e<44&&(a<60||a>300))continue;strand([p,q,t],.075,.05)}
      for(let i=0;i<7;i++){const a=110+i*24;strand([P(a,0,.03),P(a,-14,.12),P(a,-22,.24)],.075,.045)}
      bang(-30,72,-52,12,.05,.07);bang(-12,74,-30,2,.075,.085);bang(0,74,-8,14,.06,.08);bang(14,74,16,24,.05,.07);bang(28,72,38,20,.055,.07);bang(40,68,58,10,.05,.07);break;
    case'twin':cap([[0,42],[45,38],[74,10],[100,-10],[180,-34]],.045,.012);
      [-44,-28,-10,8,26,42].forEach((a,i)=>bang(a*.4,72,a,22+(i%2)*5,.056,.058));
      for(const s of[-1,1]){const o=P(s*100,34,.05);
        for(let i=0;i<5;i++){const w=(i-2)*.045;strand([o,V(o.x+s*(.16+w*.4),o.y+.05,o.z+w),V(o.x+s*(.24+w),o.y-.26,o.z+w*1.3),V(o.x+s*(.13+w),o.y-.58+Math.abs(w)*2,o.z+w)],.082,.06)}
        b.add(blob(.05,1,.05,1),{c:'#e2574c'},T(o.x+s*.03,o.y+.01,o.z));for(const k of[-1,1])b.add(blob(.075,2,.08,1),{c:'#f26a5c',c2:'#c43c44'},T(o.x+s*.045,o.y+k*.085,o.z+.03,0,0,s*k*.3,.55,1.05,.8));
        strand([P(s*58,40,.05),P(s*70,8,.06),P(s*68,-26,.05)],.035,.022)}break;
    case'pomp':cap([[0,52],[50,46],[74,10],[92,-14],[120,-10],[180,-34]],.04,.014);
      for(let i=-3;i<=3;i++){const a=i*13;strand([P(a*1.1,45,.01),P(a,56,.115),P(a*.9,80,.10),P(180-a,66,.05)],.072,.07)}
      strand([P(-44,46,.02),P(-14,50,.10),P(26,47,.10),P(54,40,.03)],.06,.05);
      for(const s of[-1,1])strand([P(s*84,20,.03),P(s*86,-8,.035),P(s*82,-26,.02)],.035,.02);break;
    case'pony':cap([[0,50],[45,44],[74,14],[100,-8],[180,-34]],.04,.014);
      {const o=P(180,48,.06);for(let i=-2;i<=2;i++)strand([o,V(i*.05,o.y+.12,o.z-.14),V(i*.075,o.y-.18,o.z-.25),V(i*.05,o.y-.6+Math.abs(i)*.05,o.z-.14)],.085,.06);b.add(new THREE.TorusGeometry(.05,.024,8,14),{c:'#ffd24a'},T(o.x,o.y+.02,o.z,.7));}
      bang(-20,74,-56,18,.05,.05);bang(10,74,54,22,.04,.05);bang(0,70,-22,34,.03,.05);break;
  }
}
function buildBeard(b,L){
  if(!L.beard)return;const H=L.hairColor,lo=dark(H,.4),m=L.mouth,P=(a,e,o)=>headP(L,a*D,e*D,o);
  const zf=(x,y)=>frontZ(L,x,y);
  const stache=(w,dy,th,rise=0)=>{for(const s of[-1,1]){const y=m.y+.045;b.add(lock([V(0,y+.005,zf(0,y)+.012),V(s*w*.55,y+dy*.3,zf(s*w*.55,y)+.022),V(s*w,y+dy+rise,zf(Math.min(w,.2),y+dy)+.012)],th,th*.6,V(),8,t=>(.75+.5*Math.sin(t*2.4))*(t>.98?0:1)*(1-t*.6)),{c:H,c2:lo})}};
  if(L.beard==='full'){
    b.add(headGrid(L,72,44,(az,el)=>{const a=Math.abs(az)/D,e=el/D,top=a<22?-40+a*.1:a<44?lerp(-38,-14,sstep(22,44,a)):a<80?lerp(-14,10,sstep(44,80,a)):10;const t=(1-sstep(top-6,top+2,e))*(1-sstep(84,96,a));return lerp(-.04,.055+.012*Math.sin(az*30),t)}),{c:H,c2:lo});
    for(let i=-4;i<=4;i++)b.add(lock([P(i*12,-44,.04),P(i*11,-62,.085),V(i*.032,-L.head.h*1.12-.09+Math.abs(i)*.022,.13)],.055,.035),{c:H,c2:lo});
    stache(.13,-.035,.032);
  }
  if(L.beard==='walrus')stache(.13,-.035,.042);
  if(L.beard==='thin')stache(.115,-.002,.013,.02);
  if(L.beard==='goatee'){for(let i=-2;i<=2;i++)b.add(lock([P(i*7,-46,.012),P(i*6,-62,.045),V(i*.014,-L.head.h-.055+Math.abs(i)*.012,.15)],.032,.026),{c:H,c2:lo})}
}
function buildAcc(b,L){
  const a=L.acc,E=L.eye,P=(x,e,o)=>headP(L,x*D,e*D,o),h=L.head;
  const glasses=(round,c)=>{const r=.086,z=Math.max(frontZ(L,E.x,E.y),frontZ(L,0,E.y)-.01)+.034;
    for(const s of[-1,1]){const g=round?new THREE.TorusGeometry(r,.0095,8,28):new THREE.TorusGeometry(r*1.16,.011,8,4,Math.PI*2);if(!round)g.rotateZ(Math.PI/4);
      b.add(g,{c},T(s*E.x,E.y,z,0,s*.16,0,1.02,round?1:.82,1));
      const e=P(s*88,3,.02),q=V(s*(E.x+r*1.0),E.y+.01,z-.012),mid=q.clone().add(e).multiplyScalar(.5),l=q.distanceTo(e);
      const m=new THREE.Matrix4().lookAt(q,e,V(0,1,0)).setPosition(mid);b.add(new THREE.BoxGeometry(.012,.014,l),{c},m)}
    b.add(cyl(.007,.007,Math.max(.02,E.x*2-r*1.9),6),{c},T(0,E.y+.012,z+.006,0,0,Math.PI/2))};
  if(a.includes('roundGlasses'))glasses(1,'#a8743a'); if(a.includes('squareGlasses'))glasses(0,'#33303f');
  if(a.includes('flower')){const p=P(58,46,.10);for(let i=0;i<6;i++){const q=i/6*Math.PI*2;b.add(ball(.034,8,6),{c:'#ffb0c4'},T(p.x+Math.cos(q)*.042,p.y+Math.sin(q)*.042,p.z,0,0,0,1,1,.55))}b.add(ball(.026,8,6),{c:'#ffd24a'},T(p.x,p.y,p.z+.018))}
  if(a.includes('pearls')){for(const s of[-1,1]){const p=P(s*88,-20,.03);b.add(ball(.034),{c:'#fff4e6',c2:'#dcc6d6'},T(p.x,p.y-.04,p.z+.02))}}
  if(a.includes('headphones')){b.add(new THREE.TorusGeometry(.5,.026,10,32,Math.PI),{c:'#2f8f8a',c2:'#1f5f66'},T(0,.05,-.02,0,0,0,.80,1.12,1));for(const s of[-1,1]){b.add(cyl(.10,.10,.075,20),{c:'#ff6b57',c2:'#c9403f'},T(s*(h.w+.055),.0,.0,0,0,Math.PI/2));b.add(new THREE.TorusGeometry(.075,.03,8,20),{c:'#33303f'},T(s*(h.w+.02),0,0,0,Math.PI/2))}}
  if(a.includes('beret')){b.add(blob(.36,2,.03,3),{c:'#c8374a',c2:'#8a2340'},T(-.05,h.h+.03,-.03,-.12,0,.22,1.08,.36,1.02));b.add(cyl(.012,.018,.07,8),{c:'#8a2340'},T(-.08,h.h+.18,-.05,0,0,.2))}
  if(a.includes('headband'))b.add(grid(48,2,(u,v,o)=>{const az=(u*360-180)*D;headP(L,az,(39+v*9)*D,.052,o)}),{c:'#ffd24a'});
  if(a.includes('bandaid')){const y=-.085,x=.13;b.add(rbox(.09,.034,.012,.005),{c:'#ffe2b0'},T(x,y,frontZ(L,x,y)+.006,0,.5,.3))}
}
function noseGeo(b,L){
  const n=L.nose,z=frontZ(L,0,n.y),s=n.s*.034,c=L.skin,c2='#'+C(L.skin).lerp(C('#e2604e'),n.kind==='bulb'?.42:.22).getHexString();
  if(n.kind==='small')b.add(ball(s,12,10),{c,c2},T(0,n.y,z-.004,0,0,0,.8,.8,.75));
  if(n.kind==='bulb')b.add(ball(s*1.25,16,12),{c:c2,c2:dark(c2,.12)},T(0,n.y,z+.008,0,0,0,1.15,.95,1));
  if(n.kind==='broad'){b.add(ball(s,14,10),{c,c2},T(0,n.y,z+.014,0,0,0,1.15,.95,1.1));for(const k of[-1,1])b.add(ball(s*.68,12,8),{c,c2},T(k*s*.95,n.y-s*.18,z+.004));b.add(ball(s,12,10),{c},T(0,n.y+s*1.1,z-.004,0,0,0,.62,1.5,.7))}
  if(n.kind==='long'){b.add(ball(s,14,10),{c,c2},T(0,n.y,z+.022,0,0,0,.82,1,1.25));b.add(ball(s,14,10),{c},T(0,n.y+s*1.3,z+.004,-.25,0,0,.56,1.9,.85))}
}

export class Character{
  constructor(L,scale=1,lod=1){LOD=lod;
    this.look=L;this.root=new THREE.Group();this.mats=[toonMat(),outlineMat(.0062)];this.expr='neutral';this.st={gx:0,gy:0};this.t=rnd(100);this.blinkT=rnd(1,3);
    this.hipY=.76;this.sit=0;this.walk=0;this.pose='rest';this.headTilt=V();this.headGoal=V();this.lean=0;this.talkT=0;this.k=0;
    this.build();this.root.scale.setScalar(scale);this.refresh();this.update(0,true);LOD=1;
  }
  part(b){const m=b.mesh(this.mats[0],this.mats[1]);return m}
  build(){
    const L=this.look,sk=L.skin,skd='#'+C(sk).lerp(C('#c8505a'),.32).getHexString(),[c1,c2]=L.cloth,D1=dark(c1,.28),bt=L.body;
    this.spine=new THREE.Group();this.root.add(this.spine);
    // --- 身體 ---
    let b=new Builder();const W={slim:.185,normal:.21,muscle:.27,round:.26}[bt],belly={slim:.155,normal:.18,muscle:.19,round:.30}[bt],dz=bt==='round'?.86:.66;
    this.sw=W+.008;const tk=L.outfit==='tank';
    const prof=[[0,-.06],[belly*.92,-.05],[belly*1.02,.06],[belly,.16],[lerp(belly,W,.7),.28],[W*1.02,.38],[W*.88,.445],[W*.5,.49],[.075,.515],[.07,.56],[0,.57]];
    const cv=new THREE.CatmullRomCurve3(prof.map(p=>V(p[0],p[1],0)),false,'catmullrom',.35),dense=cv.getPoints(qn(80)+10).map(p=>[Math.max(0,p.x),p.y]);b.add(lathe(dense,qn(72)),{c:c1,paint:(p,n,c)=>{
      c.lerp(C(D1),clamp((.12-p.y)*2.2));
      if(L.outfit==='stripe'&&Math.sin(p.y*62)>.25)c.set(c2);
      if(L.outfit==='floral'&&Math.sin(p.x*48+2)*Math.sin(p.y*46)*Math.cos(p.z*30)>.42)c.set(c2);
      if(L.outfit==='suit'&&p.z>.02&&Math.abs(p.x)<(p.y-.12)*.26)c.set('#fdf8ee');
      if(L.outfit==='jacket'&&p.z>.02&&Math.abs(p.x)<.05+(p.y>.3?(p.y-.3)*.2:0))c.set('#e8e2ee');
      if(L.outfit==='vest'&&(Math.abs(p.x)>W*.82&&p.y>.2||p.z>0&&Math.abs(p.x)<(p.y-.2)*.28))c.set(c2);
      if(L.outfit==='overall'&&p.y<.3&&(p.y<.12||Math.abs(p.x)<.13&&p.z>0))c.set(c2);
      if(tk&&(p.y>.40&&Math.abs(p.x)>W*.62||p.z>0&&p.y>.38+Math.abs(p.x)*.9||p.y>.47))c.set(sk);
      if(p.y>.505)c.set(L.outfit==='turtle'?c1:skd);
    }},T(0,0,0,0,0,0,1,1,dz));
    const zt=y=>{for(let i=1;i<prof.length;i++)if(prof[i][1]>=y)return lerp(prof[i-1][0],prof[i][0],(y-prof[i-1][1])/(prof[i][1]-prof[i-1][1]))*dz;return .05};
    if(L.outfit==='suit'){b.add(lock([V(0,.45,zt(.45)+.02),V(0,.32,zt(.32)+.025),V(0,.12,zt(.12)+.022)],.034,.014,V(0,.3,-1),8,t=>.55+.45*Math.sin(t*3)),{c:c2,c2:dark(c2)});
      for(const s of[-1,1])b.add(lock([V(s*.07,.49,.07),V(s*.095,.36,zt(.36)*.95+.012),V(s*.02,.14,zt(.14)+.014)],.045,.014,V(0,.3,-1),8,t=>Math.sin((1-t)*2.6+.2)),{c:lite(c1,.14)})}
    if(L.outfit==='hoodie'||L.outfit==='turtle')b.add(new THREE.TorusGeometry(L.outfit==='hoodie'?.135:.082,L.outfit==='hoodie'?.055:.034,10,24),{c:lite(c1,.12),c2:D1},T(0,.485+(L.outfit==='turtle'?.03:0),L.outfit==='hoodie'?-.02:0,Math.PI/2-.18));
    if(L.outfit==='hoodie')for(const s of[-1,1])b.add(cyl(.008,.008,.13,6),{c:c2},T(s*.055,.39,zt(.40)+.022,.2));
    if(L.outfit==='shawl'){b.add(lathe([[0,.10],[W*1.34,.13],[W*1.28,.28],[W*.98,.43],[.1,.53],[0,.54]],28),{c:c1,c2:D1,paint:(p,n,c)=>{if(p.y<.19&&Math.sin(Math.atan2(p.x,p.z)*24)>0)c.set(c2)}},T(0,0,.005,0,0,0,1,1,.86));b.add(ball(.032),{c:'#ffd24a'},T(0,.41,zt(.41)*1.12+.05))}
    if(L.outfit==='jacket'){for(const s of[-1,1])b.add(lock([V(s*.05,.50,.09),V(s*.13,.48,.03),V(s*.12,.52,-.07)],.05,.02,V(0,.4,0),8,()=>1),{c:c1,c2:D1});b.add(new THREE.TorusGeometry(.09,.008,6,20),{c:c2},T(0,.42,zt(.42)*.6+.045,.5));b.add(ball(.022),{c:c2},T(0,.335,zt(.33)+.03))}
    if(L.outfit==='dress'){for(const s of[-1,1])b.add(blob(.075,2,.05,1),{c:c1},T(s*.05,.46,zt(.46)+.02,.5,0,s*.5,1,.45,.4));b.add(ball(.022),{c:c2},T(0,.455,zt(.45)+.055))}
    if(L.outfit==='overall')for(const s of[-1,1]){b.add(lock([V(s*.10,.28,zt(.28)+.016),V(s*.11,.42,zt(.42)+.01),V(s*.09,.485,-.03)],.022,.01,V(0,.3,-.2),8,()=>1),{c:c2});b.add(ball(.02),{c:'#ffd24a'},T(s*.10,.285,zt(.28)+.022))}
    if(L.outfit==='vest'){b.add(lock([V(0,.45,zt(.45)+.03),V(-.055,.45,zt(.45)+.025),V(-.09,.45,zt(.45)+.0)],.028,.014,V(0,.4,0),6,t=>.3+t),{c:'#c8443f'});b.add(lock([V(0,.45,zt(.45)+.03),V(.055,.45,zt(.45)+.025),V(.09,.45,zt(.45)+.0)],.028,.014,V(0,.4,0),6,t=>.3+t),{c:'#c8443f'});for(let i=0;i<3;i++)b.add(ball(.013,8,6),{c:'#ffd24a'},T(0,.1+i*.08,zt(.1+i*.08)+.012))}
    if(bt==='muscle')for(const s of[-1,1])b.add(ball(.115,16,12),{c:c1,c2:D1,paint:(p,n,c)=>{}},T(s*.105,.34,zt(.34)*.62,0,0,s*.2,1.05,.72,.55));
    this.spine.add(this.torso=this.part(b));
    // --- 頭 ---
    this.head=new THREE.Group();this.spine.add(this.head);b=new Builder();
    b.add(headGrid(L,48,36,()=>0),{c:sk,paint:(p,n,c)=>{c.lerp(C(skd),clamp(-(p.y+.16)*1.5)*.6);if(L.hair==='bald'&&n.y>.6&&p.x<-.02&&p.x>-.14&&p.z>.0&&p.z<.16)c.lerp(C('#fff'),.55)}});
    for(const s of[-1,1]){const e=headP(L,s*90*D,-4*D,0);b.add(ball(.07,14,10),{c:sk,c2:skd},T(e.x+s*.012,e.y,e.z-.015,0,s*.35,s*-.12,.5,1,.8));b.add(ball(.042,10,8),{c:skd},T(e.x+s*.030,e.y,e.z+.012,0,s*.35,0,.45,1,.6))}
    noseGeo(b,L);buildHair(b,L);buildBeard(b,L);buildAcc(b,L);
    this.head.add(this.headMesh=this.part(b));
    // 臉部貼圖殼
    this.cv=document.createElement('canvas');this.cv.width=this.cv.height=640;this.tex=new THREE.CanvasTexture(this.cv);this.tex.colorSpace=THREE.SRGBColorSpace;this.tex.generateMipmaps=false;this.tex.minFilter=THREE.LinearFilter;
    const fg=grid(40,36,(u,v,o)=>headP(L,(u*176-88)*D,(v*140-80)*D,.0025,o),false),fp=fg.attributes.position,uv=[];for(let i=0;i<fp.count;i++)uv.push(fp.getX(i)/.8+.5,fp.getY(i)/.8+.5);fg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    this.face=new THREE.Mesh(fg,patchToon(new THREE.MeshToonMaterial({map:this.tex,transparent:true,color:'#e6dcdf',gradientMap:gradientMap(),depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}),false));this.face.renderOrder=2;this.head.add(this.face);
    // --- 四肢 ---
    const limb=(r1,r2,len,ca,cb,mid)=>{const g=new Builder();g.add(lathe([[0,-r1],[r1*.38,-r1*.925],[r1*.71,-r1*.71],[r1*.925,-r1*.38],[r1,0],[lerp(r1,r2,.5)*(mid||1),len*.45],[r2,len],[r2*.7,len+r2*.6],[0,len+r2*.85]],14),{c:ca,c2:cb});return this.part(g)};
    const bare=tk||L.outfit==='overall'&&0,mu=bt==='muscle'?1.55:bt==='round'?1.25:1,ua=.26,fa=.25;this.ua=ua;this.fa=fa;this.arms=[];
    const sl=L.outfit==='vest'||L.outfit==='overall'&&0?c2:L.outfit==='jacket'?c1:c1,wide=L.outfit==='shawl'?1.25:1;
    for(const s of[-1,1]){const up=limb(.058*mu*wide,.045*mu,ua,bare?sk:sl,bare?sk:dark(sl,.15),bare&&bt==='muscle'?1.35:1);
      const lo=limb(.046*mu,.036*mu*(bare?1:1.12),fa,bare?sk:sl,bare?sk:dark(sl,.15));
      const hb=new Builder();if(!bare)hb.add(cyl(.046*mu,.046*mu,.03,14),{c:lite(sl,.5)},T(0,-.012,0));
      hb.add(ball(.052,14,10),{c:sk,c2:sk},T(0,.045,0,0,0,0,.95,1.15,.62));hb.add(ball(.022,10,8),{c:sk},T(-s*.045,.035,.015,0,0,s*.6,.9,1.6,.9));for(let i=-1;i<=1;i++)hb.add(ball(.019,8,6),{c:sk},T(i*.029,.098-Math.abs(i)*.007,0,0,0,0,.9,1.4,.9));
      const hand=this.part(hb);this.root.add(up,lo,hand);this.arms.push({s,up,lo,hand,cur:V(s*.2,.6,.2),goal:V(s*.2,.6,.2),rot:0})}
    this.legs=[];this.ul=.37;this.ll=.37;const pr=bt==='round'?1.3:bt==='muscle'?1.2:1,skirt=L.outfit==='dress'||L.outfit==='floral';
    for(const s of[-1,1]){const up=limb(.085*pr,.066*pr,this.ul,L.pants,dark(L.pants,.15)),lo=limb(.066*pr,skirt?.04:.056,this.ll,skirt?sk:L.pants,skirt?skd:dark(L.pants,.2));
      const fb=new Builder();fb.add(blob(.085,1,.0,2),{c:'#6b3a34',c2:'#3a2036'},T(0,.05,.055,0,0,0,.82,.62,1.45));const foot=this.part(fb);this.root.add(up,lo,foot);this.legs.push({s,up,lo,foot})}
    if(skirt){const sb=new Builder();sb.add(lathe([[0,-.2],[belly*1.30,-.27],[belly*1.36,-.26],[belly*1.22,-.12],[belly*.98,.02],[0,.02]],28),{c:L.pants,c2:dark(L.pants,.3)});this.skirt=this.part(sb);this.root.add(this.skirt)}
  }
  setExpr(e,talk=0){if(e)this.expr=e;this.talkT=talk;this.refresh()}
  refresh(){paintFace(this.cv,this.look,this.expr,this.st);this.tex.needsUpdate=true;this.drawn=[this.expr,this.st.gx.toFixed(1),this.st.gy.toFixed(1),this.st.blink,this.st.talk].join()}
  // 二骨 IK
  ik(root,tgt,l1,l2,hint,A,B,end){
    const d=tgt.clone().sub(root);let L=d.length();const mx=(l1+l2)*.995;if(L>mx){d.multiplyScalar(mx/L);L=mx}const e=root.clone().add(d),dir=d.clone().normalize();
    const a=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-a*a)),pole=hint.clone().addScaledVector(dir,-hint.dot(dir)).normalize();
    const k=root.clone().addScaledVector(dir,a).addScaledVector(pole,h),UP=V(0,1,0);
    A.position.copy(root);A.quaternion.setFromUnitVectors(UP,k.clone().sub(root).normalize());
    B.position.copy(k);B.quaternion.setFromUnitVectors(UP,e.clone().sub(k).normalize());
    if(end){end.position.copy(e);end.quaternion.copy(B.quaternion)}return e;
  }
  update(dt,snap){
    this.t+=dt;const t=this.t,st=this.st;
    if((this.blinkT-=dt)<0){st.blink=!st.blink;this.blinkT=st.blink?.12:rnd(1.6,4.6)}
    if(this.talkT>0){this.talkT-=dt;st.talk=this.talkT>0?(Math.sin(t*21)>0?1:0):0}else st.talk=0;
    const key=[this.expr,st.gx.toFixed(1),st.gy.toFixed(1),st.blink,st.talk].join();if(key!==this.drawn)this.refresh();
    const sit=this.sit,hip=lerp(this.hipY,.545,sit),br=Math.sin(t*1.9)*.006,k=snap?1:1-Math.exp(-dt*9);
    const bob=this.walk*Math.abs(Math.sin(t*7))*.035;
    this.spine.position.set(this.walk*Math.sin(t*7)*.012,hip+bob,0);this.spine.rotation.set(this.lean+(['laugh','knee'].includes(this.pose)?Math.sin(t*16)*.035:0),0,this.walk*Math.sin(t*7)*.04);
    this.torso.scale.set(1+br*.8,1+br,1+br*1.6);
    this.headTilt.lerp(this.headGoal,k*.7);
    const H=this.look.head;this.head.position.set(0,.555+H.h*H.chin*.86+br*1.4+(this.pose==='laugh'?Math.abs(Math.sin(t*13))*.02:0),.02);
    this.head.rotation.set(this.headTilt.x+Math.sin(t*.9)*.012,this.headTilt.y+Math.sin(t*.6)*.02,this.headTilt.z+Math.sin(t*.75)*.015+this.walk*Math.sin(t*7)*-.03);
    for(const L of this.legs){const s=L.s,ph=t*7+(s>0?Math.PI:0),w=this.walk;
      const stand=V(s*.1,.045+w*Math.max(0,Math.cos(ph))*.09,w*Math.sin(ph)*.17),sitT=V(s*.14,.045,.40),tg=stand.lerp(sitT,sit);
      this.ik(V(s*.095,hip-.0,0),tg,this.ul,this.ll,V(s*.12,.1,1),L.up,L.lo);L.foot.position.copy(tg).y-=.045;L.foot.rotation.set(-w*Math.sin(ph)*.35,s*.12,0)}
    if(this.skirt){this.skirt.position.set(0,hip,.02+.10*sit);this.skirt.rotation.x=-.75*sit}
    const sh=hip+bob+.375,hy=this.head.position.y+hip,P=this.pose,sy=hip+bob+.375*Math.cos(this.lean),sz=.375*Math.sin(this.lean),K=this.k;
    for(const A of this.arms){const s=A.s,g=A.goal;let rot=0;
      if(this.walk>.3)g.set(s*.24,hip-.05,-Math.sin(t*7+(s>0?Math.PI:0))*.16);
      else if(P==='rest')g.set(s*.15,.63,.30);
      else if(P==='think'&&s>0){g.set(.07,hy-H.h*H.chin-.045,.24)}else if(P==='think')g.set(.05,.80,.24);
      else if(P==='peace'&&s>0)g.set(H.w+.17+Math.sin(t*5)*.02,hy-.20+Math.cos(t*5)*.012,.16);
      else if(P==='hold')g.set(s*.20,sh-.04,.335);
      else if(P==='show')g.set(s*.245,sh-.02,.30);
      else if(P==='tear')g.set(s*(.10+.27*K)+(K<.05?Math.sin(t*40)*.008:0),sh+.0+.06*K,.35);
      else if(P==='slump')g.set(s*.19,hip+.20,.44);
      else if(P==='knee')s>0?g.set(.22,.66+Math.abs(Math.sin(t*9))*.16,.38):g.set(-.06,sh-.20,.27);
      else if(P==='hug')g.set(-s*.04,sh-.10+(s>0?.05:0),this.look.body==='round'?.38:.31);
      else if(P==='lift')g.set(s*.20,hy+H.h+.30,.10);
      else if(P==='cross')g.set(-s*.11,sh-.13+(s>0?.04:0),.22);
      else if(P==='read')g.set(s*.27,hy-.06,.42);
      else if(P==='chin')s>0?g.set(.10,hy-H.h*H.chin-.03,.26):g.set(.08,sh-.17,.25);
      else if(P==='shock')g.set(s*(H.w+.02),hy-.08,.17);
      else if(P==='angry'){g.set(s*.27+Math.sin(t*30)*.004,sh+.06,.2)}
      else if(P==='cheer')g.set(s*.36,hy+.26+Math.sin(t*9+s)*.05,.08);
      else if(P==='laugh')g.set(s*.06,sh-.2,.26);
      else g.set(s*.15,.63,.30);
      A.cur.lerp(g,k);const b=this.root.scale.x;this.ik(V(s*this.sw,sy,sz),A.cur,this.ua,this.fa,V(s*.9,-.8,-.45),A.up,A.lo,A.hand);
      if(P==='rest'&&this.walk<.3)A.hand.quaternion.setFromEuler(new THREE.Euler(1.75,0,-s*.2))}
  }
  dispose(){this.root.traverse(o=>{if(o.geometry)o.geometry.dispose()});this.mats.forEach(m=>m.dispose());this.face.material.dispose();this.tex.dispose();this.root.removeFromParent()}
}
