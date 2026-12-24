// 本地、可解釋的作品分析：把「客人的 3D 正面肖像」與「玩家的畫」都轉成線條與色塊特徵再比較
import {PERSONAS} from './data.js';
const N=128,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const mk=()=>{const c=document.createElement('canvas');c.width=c.height=N;return c};
function pixels(src){const c=mk(),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';
  // 逐步縮小避免細線消失
  let w=src.width,cur=src;while(w>N*2){w>>=1;const t=document.createElement('canvas');t.width=t.height=w;const q=t.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(cur,0,0,w,w);cur=t}g.drawImage(cur,0,0,N,N);return g.getImageData(0,0,N,N).data}
function edges(D,th){const E=new Uint8Array(N*N),L=new Float32Array(N*N*3);for(let i=0;i<N*N;i++){const a=D[i*4+3]/255;for(let k=0;k<3;k++)L[i*3+k]=D[i*4+k]*a+253*(1-a)}
  for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const i=y*N+x;let m=0;for(let k=0;k<3;k++){const gx=L[(i+1)*3+k]-L[(i-1)*3+k],gy=L[(i+N)*3+k]-L[(i-N)*3+k];m=Math.max(m,Math.hypot(gx,gy))}if(m>th)E[i]=1}return E}
function dist(E){const d=new Float32Array(N*N).fill(999);for(let i=0;i<N*N;i++)if(E[i])d[i]=0;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;if(x)d[i]=Math.min(d[i],d[i-1]+1);if(y){d[i]=Math.min(d[i],d[i-N]+1);if(x)d[i]=Math.min(d[i],d[i-N-1]+1.4);if(x<N-1)d[i]=Math.min(d[i],d[i-N+1]+1.4)}}
  for(let y=N-1;y>=0;y--)for(let x=N-1;x>=0;x--){const i=y*N+x;if(x<N-1)d[i]=Math.min(d[i],d[i+1]+1);if(y<N-1){d[i]=Math.min(d[i],d[i+N]+1);if(x<N-1)d[i]=Math.min(d[i],d[i+N+1]+1.4);if(x)d[i]=Math.min(d[i],d[i+N-1]+1.4)}}return d}
function bbox(E){const X=[],Y=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(E[y*N+x]){X.push(x);Y.push(y)}if(X.length<6)return null;X.sort((a,b)=>a-b);Y.sort((a,b)=>a-b);const q=(A,p)=>A[Math.floor(p*(A.length-1))];return{x0:q(X,.01),x1:q(X,.99),y0:q(Y,.01),y1:q(Y,.99),n:X.length}}
const rgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]};
const cd=(a,b)=>Math.hypot((a[0]-b[0])*.6,(a[1]-b[1]),(a[2]-b[2])*.5);

// ref: {canvas, map(x,y)->[0..1,0..1]}  look: 客人特徵  P: Painter
export function analyse(ref,look,art,meta){
  const RD=pixels(ref.canvas),AD=pixels(art),RE=edges(RD,46),AE=edges(AD,30),rb=bbox(RE),ab=bbox(AE);
  let ink=0,cover=0,pink=0,dark=0;const hue=new Set();for(let i=0;i<N*N;i++){const r=AD[i*4],g=AD[i*4+1],b=AD[i*4+2],mx=Math.max(r,g,b),mn=Math.min(r,g,b);if(AE[i])ink++;if(253-mn>14)cover++;if(r>215&&g>130&&g<222&&b>140&&r-g>25&&b>g-12)pink++;if(mx<90)dark++;if(mx-mn>45){let h=mx===r?(g-b)/(mx-mn):mx===g?2+(b-r)/(mx-mn):4+(r-g)/(mx-mn);hue.add(Math.floor(((h+6)%6)*2))}}
  const T=N*N,base={ink:ink/T,cover:cover/T,pink:pink/T,dark:dark/T,colors:meta.cols,strokes:meta.strokes};
  if(!ab||ink/T<.0035)return{...base,sim:0,beauty:0,comp:Math.round(ink/T*1500),creat:meta.strokes?6:0,soul:meta.strokes?30:12,sym:0,eyeL:false,eyeR:false,nose:false,mouth:false,hairRatio:0,refHair:1,eyeRatio:0,blush:false,skinOff:false,blank:ink/T<.0012};
  // 對齊：平移＋等比例縮放，挑最合的
  const RDt=dist(RE),refPts=[];for(let i=0;i<T;i++)if(RE[i])refPts.push(i);
  const rw=rb.x1-rb.x0,rh=rb.y1-rb.y0,aw=Math.max(6,ab.x1-ab.x0),ah=Math.max(6,ab.y1-ab.y0),rcx=(rb.x0+rb.x1)/2,rcy=(rb.y0+rb.y1)/2,acx=(ab.x0+ab.x1)/2,acy=(ab.y0+ab.y1)/2;
  let best=null;const step=Math.max(1,Math.floor(ink/900)),pts=[];{let k=0;for(let i=0;i<T;i++)if(AE[i]&&k++%step===0)pts.push([i%N,i/N|0])}
  const test=(s,ox,oy)=>{let P=0;const E=new Uint8Array(T);for(const[x,y]of pts){const X=Math.round((x-acx)*s+ox),Y=Math.round((y-acy)*s+oy);if(X>=0&&Y>=0&&X<N&&Y<N){P+=Math.exp(-((RDt[Y*N+X]/3.4)**2));E[Y*N+X]=1}}P/=pts.length;const D=dist(E);let R=0;for(let i=0;i<refPts.length;i+=3)R+=Math.exp(-((D[refPts[i]]/3.8)**2));R/=refPts.length/3;const v=Math.sqrt(P*R);if(!best||v>best.v)best={v,P,R,s,ox,oy}};
  // 只畫了一小塊時，照畫紙上的位置判讀，不強行放大成整張臉
  const tiny=Math.max(aw,ah)<N*.36,s0=Math.min(1.9,Math.max(.6,Math.sqrt((rw/aw)*(rh/ah))));
  if(tiny){const s=look.head.h*2/1.24/.55,[,hy]=ref.map(0,0);for(const k of[.9,1,1.1])test(s*k,N/2+(acx-N/2)*s*k,hy*N+(acy-.53*N)*s*k)}else for(const k of[.86,.95,1.04,1.14])for(const dy of[-6,0,6])test(s0*k,rcx,rcy+dy);
  if(!tiny){const b=best;for(const k of[.96,1,1.04])for(const dx of[-3,0,3])for(const dy of[-3,0,3])test(b.s*k,b.ox+dx,b.oy+dy)}
  // 扣掉「亂畫也會碰巧重疊」的機率
  const Dg=dist(AE),chance=(D,b,s)=>{let v=0,n=0;for(let y=b.y0;y<=b.y1;y+=2)for(let x=b.x0;x<=b.x1;x+=2){v+=Math.exp(-((D[y*N+x]/s)**2));n++}return v/n},cP=chance(RDt,rb,3.4),cR=chance(Dg,ab,2.6*best.s);
  const Pn=cl((best.P-cP)/(1-cP)),Rn=cl((best.R-cR)/(1-cR+.05)),vn=Math.sqrt(Pn*Rn),cS=chance(Dg,ab,2.6);
  // 特徵視窗：把參考座標轉回畫布
  const inv=(X,Y)=>[(X-best.ox)/best.s+acx,(Y-best.oy)/best.s+acy];
  const win=(hx,hy,rx,ry)=>{const[u,v]=ref.map(hx,hy),[u2]=ref.map(hx+rx,hy),[,v2]=ref.map(hx,hy+ry),a=(u2-u)*N,b=Math.abs(v2-v)*N;let ra=0,rr=0,n=0,x0=99,x1=-99,y0=99,y1=-99,ex=0;const cA=[0,0,0],cR=[0,0,0];
    for(let y=-b;y<=b;y++)for(let x=-a;x<=a;x++){if((x/a)**2+(y/b)**2>1)continue;const X=Math.round(u*N+x),Y=Math.round(v*N+y),[p,q]=inv(X,Y),i=Math.round(q)*N+Math.round(p);if(X<0||Y<0||X>=N||Y>=N)continue;n++;rr+=RE[Y*N+X];for(let k=0;k<3;k++)cR[k]+=RD[(Y*N+X)*4+k];if(p>=0&&q>=0&&p<N&&q<N){if(AE[i]){ra++;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}for(let k=0;k<3;k++)cA[k]+=AD[i*4+k]}else for(let k=0;k<3;k++)cA[k]+=253}
    return{a:ra/n,r:rr/n,w:Math.max(0,x1-x0)/(2*a),h:Math.max(0,y1-y0)/(2*b),cA:cA.map(v=>v/n),cR:cR.map(v=>v/n)}};
  const e=look.eye,m=look.mouth,er=.062*e.s,[EL,ER]=[1,.86,.72,1.14].map((k,i)=>{const A=win(-e.x*k,e.y,er*1.7,er*1.6),B=win(e.x*k,e.y,er*1.7,er*1.6);return[A,B,Math.min(A.a,B.a)*(i?.85:1)]}).sort((a,b)=>b[2]-a[2])[0],NO=win(0,look.nose.y,.045,.04),MO=win(0,m.y,Math.max(.05,m.w*.6),.045),CL=win(-e.x*1.05,-.125,.035,.03),CR=win(e.x*1.05,-.125,.035,.03),FH=win(0,.17,.06,.035);
  const clutter=(CL.a+CR.a+FH.a)/3,has=(w,t)=>w.a>t&&w.a>(CL.a+CR.a)/2;const eyeL=has(EL,.10),eyeR=has(ER,.10),nose=has(NO,.09),mouth=has(MO,.09);
  // 髮量：頭部上緣與兩側的墨色／色塊覆蓋
  const zone=(fn,D)=>{let s=0,n=0;for(let k=0;k<fn.length;k++){const[X,Y]=fn[k];n++;let p=X,q=Y;if(D===AD)[p,q]=inv(X,Y);p=Math.round(p);q=Math.round(q);if(p<0||q<0||p>=N||q>=N)continue;const i=(q*N+p)*4,c=[D[i],D[i+1],D[i+2]],a=D[i+3];const sd=cd(c,rgb(look.skin)),hd=cd(c,rgb(look.hairColor));if(a>128&&(D===RD?hd<sd:cd(c,[253,253,246])>22&&(hd<sd||sd>45)))s++}return s/n};
  const H=[];for(let a=-100;a<=100;a+=5)for(const r of[1.0,1.12,1.24]){const t=a*Math.PI/180,[u,v]=ref.map(Math.sin(t)*look.head.w*r,Math.cos(t)*look.head.h*r+(Math.abs(a)<40?-.02:0));H.push([u*N,v*N])}for(const s of[-1,1])for(let y=-.1;y>-.42;y-=.05)for(const r of[1.08,1.2]){const[u,v]=ref.map(s*look.head.w*r,y);H.push([u*N,v*N])}
  const refHair=zone(H,RD),artHair=zone(H,AD),hairRatio=(artHair+.06)/(refHair+.06);
  // 顏色：髮色與膚色
  const sk=win(0,-.135,.03,.018),paintedSkin=cd(sk.cA,[253,253,246])>22,skinOk=paintedSkin?cl(1-(cd(sk.cA,rgb(look.skin))-35)/110):.55;
  let hc=[0,0,0],hn=0;for(const[X,Y]of H){const[p,q]=inv(X,Y).map(Math.round);if(p<0||q<0||p>=N||q>=N)continue;const i=(q*N+p)*4,c=[AD[i],AD[i+1],AD[i+2]];if(cd(c,[253,253,246])>40){hn++;for(let k=0;k<3;k++)hc[k]+=c[k]}}
  const hairOk=refHair<.2?(artHair<.35?1:.2):hn>6?cl(1-(cd(hc.map(v=>v/hn),rgb(look.hairColor))-40)/130):.35;
  // 對稱
  let sy=0,sn=0;const D=dist(AE);for(const[x,y]of pts){const X=Math.round(2*acx-x);if(X>=0&&X<N){sy+=Math.exp(-((D[y*N+X]/2.6)**2));sn++}}const symRaw=sn?sy/sn:0,sym=cl(((symRaw-cS)/(1-cS)-.08)/.62);
  // 筆觸順暢度
  let jag=0,jn=0;for(const l of meta.log)if(l.p.length>4&&l.t!=='eraser'&&l.t!=='stamp')for(let i=2;i<l.p.length;i++){const a=l.p[i-2],b=l.p[i-1],c=l.p[i],d1=Math.atan2(b[1]-a[1],b[0]-a[0]),d2=Math.atan2(c[1]-b[1],c[0]-b[0]);let q=Math.abs(d1-d2);if(q>Math.PI)q=Math.PI*2-q;jag+=q;jn++}jag=jn?cl((jag/jn-.10)/.55):.1;
  const feats=[eyeL,eyeR,nose,mouth],fc=feats.filter(Boolean).length/4,shape=cl((vn-.06)/.42),dens=cl(1-(ink/refPts.length/(best.s**-2)-2.4)/2.5,.35,1);
  const eyeRatio=((EL.w*EL.h+ER.w*ER.h)/2)/.36*(eyeL||eyeR?1:0),es=meta.log.filter(l=>l.k==='eye').map(l=>l.s/135),bigEye=es.length&&(eyeL||eyeR)?Math.max(eyeRatio,Math.max(...es)):eyeRatio;
  const hairSim=cl(1-Math.abs(Math.log(hairRatio))/1.3);
  const mess=cl((clutter-.12)/.4);let sim=100*(.50*shape+.18*fc+.12*hairSim+.12*hairOk+.08*skinOk)*dens;if(fc<.5)sim*=.72;sim*=1-.45*mess;if(shape<.25)sim*=.55+1.8*shape;
  const comp=100*cl(.44*fc+.22*cl(artHair/Math.max(.25,refHair))+.16*cl(cover/T/.24)+.18*cl(best.R/.75))*(1-.35*mess);
  const clean=1-cl(clutter/.35),blush=[CL,CR].some(w=>w.cA[0]-w.cA[1]>42&&w.cA[0]>190);
  const beauty=100*cl((.30*sym+.20*(1-jag)+.18*cl(bigEye/1.15)+.14*clean+.08*(blush?1:.3)+.10*(paintedSkin?1:.45))*(.30+.70*comp/100)*(.45+.55*fc)*(1-.6*mess)*1.08);
  const creat=100*cl(.30*cl((meta.cols-1)/6)+.22*cl(hue.size/6)+.20*cl(cover/T/.75)+.14*cl(meta.tools/5)+.14*cl(1-shape));
  const odd=cl(Math.abs(Math.log(Math.max(.15,bigEye||.5)))/1.0);
  const soul=100*cl(.34*(1-shape)+.20*(1-sym)+.18*jag+.12*odd+.10*(1-fc)+.16*mess+.12*cl((hairRatio-1.3)/1.2)+.10*cl(ink/T/.2)+(fc>=.5&&shape<.45?.14:0));
  const r=v=>Math.round(cl(v,0,100));
  return{...base,sim:r(sim),beauty:r(beauty),comp:r(comp),creat:r(creat),soul:r(soul),sym,eyeL,eyeR,nose,mouth,hairRatio,refHair,eyeRatio:bigEye,blush,skinOff:paintedSkin&&skinOk<.25,blank:false,fit:{s:best.s,ox:best.ox,oy:best.oy,acx,acy},dbg:{vn,v:best.v,P:best.P,R:best.R,shape,jag,clutter,hairOk,skinOk,artHair}};
}

export function judge(a,persona,order,mode){
  const p=PERSONAS[persona],w=p.w;let s=p.base+w.sim*a.sim+w.beauty*a.beauty+w.comp*a.comp+w.creat*a.creat+w.soul*a.soul;
  if(p.dark)s+=a.dark>.06?22:a.pink>.03?-18:0;
  if(persona==='realist'&&a.sim<35)s-=12;
  if(persona==='narcissist'||persona==='beauty')s+=a.eyeRatio>1.2?8:0;
  if(persona==='troll')s=(a.sim+a.beauty+a.comp)/3>62?74+Math.random()*12:Math.min(38,s+18);
  const ok=order?!!order.test(a):null;if(order)s+=ok?14:-7;
  if(a.comp<30&&!['critic','influencer','gambler'].includes(persona))s-=16;
  if(a.blank)s=persona==='critic'?82:persona==='gambler'?50:persona==='influencer'?35:4;
  else s+=(Math.random()-.5)*6;
  const sat=Math.round(cl(s,1,100));
  let cat='ok';
  if(a.blank)cat='blank';else if(a.comp<36)cat='unfinished';
  else if(a.sim>=62)cat=sat<45?'tooReal':'similar';
  else if(a.beauty>=60&&a.sim<62)cat=sat>=50?'pretty':'unlike';
  else if(a.soul>=54)cat=sat>=55?'meme':'ugly';
  else if(a.sim<36)cat='unlike';
  else if(sat<32)cat='ugly';
  const stars=sat>=88?5:sat>=70?4:sat>=50?3:sat>=30?2:sat>=12?1:0;
  const basePay=Math.round(120*mode.pay*(mode.mul||1)),pay=Math.round(basePay*(sat<20?0:sat<40?.5:1)),tip=sat>=60?Math.round(basePay*p.tip*((sat-55)/45)*(mode.hurry?1.3:1)):0;
  return{sat,cat,stars,orderOk:ok,pay,tip,persona,harm:Math.round((100-sat)*9.99+(a.sim>70&&sat<40?a.sim*3:0))};
}

// 通用臨摹比對：非人類、傳話接龍、電腦猜題共用。ref 可為透明底或白底畫布
const cache=new WeakMap();
export function prep(cv){let r=cache.get(cv);if(!r){const D=pixels(cv),E=edges(D,34);r={D,E,b:bbox(E),d:dist(E)};cache.set(cv,r)}return r}
export function compare(refCv,artCv,fine=true){
  const R=prep(refCv),A=prep(artCv);let ink=0;for(let i=0;i<N*N;i++)ink+=A.E[i];ink/=N*N;if(!A.b||ink<.003||!R.b)return{sim:0,shape:0,ink,fit:null,tips:[]};
  const rb=R.b,ab=A.b,rw=Math.max(5,rb.x1-rb.x0),rh=Math.max(5,rb.y1-rb.y0),aw=Math.max(5,ab.x1-ab.x0),ah=Math.max(5,ab.y1-ab.y0),rcx=(rb.x0+rb.x1)/2,rcy=(rb.y0+rb.y1)/2,acx=(ab.x0+ab.x1)/2,acy=(ab.y0+ab.y1)/2,RP=[],AP=[];
  for(let i=0;i<N*N;i++){if(R.E[i])RP.push(i);if(A.E[i])AP.push(i)}const st=Math.max(1,AP.length/700|0),sr=Math.max(1,RP.length/500|0);let best=null;
  const test=(s,ox,oy)=>{let P=0,n=0;for(let k=0;k<AP.length;k+=st){const x=Math.round((AP[k]%N-acx)*s+ox),y=Math.round(((AP[k]/N|0)-acy)*s+oy);n++;if(x>=0&&y>=0&&x<N&&y<N)P+=Math.exp(-((R.d[y*N+x]/3.4)**2))}P/=n;let Q=0,m=0;for(let k=0;k<RP.length;k+=sr){const x=Math.round((RP[k]%N-ox)/s+acx),y=Math.round(((RP[k]/N|0)-oy)/s+acy);m++;if(x>=0&&y>=0&&x<N&&y<N)Q+=Math.exp(-((A.d[y*N+x]*s/3.6)**2))}Q/=m;const v=Math.sqrt(P*Q);if(!best||v>best.v)best={v,P,Q,s,ox,oy}};
  const s0=cl(Math.sqrt(rw/aw*rh/ah),.35,3.2);for(const k of fine?[.88,.96,1.04,1.13]:[.95,1.05])for(const dy of[-4,0,4])test(s0*k,rcx,rcy+dy);if(fine){const b=best;for(const k of[.97,1.03])for(const dx of[-3,0,3])for(const dy of[-2,2])test(b.s*k,b.ox+dx,b.oy+dy)}
  const ch=(D,b,s)=>{let v=0,n=0;for(let y=b.y0;y<=b.y1;y+=2)for(let x=b.x0;x<=b.x1;x+=2){v+=Math.exp(-((D[y*N+x]/s)**2));n++}return v/n},cP=ch(R.d,rb,3.4),cQ=ch(A.d,ab,3.6/best.s),vn=Math.sqrt(cl((best.P-cP)/(1-cP+.02))*cl((best.Q-cQ)/(1-cQ+.02)));
  // 顏色
  let cs=0,cn=0,pt=0;for(let y=4;y<N;y+=5)for(let x=4;x<N;x+=5){const i=(y*N+x)*4;if(R.D[i+3]<200)continue;const r=[R.D[i],R.D[i+1],R.D[i+2]];if(cd(r,[253,253,246])<26)continue;const p=Math.round((x-best.ox)/best.s+acx),q=Math.round((y-best.oy)/best.s+acy);cn++;if(p<0||q<0||p>=N||q>=N)continue;const j=(q*N+p)*4,a=[A.D[j],A.D[j+1],A.D[j+2]];if(cd(a,[253,253,246])>24){pt++;cs+=cl(1-(cd(a,r)-28)/120)}}
  const col=pt>cn*.12?cs/pt:null,shape=cl((vn-.06)/.60),asp=Math.log((aw/ah)/(rw/rh)),tips=[];
  if(Math.abs(asp)>.16)tips.push(asp>0?'整體畫得偏寬，先量一下寬高比例。':'整體畫得偏瘦，先量一下寬高比例。');
  const quad=[0,0,0,0],qn=[0,0,0,0];for(let k=0;k<RP.length;k+=2){const X=RP[k]%N,Y=RP[k]/N|0,x=Math.round((X-best.ox)/best.s+acx),y=Math.round((Y-best.oy)/best.s+acy),q=(Y>rcy?2:0)+(X>rcx?1:0);qn[q]++;if(x>=0&&y>=0&&x<N&&y<N&&A.d[y*N+x]*best.s<4.2)quad[q]++}const mi=[0,1,2,3].map(i=>quad[i]/Math.max(1,qn[i])),w=mi.indexOf(Math.min(...mi));if(mi[w]<.42)tips.push(['左上','右上','左下','右下'][w]+'的輪廓還沒畫到位。');if(best.P<.45&&ink>.03)tips.push('多餘的線有點多，試著一筆到位。');if(col!==null&&col<.35)tips.push('顏色跟實物差比較多。');
  return{sim:Math.round(100*cl(shape*(col===null?.92:.80)+(col===null?0:.20*col))),shape,vn,col,P:best.P,Q:best.Q,ink,asp,tips,fit:{s:best.s,ox:best.ox,oy:best.oy,acx,acy}}}
export function analyseThing(ref,art,meta){const c=compare(ref.canvas,art),A=prep(art);let cover=0;const hue=new Set();for(let i=0;i<N*N;i++){const r=A.D[i*4],g=A.D[i*4+1],b=A.D[i*4+2],mx=Math.max(r,g,b),mn=Math.min(r,g,b);if(253-mn>14)cover++;if(mx-mn>45)hue.add(Math.floor((((mx===r?(g-b)/(mx-mn):mx===g?2+(b-r)/(mx-mn):4+(r-g)/(mx-mn))+6)%6)*2))}cover/=N*N;const comp=Math.round(100*cl((c.Q||0)*1.15*.7+cl(cover/.3)*.3)),r=v=>Math.round(cl(v)*100);
  return{ink:c.ink,cover,pink:0,dark:0,colors:meta.cols,strokes:meta.strokes,sim:c.sim,comp,beauty:r(.7*c.shape+.3*cl(cover/.3)),creat:r(.4*cl(hue.size/5)+.3*cl(meta.cols/5)+.3*(1-c.shape)*cl(cover*4)),soul:r(.75*(1-c.shape)+.25*cl(c.ink/.15)),sym:.5,eyeL:true,eyeR:true,nose:true,mouth:true,hairRatio:1,refHair:.5,eyeRatio:1,blush:false,skinOff:false,blank:c.ink<.0012,fit:c.fit,tips:c.tips}}
export function judgeThing(a,mode){const s=Math.round(cl(a.sim*.82+a.comp*.22+(Math.random()-.5)*4,1,100)),cat=a.blank?'blank':a.sim>=55?'good':a.sim>=28?'mid':'bad',b=Math.round(120*mode.pay*(mode.mul||1));return{sat:a.blank?3:s,cat,stars:s>=80?5:s>=62?4:s>=44?3:s>=26?2:s>=12?1:0,orderOk:null,pay:Math.round(b*(s<20?0:s<40?.5:1)),tip:s>=55?Math.round(b*((s-45)/45)):0,persona:null,harm:Math.round((100-s)*6.6)}}
