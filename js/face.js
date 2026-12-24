// 五官繪製：角色臉部貼圖與「五官印章」共用
const TAU=Math.PI*2, INK='#33202f';
const shade=(hex,k)=>{const n=parseInt(hex.slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`};
export {shade};

// 單眼。side=-1 畫面左、1 畫面右；r 為半徑
export function drawEye(g,type,side,r,o={}){
  const c=o.c||'#5b3a29',lid=o.lid||0,gx=(o.gx||0)*r*.22,gy=(o.gy||0)*r*.2;
  g.save();g.lineCap='round';g.lineJoin='round';
  if(o.closed==='happy'||o.closed==='blink'||type==='narrow'&&!o.wide){
    g.strokeStyle=INK;g.lineWidth=r*.24;g.beginPath();
    if(o.closed==='happy'||type==='narrow'&&o.closed!=='blink')g.arc(0,r*.55,r*.95,Math.PI*1.17,Math.PI*1.83);
    else g.arc(0,-r*.35,r*.9,Math.PI*.17,Math.PI*.83);
    g.stroke();
    if(o.lash){g.lineWidth=r*.13;g.beginPath();g.moveTo(side*r*.8,r*.05);g.lineTo(side*r*1.15,-r*.05);g.stroke()}
    g.restore();return;
  }
  if(type==='dot'&&!o.wide){
    g.fillStyle=INK;g.beginPath();g.ellipse(gx,gy,r*.52,r*.66*(1-lid*.6),0,0,TAU);g.fill();
    g.fillStyle='#fff';g.beginPath();g.arc(gx-r*.14,gy-r*.24,r*.17,0,TAU);g.fill();g.restore();return;
  }
  const slant=(type==='sharp'?-.24:type==='droopy'?.22:0)*side, w=r*(type==='sharp'?1.12:1), h=r*(type==='sharp'?.72:type==='sleepy'?.86:type==='droopy'?.8:1.08);
  g.rotate(slant);
  const shape=()=>{g.beginPath();g.ellipse(0,0,w,h,0,0,TAU)};
  if(o.shadow){g.fillStyle=o.shadow;g.globalAlpha=.6;g.beginPath();g.ellipse(0,-h*.35,w*1.15,h*1.05,0,Math.PI,TAU);g.fill();g.globalAlpha=1}
  g.save();shape();g.clip();
  g.fillStyle='#fffdf8';g.fillRect(-r*2,-r*2,r*4,r*4);
  const ir=r*(o.wide?.42:type==='sharp'?.60:.74);
  const gr=g.createLinearGradient(0,-ir,0,ir);gr.addColorStop(0,shade(c,-.55));gr.addColorStop(.55,c);gr.addColorStop(1,shade(c,.45));
  g.fillStyle=gr;g.beginPath();g.ellipse(gx,gy+r*.06,ir*.92,ir*1.06,0,0,TAU);g.fill();
  g.strokeStyle=shade(c,-.65);g.lineWidth=r*.07;g.stroke();
  g.fillStyle='#20131f';g.beginPath();g.ellipse(gx,gy+r*.04,ir*.42,ir*.52,0,0,TAU);g.fill();
  g.fillStyle='rgba(51,32,60,.28)';g.fillRect(-r*2,-r*2,r*4,r*2-h*.55);
  g.fillStyle='#fff';g.beginPath();g.ellipse(gx-ir*.36,gy-ir*.40,ir*.30,ir*.34,0,0,TAU);g.fill();
  g.beginPath();g.arc(gx+ir*.38,gy+ir*.46,ir*.15,0,TAU);g.fill();
  if(o.star){g.fillStyle='#fff3a8';star(g,gx,gy,ir*.75);g.fill()}
  const L=Math.max(lid,type==='sleepy'&&!o.wide?.34:type==='sharp'&&!o.wide?.12:0);
  if(L>0){g.fillStyle=o.skin||'#f3c3a0';g.fillRect(-r*2,-r*2,r*4,r*2-h+2*h*L);g.fillStyle='rgba(120,50,60,.18)';g.fillRect(-r*2,-r*2,r*4,r*2-h+2*h*L)}
  g.restore();
  // 上眼瞼粗線
  const ly=-h+2*h*L;g.strokeStyle=INK;g.lineWidth=r*.2;g.beginPath();
  if(L>.05){const hw=w*Math.sqrt(Math.max(0,1-(ly/h)**2));g.moveTo(-hw*1.04,ly+r*.08);g.quadraticCurveTo(0,ly-r*.1,hw*1.04,ly+r*.08)}
  else g.ellipse(0,0,w,h,0,Math.PI*1.04,Math.PI*1.96);
  g.stroke();
  g.lineWidth=r*.07;g.beginPath();g.ellipse(0,0,w,h,0,Math.PI*.2,Math.PI*.8);g.stroke();
  if(o.lash){g.lineWidth=r*.15;g.beginPath();g.moveTo(side*w*.86,-h*.42);g.lineTo(side*w*1.34,-h*.62);g.moveTo(side*w*.96,-h*.16);g.lineTo(side*w*1.38,-h*.24);g.stroke()}
  g.restore();
}
export function star(g,x,y,r,n=5,k=.45){g.beginPath();for(let i=0;i<n*2;i++){const a=-Math.PI/2+i*Math.PI/n,q=i%2?r*k:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath()}

// 嘴。w=半寬
export function drawMouth(g,kind,w,o={}){
  g.save();g.lineCap='round';g.lineJoin='round';const lw=Math.max(3,w*.13);g.strokeStyle=INK;g.lineWidth=lw;
  const lips=o.lips;
  const open=(yy,h)=>{const path=()=>{g.beginPath();g.moveTo(-w,yy);g.quadraticCurveTo(0,yy+w*.16,w,yy);g.bezierCurveTo(w*.95,yy+h*1.3,-w*.95,yy+h*1.3,-w,yy);g.closePath()};path();
    g.fillStyle='#7d2338';g.fill();g.save();g.clip();g.fillStyle='#f27a86';g.beginPath();g.ellipse(0,yy+h*.98,w*.55,h*.36,0,0,TAU);g.fill();
    g.fillStyle='#fffdf6';g.fillRect(-w*.82,yy,w*1.64,h*.2+w*.05);if(o.gap){g.fillStyle='#7d2338';g.fillRect(-w*.1,yy,w*.2,h*.4)}g.restore();path();
    if(lips){g.strokeStyle=lips;g.lineWidth=lw*1.9;g.stroke()}g.strokeStyle=INK;g.lineWidth=lips?lw*.6:lw;g.stroke()};
  const line=f=>{if(lips){g.strokeStyle=lips;g.lineWidth=lw*2.8;f();g.stroke();g.strokeStyle=shade('#8d2434',-.2);g.lineWidth=lw*.7}f();g.stroke()};
  switch(kind){
    case'happy':open(-w*.2,w*.95);break;
    case'laugh':open(-w*.35,w*1.35);break;
    case'talk':open(-w*.1,w*.5);break;
    case'frown':line(()=>{g.beginPath();g.moveTo(-w*.85,w*.28);g.quadraticCurveTo(0,-w*.42,w*.85,w*.28)});break;
    case'grit':g.beginPath();g.roundRect(-w,-w*.32,w*2,w*.7,w*.28);g.fillStyle='#fffdf6';g.fill();g.stroke();g.lineWidth=lw*.55;g.beginPath();g.moveTo(-w,0);g.lineTo(w,0);for(let i=-2;i<=2;i++){g.moveTo(i*w*.36,-w*.3);g.lineTo(i*w*.36,w*.35)}g.stroke();break;
    case'o':g.beginPath();g.ellipse(0,w*.1,w*.38,w*.52,0,0,TAU);g.fillStyle='#7d2338';g.fill();if(lips){g.strokeStyle=lips;g.lineWidth=lw*1.8}g.stroke();break;
    case'wave':line(()=>{g.beginPath();g.moveTo(-w,0);for(let i=1;i<=20;i++)g.lineTo(-w+w*2*i/20,Math.sin(i/20*TAU*2)*w*.17)});break;
    case'smirk':line(()=>{g.beginPath();g.moveTo(-w*.8,w*.06);g.quadraticCurveTo(w*.3,w*.2,w*.9,-w*.28)});break;
    case'pout':line(()=>{g.beginPath();g.moveTo(-w*.5,w*.1);g.quadraticCurveTo(-w*.25,-w*.2,0,w*.06);g.quadraticCurveTo(w*.25,-w*.2,w*.5,w*.1)});break;
    case'flat':line(()=>{g.beginPath();g.moveTo(-w*.8,0);g.lineTo(w*.8,0)});break;
    default:line(()=>{g.beginPath();g.moveTo(-w*.9,-w*.08);g.quadraticCurveTo(0,w*.42,w*.9,-w*.08)});
      if(o.gap){g.fillStyle='#fffdf6';g.lineWidth=lw*.6;g.beginPath();g.rect(-w*.2,w*.14,w*.38,w*.28);g.fill();g.stroke()}
  }
  g.restore();
}
export function drawBrow(g,side,w,t,ang,color,arch=.3){
  g.save();g.rotate(ang*side);g.fillStyle=color;g.beginPath();
  g.moveTo(-side*w*.5,t*.2);g.quadraticCurveTo(0,-w*arch-t*.6,side*w*.55,t*.1);g.quadraticCurveTo(0,-w*arch*.5+t*.6,-side*w*.5,t);g.closePath();g.fill();g.restore();
}

export const EXPR={
  neutral:{m:'smile'}, happy:{m:'happy',browY:.018,closed:'happy',blush:1}, laugh:{m:'laugh',browY:.03,closed:'happy',blush:1,tears:1},
  proud:{m:'smirk',browY:.02,lid:.3,blush:1}, love:{m:'happy',browY:.03,star:1,blush:1},
  angry:{m:'grit',browY:-.022,ang:.42,lid:.18,vein:1}, sad:{m:'frown',browY:.02,ang:-.4,lid:.2,tears:1}, shock:{m:'o',browY:.05,wide:1,gloom:1,sweat:1},
  awkward:{m:'wave',browY:.02,ang:-.2,sweat:1}, doubt:{m:'pout',browY:.0,uneven:1,lid:.25}, bored:{m:'flat',lid:.42}, shy:{m:'pout',blush:2,ang:-.18,gx:.9}, think:{m:'flat',browY:-.01,ang:.12},
};
const SPAN=.8;
// 將表情畫到臉部透明貼圖
export function paintFace(cv,L,ex,st={}){
  const S=cv.width,g=cv.getContext('2d'),u=S/SPAN,e=EXPR[ex]||EXPR.neutral,E=L.eye,X=x=>S/2+x*u,Y=y=>S/2-y*u;
  g.clearRect(0,0,S,S);
  const er=.056*E.s*u,at=(x,y,f)=>{g.save();g.translate(X(x),Y(y));f();g.restore()};
  // 腮紅
  const bl=(e.blush||0)+(L.acc.includes('blush')?.8:0);
  if(bl)for(const s of[-1,1])at(s*(E.x+.075),E.y-.085,()=>{const q=.055*u,G=g.createRadialGradient(0,0,0,0,0,q);const a=Math.min(.75,.36*bl);G.addColorStop(0,`rgba(255,96,96,${a})`);G.addColorStop(1,'rgba(255,96,96,0)');g.scale(1.25,.8);g.fillStyle=G;g.beginPath();g.arc(0,0,q,0,TAU);g.fill();
    if(bl>=1){g.strokeStyle='rgba(214,60,80,.55)';g.lineWidth=S*.004;g.beginPath();for(let i=-1;i<=1;i++){g.moveTo(i*q*.3+q*.08,-q*.18);g.lineTo(i*q*.3-q*.08,q*.18)}g.stroke()}});
  if(L.stubble)at(0,-.2,()=>{g.fillStyle='rgba(60,50,70,.22)';g.beginPath();g.ellipse(0,0,.17*u,.09*u,0,0,TAU);g.fill()});
  if(E.bags)for(const s of[-1,1])at(s*E.x,E.y-.058,()=>{g.strokeStyle='rgba(110,70,110,.55)';g.lineWidth=S*.007;g.beginPath();g.arc(0,-er*.5,er*.85,Math.PI*.2,Math.PI*.8);g.stroke();g.lineWidth=S*.004;g.beginPath();g.arc(0,-er*.3,er*.9,Math.PI*.25,Math.PI*.75);g.stroke()});
  if(L.wrinkles){g.strokeStyle='rgba(140,70,70,.5)';g.lineWidth=S*.005;g.lineCap='round';
    for(let i=0;i<2;i++){g.beginPath();g.moveTo(X(-.09+i*.01),Y(.155+i*.028));g.quadraticCurveTo(X(0),Y(.168+i*.028),X(.09-i*.01),Y(.155+i*.028));g.stroke()}
    for(const s of[-1,1]){g.beginPath();g.moveTo(X(s*.065),Y(-.1));g.quadraticCurveTo(X(s*.105),Y(-.13),X(s*.1),Y(-.175));g.stroke();for(let i=-1;i<=1;i++){g.beginPath();g.moveTo(X(s*(E.x+.065)),Y(E.y+i*.012));g.lineTo(X(s*(E.x+.09)),Y(E.y+i*.026));g.stroke()}}}
  if(L.acc.includes('freckles')){g.fillStyle='rgba(150,72,40,.6)';for(const s of[-1,1])for(const[a,b]of[[.07,-.075],[.095,-.062],[.12,-.078],[.085,-.095],[.11,-.1]]){g.beginPath();g.arc(X(s*a),Y(b),S*.0055,0,TAU);g.fill()}}
  if(L.acc.includes('mole')){g.fillStyle='#4a2a30';g.beginPath();g.arc(X(.085),Y(L.mouth.y+.035),S*.009,0,TAU);g.fill()}
  if(L.cleft){g.strokeStyle='rgba(130,60,50,.6)';g.lineWidth=S*.006;g.beginPath();g.moveTo(X(0),Y(-.29));g.lineTo(X(0),Y(-.325));g.stroke()}
  const gx=e.gx!==undefined?e.gx:st.gx||0,gy=st.gy||0;
  for(const s of[-1,1])at(s*E.x,E.y,()=>drawEye(g,E.type,s,er,{c:E.c,lash:E.lash,shadow:E.shadow,skin:L.skin,gx,gy,lid:e.lid||0,wide:e.wide,star:e.star,closed:st.blink?'blink':e.closed}));
  const B=L.brow,bc=L.browC||INK;
  for(const s of[-1,1]){const up=(e.browY||0)+(e.uneven&&s>0?.035:0);at(s*(E.x+.004),E.y+B.y+up,()=>drawBrow(g,s,B.w*u,B.t*u,-( (e.ang||0)+(B.angry?.2:0)-(B.sad?.16:0) ),bc,B.thin?.42:.26))}
  let m=e.m;if(st.talk)m=st.talk>1?'laugh':'talk';if(L.id==='spiky'&&m==='smile')m='smirk';if(L.id==='salary'&&m==='smile')m='flat';
  if(L.cat&&m==='smile')at(0,L.mouth.y,()=>{g.strokeStyle=INK;g.lineCap='round';g.lineWidth=S*.010;const w=L.mouth.w*.5*u;g.beginPath();g.arc(-w*.5,-w*.2,w*.5,.15,Math.PI*.95);g.stroke();g.beginPath();g.arc(w*.5,-w*.2,w*.5,.05*Math.PI,Math.PI-.15);g.stroke()});
  else if(!L.noMouth)at(0,L.mouth.y,()=>drawMouth(g,m,L.mouth.w*.62*u*(m==='o'?1.3:1),{lips:L.mouth.lips,gap:L.mouth.gap}));
  if(e.gloom){g.strokeStyle='rgba(70,80,150,.55)';g.lineWidth=S*.006;for(let i=0;i<6;i++){g.beginPath();g.moveTo(X(-.13+i*.03),Y(.22));g.lineTo(X(-.13+i*.03),Y(.15-(i%2)*.03));g.stroke()}}
  if(e.vein)at(.15,.17,()=>{g.strokeStyle='#e02f3c';g.lineWidth=S*.012;g.lineCap='round';const q=S*.03;for(let i=0;i<4;i++){g.rotate(Math.PI/2);g.beginPath();g.moveTo(q*.25,q);g.quadraticCurveTo(q*.3,q*.3,q,q*.25);g.stroke()}});
  const drop=(x,y,q)=>at(x,y,()=>{g.fillStyle='#8fd3f5';g.strokeStyle='#3f7fb0';g.lineWidth=S*.004;g.beginPath();g.moveTo(0,-q*1.5);g.bezierCurveTo(q*1.2,q*.2,q*.8,q,0,q);g.bezierCurveTo(-q*.8,q,-q*1.2,q*.2,0,-q*1.5);g.fill();g.stroke()});
  if(e.sweat){drop(E.x+.1,.07,S*.026)} if(e.tears){drop(-E.x-.055,E.y-.02,S*.02);drop(E.x+.055,E.y-.02,S*.02)}
}
