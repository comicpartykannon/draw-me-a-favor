// 迷因分享卡（1080×1350 PNG）
const F='Huninn,"Noto Sans CJK TC","PingFang TC","Microsoft JhengHei",sans-serif';
const img=s=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=s});
function wrap(g,t,w){const L=[];let l='';for(const c of t){if(g.measureText(l+c).width>w&&!'，。！？、」…'.includes(c)){L.push(l);l=c}else l+=c}if(l)L.push(l);return L}
export async function makeCard(w){
  try{await Promise.race([document.fonts.load('48px Huninn',w.quote+(w.quote2||'')+(w.title||'')+w.name+'0123456789元｜「」。？！…'+'畫得很好下次別了客人原貌玩家作品時間小費精神傷害筆觸照片監工的貓我分'),new Promise(r=>setTimeout(r,2500))])}catch{}
  const c=document.createElement('canvas');c.width=1080;c.height=1350;const g=c.getContext('2d'),[P,A]=await Promise.all([img(w.portrait),img(w.art)]);
  const col=w.topic||w.sat>=70?['#1f8a80','#ffd24a']:w.sat>=40?['#f0a33a','#e8503f']:['#e8503f','#ffd24a'];
  g.fillStyle=col[0];g.fillRect(0,0,1080,1350);g.save();g.globalAlpha=.13;g.fillStyle='#fff';g.translate(540,520);for(let i=0;i<18;i++){g.rotate(Math.PI/9);g.beginPath();g.moveTo(0,0);g.lineTo(-90,-1300);g.lineTo(90,-1300);g.fill()}g.restore();
  g.textAlign='center';g.textBaseline='alphabetic';g.lineJoin='round';g.font='66px '+F;g.lineWidth=16;g.strokeStyle='#3a2036';g.strokeText('畫得很好，下次別畫了',540,112);g.fillStyle='#fff9ee';g.fillText('畫得很好，下次別畫了',540,112);
  const frame=(im,x,y,s,r,label,bg)=>{g.save();g.translate(x,y);g.rotate(r);g.fillStyle='rgba(58,32,54,.32)';g.fillRect(-s/2-10,-s/2+4,s+44,s+94);g.fillStyle='#fffdf6';g.fillRect(-s/2-22,-s/2-22,s+44,s+94);g.fillStyle=bg;g.fillRect(-s/2,-s/2,s,s);g.drawImage(im,-s/2,-s/2,s,s);g.fillStyle='#3a2036';g.font='38px '+F;g.fillText(label,0,s/2+50);g.restore()};
  frame(P,282,428,420,-.045,w.photo?'照片':w.topic?'監工的貓':'客人原貌','#f7c79c');frame(A,790,452,460,.035,w.topic?'我的畫':'玩家作品','#fff');
  // 星等
  if(w.topic){g.font='52px '+F;g.lineWidth=12;g.strokeStyle='#3a2036';g.strokeText(w.name,540,806,960);g.fillStyle='#ffd24a';g.fillText(w.name,540,806,960)}
  else for(let i=0;i<5;i++){const x=540+(i-2)*92,y=795;g.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,r=k%2?18:41;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.closePath();g.lineWidth=10;g.strokeStyle='#3a2036';g.stroke();g.fillStyle=i<w.stars?'#ffd24a':'#8a6a78';g.fill()}
  // 對話框
  const fs=w.quote.length<=11?78:w.quote.length<=22?66:56,lh=fs*1.36;g.font=fs+'px '+F;const L=wrap(g,w.quote.startsWith('（')?w.quote:'「'+w.quote+'」',850).slice(0,4);g.font='38px '+F;const L2=w.quote2&&L.length<4?wrap(g,'「'+w.quote2+'」',900).slice(0,2):[];
  const h=L.length*lh+64,y0=866+Math.max(0,(352-h-L2.length*52-(L2.length?18:0))/2);g.fillStyle='#3a2036';g.beginPath();g.roundRect(62,y0+10,956,h,40);g.fill();g.fillStyle='#fffdf6';g.beginPath();g.roundRect(62,y0,956,h,40);g.fill();g.beginPath();g.moveTo(236,y0+4);g.lineTo(262,y0-34);g.lineTo(316,y0+4);g.fill();
  g.fillStyle='#fffdf6';L2.forEach((t,i)=>g.fillText(t,540,y0+h+64+i*52));g.fillStyle='#3a2036';g.font=fs+'px '+F;L.forEach((t,i)=>g.fillText(t,540,y0+32+fs*.98+i*lh));
  g.fillStyle='#3a2036';g.fillRect(0,1236,1080,114);g.fillStyle='#fff9ee';g.font='36px '+F;g.fillText(w.topic?`作畫 ${w.secs>=60?(w.secs/60|0)+' 分 ':''}${w.secs%60} 秒｜${w.strokes} 筆`:`${w.name}　作畫 ${w.secs} 秒｜${w.strokes} 筆｜小費 ${w.tip} 元｜精神傷害 ${w.harm}`,540,1306,1030);
  if(w.title){g.save();g.translate(170,214);g.rotate(-.12);g.font='40px '+F;const tw=g.measureText(w.title).width+56;g.fillStyle='#fffdf6';g.strokeStyle='#e8503f';g.lineWidth=7;g.beginPath();g.roundRect(-tw/2,-36,tw,72,12);g.fill();g.stroke();g.fillStyle='#e8503f';g.fillText(w.title,0,15);g.restore()}
  return c;
}

// 接龍長圖
export async function makeChain(title,steps,verdict){
  try{await Promise.race([document.fonts.load('48px Huninn',title+verdict+steps.map(s=>s.n+s.t).join('')),new Promise(r=>setTimeout(r,2500))])}catch{}
  const cols=2,cw=500,rh=640,rows=Math.ceil(steps.length/cols),c=document.createElement('canvas');c.width=1080;const g=c.getContext('2d');g.font='40px '+F;const V=wrap(g,verdict,960);c.height=190+rows*rh+V.length*56+90;
  g.fillStyle='#1f8a80';g.fillRect(0,0,c.width,c.height);g.textAlign='center';g.lineJoin='round';g.font='72px '+F;g.lineWidth=16;g.strokeStyle='#3a2036';g.strokeText(title,540,116,1000);g.fillStyle='#ffd24a';g.fillText(title,540,116,1000);
  for(let i=0;i<steps.length;i++){const s=steps[i],a=typeof s.art==='string'?await img(s.art):s.art,x=40+(i%cols)*cw+250,y=170+(i/cols|0)*rh+290;g.save();g.translate(x+(i===steps.length-1&&steps.length%2?250:0),y);g.rotate((i%2?1:-1)*.018);g.fillStyle='rgba(58,32,54,.3)';g.fillRect(-222,-262,460,570);g.fillStyle='#fffdf6';g.fillRect(-230,-275,460,570);g.drawImage(a,-212,-257,424,424);g.fillStyle=s.c||'#3a2036';g.beginPath();g.arc(-184,212,26,0,7);g.fill();g.fillStyle='#fff';g.font='28px '+F;g.fillText(s.n.slice(0,1),-184,222);g.fillStyle='#3a2036';g.textAlign='left';g.font='34px '+F;g.fillText((i+1)+'. '+s.n,-146,224,350);g.font='26px '+F;g.fillStyle='#7c5b70';g.fillText(s.t,-212,272,420);g.restore();g.textAlign='center'}
  g.fillStyle='#fff9ee';g.font='40px '+F;V.forEach((t,i)=>g.fillText(t,540,200+rows*rh+i*56));g.font='30px '+F;g.fillStyle='#bfe3dc';g.fillText('畫得很好，下次別畫了',540,c.height-34);return c}
