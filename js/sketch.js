// 照片寫生：讀照片、取景裁切、明暗／色塊拆解、對照觀察。全程在裝置上處理，不上傳
const mk=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),lum=(r,g,b)=>.3*r+.59*g+.11*b;
// 重新畫進畫布：順便縮小，並去除檔案內的拍攝位置等資訊
export async function loadPhoto(file){
  const u=URL.createObjectURL(file);
  try{const im=await new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>j(new Error('open'));i.src=u});
    const k=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight));if(!im.naturalWidth)throw new Error('open');
    const c=mk(Math.max(1,Math.round(im.naturalWidth*k)),Math.max(1,Math.round(im.naturalHeight*k))),g=c.getContext('2d');g.imageSmoothingQuality='high';g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);return c}
  finally{URL.revokeObjectURL(u)}
}
// 取景框：拖曳移動、雙指或滑桿縮放、90 度旋轉
export function cropper(photo){
  const S=640,c=mk(S),g=c.getContext('2d');c.className='crop';c.setAttribute('aria-label','取景框，拖曳移動照片');let r=0,z=1,x=0,y=0;const P=new Map();let last=null;
  const dim=()=>r%2?[photo.height,photo.width]:[photo.width,photo.height],fit=()=>{const[w,h]=dim();return S/Math.min(w,h)*z};
  const paint=(G,n,grid)=>{const[w,h]=dim(),k=fit(),mx=Math.max(0,(w*k-S)/2),my=Math.max(0,(h*k-S)/2);x=cl(x,-mx,mx);y=cl(y,-my,my);G.save();G.scale(n/S,n/S);G.fillStyle='#fff';G.fillRect(0,0,S,S);G.translate(S/2+x,S/2+y);G.rotate(r*Math.PI/2);G.scale(k,k);G.imageSmoothingQuality='high';G.drawImage(photo,-photo.width/2,-photo.height/2);G.restore();if(grid)lines(G,n,.55)};
  const draw=()=>{paint(g,S,true);api.onzoom?.(z)},kx=()=>S/c.getBoundingClientRect().width;
  const info=()=>{const a=[...P.values()];return a.length>1?{x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2,d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)}:{x:a[0].x,y:a[0].y,d:0}};
  c.onpointerdown=e=>{e.preventDefault();try{c.setPointerCapture(e.pointerId)}catch{}P.set(e.pointerId,{x:e.clientX,y:e.clientY});last=info()};
  c.onpointermove=e=>{if(!P.has(e.pointerId))return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});const n=info(),q=kx();x+=(n.x-last.x)*q;y+=(n.y-last.y)*q;if(n.d&&last.d)api.zoom(z*n.d/last.d,true);last=n;draw()};
  c.onpointerup=c.onpointercancel=e=>{P.delete(e.pointerId);last=P.size?info():null};
  c.onwheel=e=>{e.preventDefault();api.zoom(z*Math.exp(-e.deltaY*.0015))};
  const api={node:c,zoom(v,quiet){v=cl(v,1,5);x*=v/z;y*=v/z;z=v;if(!quiet)draw()},turn(){r=(r+1)%4;[x,y]=[-y,x];draw()},get(n=800){const o=mk(n);paint(o.getContext('2d',{willReadFrequently:true}),n);return o}};draw();return api;
}
export function lines(g,n,a=.5){g.save();for(const[c,w]of[[`rgba(40,20,45,${a})`,n*.006],[`rgba(255,255,255,${Math.min(1,a+.3)})`,n*.0025]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(const k of[.25,.5,.75]){g.moveTo(k*n,0);g.lineTo(k*n,n);g.moveTo(0,k*n);g.lineTo(n,k*n)}g.stroke()}g.restore()}
// 原圖、黑白、色塊（把照片歸納成 7 個顏色，方便看大形）
export function views(cv){
  const n=cv.width,out=[cv];
  {const c=mk(n),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(cv,0,0);const d=g.getImageData(0,0,n,n),D=d.data;for(let i=0;i<D.length;i+=4)D[i]=D[i+1]=D[i+2]=lum(D[i],D[i+1],D[i+2]);g.putImageData(d,0,0);out.push(c)}
  {const m=72,a=mk(m),ag=a.getContext('2d',{willReadFrequently:true});let w=n,cur=cv;while(w>m*2){w>>=1;const t=mk(w);t.getContext('2d').drawImage(cur,0,0,w,w);cur=t}ag.imageSmoothingQuality='high';ag.drawImage(cur,0,0,m,m);const A=ag.getImageData(0,0,m,m).data,px=[];for(let i=0;i<A.length;i+=4)px.push([A[i],A[i+1],A[i+2]]);
    const by=px.slice().sort((p,q)=>lum(...p)-lum(...q));let K=Array.from({length:7},(_,i)=>by[Math.floor((i+.5)/7*by.length)].slice());const near=(r,g,b)=>{let j=0,bd=1e9;for(let k=0;k<K.length;k++){const p=K[k],d=(p[0]-r)**2*.8+(p[1]-g)**2*1.2+(p[2]-b)**2*.7;if(d<bd){bd=d;j=k}}return j};
    for(let t=0;t<9;t++){const s=K.map(()=>[0,0,0,0]);for(const p of px){const q=s[near(...p)];q[0]+=p[0];q[1]+=p[1];q[2]+=p[2];q[3]++}K=K.map((p,i)=>s[i][3]?s[i].slice(0,3).map(v=>v/s[i][3]):p)}
    const f=400,b=mk(f),bg=b.getContext('2d',{willReadFrequently:true});bg.imageSmoothingQuality='high';bg.drawImage(a,0,0,f,f);const d=bg.getImageData(0,0,f,f),D=d.data;for(let i=0;i<D.length;i+=4){const p=K[near(D[i],D[i+1],D[i+2])];D[i]=p[0];D[i+1]=p[1];D[i+2]=p[2]}bg.putImageData(d,0,0);const c=mk(n),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(b,0,0,n,n);out.push(c)}
  return out;
}
export const VIEW=['原圖','黑白','色塊'];
// 對照觀察：只講量得到的事（位置、大小、疏密、明暗），不打分數
const small=(cv,n)=>{let w=cv.width,cur=cv;while(w>n*2){w>>=1;const t=mk(w);t.getContext('2d').drawImage(cur,0,0,w,w);cur=t}const c=mk(n),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(cur,0,0,n,n);const D=g.getImageData(0,0,n,n).data,L=new Float32Array(n*n);for(let i=0;i<L.length;i++)L[i]=lum(D[i*4],D[i*4+1],D[i*4+2]);return L};
export function observe(photo,art){
  const n=96,P=small(photo,n),A=small(art,n),grad=L=>{const G=new Float32Array(n*n);for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){const i=y*n+x;G[i]=Math.hypot(L[i+1]-L[i-1],L[i+n]-L[i-n])}return G},gp=grad(P),ga=grad(A),th=Math.max(12,Float32Array.from(gp).sort()[Math.floor(n*n*.87)]);
  const stat=(G,t)=>{const c=new Array(9).fill(0);let m=0,sx=0,sy=0,xx=0;for(let y=0;y<n;y++)for(let x=0;x<n;x++){if(G[y*n+x]<=t)continue;m++;sx+=x;sy+=y;c[Math.min(2,y*3/n|0)*3+Math.min(2,x*3/n|0)]++}sx/=m||1;sy/=m||1;for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(G[y*n+x]>t)xx+=(x-sx)**2+(y-sy)**2;return{m,x:sx/n,y:sy/n,r:Math.sqrt(xx/(m||1))/n,c:c.map(v=>v/(m||1))}},p=stat(gp,th),a=stat(ga,14),tips=[],good=[];
  let tone=0;for(const v of A)if(v<238)tone++;tone/=n*n;const ink=a.m/(n*n);if(ink<.006)return{tips:['畫面還很空，先把最大的那個形狀放上去就好。'],good,ink,tone};
  const dx=a.x-p.x,dy=a.y-p.y,off=Math.hypot(dx,dy),size=a.r/(p.r||.3);
  if(off>.075)tips.push(`整體比照片${Math.abs(dx)>Math.abs(dy)?(dx>0?'偏右':'偏左'):(dy>0?'偏低':'偏高')}，下筆前先用格線找中心。`);else good.push('重心位置跟照片一致');
  if(size<.76)tips.push('整體畫得比照片小，四周可以再撐開一點。');else if(size>1.24)tips.push('線條散得比照片開，主體可以收攏一點。');else good.push('大小比例抓得準');
  const N=['左上','上方','右上','左側','中央','右側','左下','下方','右下'];let w=-1,wd=.05;for(let i=0;i<9;i++){const d=p.c[i]-a.c[i];if(p.c[i]>.09&&a.c[i]<p.c[i]*.45&&d>wd){wd=d;w=i}}if(w>=0)tips.push(`照片${N[w]}的細節很多，你的那一塊還很空。`);
  if(tone>.38){const m=12,q=n/m,B=L=>{const o=new Float32Array(m*m);for(let y=0;y<n;y++)for(let x=0;x<n;x++)o[(y/q|0)*m+(x/q|0)]+=L[y*n+x]/(q*q);return o},u=B(P),v=B(A),av=o=>o.reduce((s,k)=>s+k,0)/o.length,mu=av(u),mv=av(v);let uv=0,uu=0,vv=0;for(let i=0;i<u.length;i++){uv+=(u[i]-mu)*(v[i]-mv);uu+=(u[i]-mu)**2;vv+=(v[i]-mv)**2}const r=uv/Math.sqrt(uu*vv||1),pc=(L,k)=>Float32Array.from(L).sort()[Math.floor(k*(L.length-1))];
    if(r>.62)good.push('明暗分佈很接近');else if(r<.25)tips.push('明暗跟照片對不太起來，切到「黑白」找出最暗的地方。');if(pc(P,.95)-pc(P,.05)>120&&pc(A,.95)-pc(A,.05)<75)tips.push('最深的地方可以再深一點，畫面會更有份量。')}
  else if(!tips.length)tips.push('線條很穩。想再進一步，切到「色塊」把大面積先鋪上去。');
  return{tips,good,ink,tone,off,size};
}
