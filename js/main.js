import * as THREE from 'three';
import {World} from './world.js';
import {Character,randomLook} from './character.js';
import {Post} from './post.js';
import {THINGS,Thing} from './things.js';
import {TOPICS,topicArt,options,guess,BOTS,bots,redraw,WHO,DO,HOW,STEPS,listChains,addStep,pack} from './party.js';
import {loadPhoto,cropper,views,lines,observe,VIEW} from './sketch.js';
import {replay,Painter,STAMPS,CATS,BRUSHES,GUIDE} from './paint.js';
import {analyse,judge,analyseThing,judgeThing,compare} from './score.js';
import {PERSONAS,NAMES,ORDERS,WAIT,BANTER,REACT,NOTES,TITLES,LEVELS,MODES,PALETTE,LOOKS,PERKS,TWISTS,LIVE,BACK,rent} from './data.js';
import {drawEye,drawMouth,drawBrow} from './face.js';
import {makeCard,makeChain} from './card.js';
import * as store from './store.js';
import * as au from './audio.js';
import {RIM,lerp,clamp,pick,rnd,sstep,V} from './geo.js';
const $=i=>document.getElementById(i),body=document.body,S=au.S;
const el=(t,p={},...k)=>{const e=document.createElement(t);for(const[a,v]of Object.entries(p))a in e?e[a]=v:e.setAttribute(a,v);e.append(...k);return e};
const btn=(t,cls,f)=>el('button',{className:'btn '+(cls||''),textContent:t,onclick:()=>{S.click();f()}});
let save=store.load();const commit=()=>store.save(save);

// ---------- 渲染 ----------
const coarse=matchMedia('(pointer:coarse)').matches,low=coarse||navigator.hardwareConcurrency<=4;
let R;try{R=new THREE.WebGLRenderer({canvas:$('gl'),antialias:true,powerPreference:'high-performance'})}catch{$('load').textContent='這個瀏覽器無法啟動 WebGL，換一個瀏覽器試試看。';throw new Error('no webgl')}
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;let dpr=Math.min(devicePixelRatio||1,2);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,1,.1,90);let W=1,H=1;
const world=new World(scene,low);
const post=new Post(R);post.on=save.dof!==false;
const painter=new Painter($('paper'),$('wrap'),$('loupe'));

let state='load',mode=null,day=null,cur=null,guest=null,paused=false,clock=0,waits=[],token=0;
const setState=s=>{state=s;body.dataset.state=s};
const wait=s=>{const t=token;return new Promise((r,j)=>waits.push({at:clock+s,r,j,t}))};
const cancel=()=>{token++;const w=waits;waits=[];w.forEach(x=>x.j('cancel'))};
const run=f=>f().catch(e=>{if(e!=='cancel')console.error(e)});

// ---------- 攝影機：把焦點框對進畫面指定區域 ----------
const SHOTS={title:{p:[1.05,1.5,4.1],a:[.05,1.18,0],h:1.75,w:2.0},titleL:{p:[1.9,1.55,3.9],a:[0,1.2,0],h:2.5,w:2.2},intro:{p:[.22,1.42,3.1],a:[0,1.22,0],h:1.75,w:1.35},draw:{p:[0,1.42,2.5],a:[0,1.35,0],h:1.2,w:1.12},drawP:{p:[0,1.36,2.7],a:[0,1.16,0],h:1.44,w:1.0},thing:{p:[.18,1.12,2.7],a:[0,.80,0],h:1.25,w:1.0},thingDraw:{p:[0,1.02,2.4],a:[0,.80,0],h:.82,w:.86},thingShow:{p:[.1,.95,2.7],a:[0,.60,.1],h:1.34,w:1.0},reveal:{p:[0,1.34,2.7],a:[0,1.16,.1],h:1.55,w:1.15},result:{p:[-.12,1.36,2.7],a:[0,1.20,.1],h:1.36,w:1.2}};
const C={p:V(1.4,1.6,4),a:V(0,1.2,0),fov:40,ox:0,oy:0};let shot='title',shake=0;
function rect(){const b=$('stage').getBoundingClientRect(),L=W>H;let r={x:0,y:0,w:W,h:H};if(body.dataset.state==='party')r={x:0,y:0,w:W,h:H*.42};else if(state==='draw'||state==='result'){r={x:b.left,y:b.top,w:b.width,h:b.height};if(!L){r.y+=12;r.h-=12}}else if(state==='title'||state==='load'){const t=document.querySelector('h1').getBoundingClientRect().bottom,m=$('menu').hidden?H*.55:$('menu').getBoundingClientRect().top;r=L?H<560?{x:0,y:H*.36,w:W*.47,h:H*.64}:{x:W*.46,y:0,w:W*.52,h:H}:{x:0,y:t,w:W,h:Math.max(90,m-t+30)}}else if(!L)r={x:0,y:50,w:W,h:H-190};return r}
function camera(dt){
  const L=W>H;let s=SHOTS[shot==='title'&&L?'titleL':shot==='draw'&&!L?'drawP':shot];if(shot==='draw'&&guest&&['afro','bun','pomp','spiky','pony'].includes(guest.look.hair))s={...s,a:[0,s.a[1]+.08,0],h:s.h+.16};if(shot==='thingDraw'&&guest?.def){const d=guest.def;s={p:[0,.53+d.c+.16,2.4],a:[0,.53+d.c,0],h:d.ext*(L?1.12:1.16),w:d.ext*1.0}}if(state==='draw'&&body.classList.contains('peek'))s=cur.thing||cur.host?SHOTS.thing:SHOTS.intro;const k=dt>=9?1:1-Math.exp(-dt*3.4),r=rect(),t=clock;
  C.p.lerp(V(...s.p),k);C.a.lerp(V(...s.a),k);const d=V(...s.p).distanceTo(V(...s.a)),ext=Math.max(s.h,s.w*r.h/r.w);
  const fov=clamp(2*Math.atan(ext/2/d*H/r.h)*180/Math.PI,8,95);C.fov+=(fov-C.fov)*k;C.ox+=((W/2-(r.x+r.w/2))-C.ox)*k;C.oy+=((H/2-(r.y+r.h/2))-C.oy)*k;
  cam.position.copy(C.p);const br=shot==='title'?1:.35;cam.position.x+=Math.sin(t*.35)*.10*br;cam.position.y+=Math.sin(t*.5)*.02*br;if(shake>0){shake-=dt;cam.position.x+=Math.sin(t*70)*.02*shake;cam.position.y+=Math.cos(t*83)*.02*shake}cam.lookAt(C.a);
  cam.fov=C.fov;cam.aspect=W/H;cam.setViewOffset(W,H,C.ox,C.oy,W,H);cam.updateProjectionMatrix();
}
function resize(){W=innerWidth;H=innerHeight;R.setPixelRatio(dpr);R.setSize(W,H,false);post.size(R.domElement.width,R.domElement.height);if(upright.matches)$('easel').append($('colors'));else $('tools').insertBefore($('colors'),$('opts'));camera(9)}
// 手機轉向時，瀏覽器回報的尺寸會慢半拍；多校正幾次，並收掉只有直式才看得到出口的狀態
const upright=matchMedia('(orientation:portrait)');let fixT=[];
const settle=()=>{resize();fixT.forEach(clearTimeout);fixT=[120,400,900].map(t=>setTimeout(()=>{if(innerWidth!==W||innerHeight!==H||upright.matches!==!!$('easel').querySelector('#colors'))resize();if(scrollX||scrollY)scrollTo(0,0)},t))};
addEventListener('resize',settle);addEventListener('orientationchange',settle);window.visualViewport?.addEventListener('resize',settle);
(f=>upright.addEventListener?upright.addEventListener('change',f):upright.addListener(f))(()=>{body.classList.remove('peek');$('pop').hidden=true;if(!painter.cur)painter.resetView();settle()});
document.addEventListener('gesturestart',e=>e.preventDefault());

// ---------- 肖像拍攝（同時是評分的參考圖） ----------
const LUT=new Uint8ClampedArray(256);for(let i=0;i<256;i++){const v=i/255;LUT[i]=255*(v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055)}
function snapshot(headOnly,size=480){
  const c=guest,TH=c.thing?c.def:null,ext=TH?TH.ext*(headOnly?1:1.12):headOnly?1.24:1.42,hp=new THREE.Vector3(),keep=[c.head.rotation.clone(),c.expr,{...c.st}];
  c.head.rotation.set(0,0,0);c.st={gx:0,gy:0};c.expr='neutral';c.refresh();c.root.updateMatrixWorld(true);c.head.getWorldPosition(hp);const cy=TH?0:headOnly?.10:-.06;if(TH)hp.set(0,.53+TH.c,0);
  const oc=new THREE.OrthographicCamera(-ext/2,ext/2,ext/2,-ext/2,.1,10);oc.position.set(hp.x,hp.y+cy,hp.z+4);oc.layers.set(1);
  c.root.traverse(o=>o.layers.enable(1));world.sun.layers.enable(1);world.hemi.layers.enable(1);
  const hid=[];if(headOnly&&!TH)for(const o of[c.torso,...c.arms.flatMap(a=>[a.up,a.lo,a.hand])]){o.visible=false;hid.push(o)}
  const li=[world.sun.intensity,world.sun.color.clone(),world.hemi.intensity,world.hemi.color.clone(),world.hemi.groundColor.clone(),scene.fog];
  const pt=world.pt.map(l=>l.intensity),ri=RIM.i.value;world.pt.forEach(l=>{l.layers.enable(1);l.intensity=0});RIM.i.value=0;
  world.sun.intensity=headOnly?.9:2;world.sun.color.set('#fff6e8');world.hemi.intensity=headOnly?2.5:2;world.hemi.color.set('#fff');world.hemi.groundColor.set(headOnly?'#fff':'#d8b8c0');scene.fog=null;
  const rt=new THREE.WebGLRenderTarget(size,size,{samples:4}),au0=R.shadowMap.autoUpdate,ca=R.getClearAlpha(),cc=R.getClearColor(new THREE.Color());R.shadowMap.autoUpdate=false;const rs=c.root;const rcv=[];c.root.traverse(o=>{if(o.receiveShadow){rcv.push(o);o.receiveShadow=false}});
  R.setRenderTarget(rt);R.setClearColor(0,0);R.clear();R.render(scene,oc);const px=new Uint8Array(size*size*4);R.readRenderTargetPixels(rt,0,0,size,size,px);R.setRenderTarget(null);R.setClearColor(cc,ca);R.shadowMap.autoUpdate=au0;rt.dispose();rcv.forEach(o=>o.receiveShadow=true);
  [world.sun.intensity,,world.hemi.intensity]=li;world.sun.color.copy(li[1]);world.hemi.color.copy(li[3]);world.hemi.groundColor.copy(li[4]);scene.fog=li[5];world.pt.forEach((l,i)=>l.intensity=pt[i]);RIM.i.value=ri;hid.forEach(o=>o.visible=true);
  c.head.rotation.copy(keep[0]);c.expr=keep[1];c.st=keep[2];c.refresh();
  const cv=document.createElement('canvas');cv.width=cv.height=size;const g=cv.getContext('2d'),im=g.createImageData(size,size);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){const a=((size-1-y)*size+x)*4,b=(y*size+x)*4;for(let k=0;k<3;k++)im.data[b+k]=LUT[px[a+k]];im.data[b+3]=px[a+3]}g.putImageData(im,0,0);
  return{canvas:cv,map:(x,y)=>[.5+x/ext,.5-(y-cy)/ext]};
}

// ---------- 對話 ----------
let bubT=0;
function say(text,sec=3,expr,pic){const b=$('bubble');b.textContent=text;if(pic)b.prepend(el('img',{src:pic,alt:'上次畫的'}));b.classList.remove('on');void b.offsetWidth;b.classList.add('on');bubT=clock+sec;
  if(guest){if(expr)guest.expr=expr;guest.setExpr(guest.expr,Math.min(sec*.7,text.length*.075));const p=guest.pitch;for(let i=0;i<Math.min(16,text.length);i++)setTimeout(()=>state!=='title'&&!paused&&S.voice(p,text.charCodeAt(i)),i*68)}}
const quiet=()=>{$('bubble').classList.remove('on');bubT=0};
let toastT;const toast=t=>{const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),2600)};
const bag={};function deal(key,arr){if(!bag[key]?.length)bag[key]=arr.slice().sort(()=>Math.random()-.5);return bag[key].pop()}
function hud(){const sh=mode?.key==='shop';$('coins').textContent=sh?`${day.earn}/${day.target}`:save.coins;$('queue').textContent=day&&mode.n>1?`第 ${Math.min(mode.n,day.i+1)} / ${mode.n} 位`:mode?.name||'';$('hearts').replaceChildren(...(sh?Array.from({length:has('candy')?4:3},(_,i)=>el('i',{className:i<day.hearts?'':'x'})):[]))}

// ---------- 一天的流程 ----------
const has=k=>mode?.key==='shop'&&!!save.run?.perks.includes(k);
const tween=async(sec,f)=>{const c=clock;for(;;){await wait(.001);const t=clamp((clock-c)/sec);f(t);if(t>=1)return}};
const kind=k=>{body.dataset.kind=k||''};
function tidy(){world.paper.visible=false;world.news.visible=false;world.half.forEach(h=>h.visible=false);paperMode='';$('dark').hidden=true;$('catwalk').hidden=true;$('desk').classList.remove('peek');body.classList.remove('peek','mono')}
let paperMode='';
function begin(key,opt={}){
  au.init();S.title();cancel();tidy();mode={...MODES[key],key,...opt,opt};day={i:-1,earn:0,works:[],used:[],prev:[],hearts:3,streak:0,duck:false,no:0};
  if(key==='shop'){save.run??={day:1,perks:[]};day.no=save.run.day;day.target=rent(day.no);day.duck=has('duck');if(has('candy'))day.hearts++;commit();toast(`第 ${day.no} 天，今天要付攤位費 ${day.target} 元`)}
  if(guest){guest.dispose();guest=null}world.setTime(key==='shop'?.15:key==='soul'?1.9:key==='quick'?1:.6);next()}
function next(){day.i++;if(day.i>=mode.n||day.hearts<=0)return dayEnd();run(serve)}
function leave(){if(!guest)return;const g=guest;leaving.push({g,t:0,mad:cur?.res?.sat<35});guest=null}
const plaster=()=>{const L=structuredClone(LOOKS.find(l=>l.id===pick(['longhair','muscle','bowl','uncle'])));Object.assign(L,{skin:'#ece8df',hairC:['#d9d4ca'],hairColor:'#d9d4ca',browC:'#b5aea2',cloth:['#e4dfd5','#d2ccc0'],pants:'#dcd6ca',acc:[],plaster:1});L.eye.c='#c9c3b8';delete L.eye.shadow;if(L.mouth.lips)L.mouth.lips='#d3c6bb';return L};
async function serve(){
  cancel();quiet();tidy();$('intro').classList.remove('on');leave();
  let time=mode.time,mul=1,tag='',hurry=false,thing=null,back=null,L=null,persona=null,name;const shop=mode.key==='shop';
  if(mode.subject&&mode.subject!=='human'){if(mode.subject==='statue')L=plaster(),persona='statue',name='石膏像',time=100;else thing=THINGS.find(t=>t.id===mode.subject)}
  else if((mode.key==='quick'||mode.key==='soul')&&day.i<2)thing=THINGS[(day.i?2:0)+(Math.random()*(day.i?3:2)|0)];
  else if(shop&&(day.no>1||day.i>1)&&Math.random()<.13)thing=pick(THINGS);
  else if(shop&&save.folk.length&&(day.i>0||day.no>1)&&Math.random()<.34){back=pick(save.folk.filter(f=>!day.used.includes(f.name)));if(back){L=structuredClone(back.L);persona=back.persona;name=back.name}}
  if(!thing&&!L){L=randomLook(day.used.slice(-10));persona=pick(Object.keys(PERSONAS).filter(k=>!PERSONAS[k].hidden&&!(shop&&day.no<2&&k==='troll')&&!day.prev.slice(-4).includes(k)))}
  if(L){day.used.push(L.id);day.prev.push(persona)}
  if(shop){const r=Math.random();if(!thing&&PERSONAS[persona].hurry&&r<.5||r<.15){time=35;mul=1.5;hurry=true;tag='趕時間'}else if(day.i>=2&&r>.87){time=100;mul=2.5;tag='VIP'}if(back)mul*=1.3,tag='回頭客';if(has('sand'))time+=10}
  if(thing){if(mode.key==='practice')time=thing.time;name=thing.name}else name??=pick(NAMES.filter(n=>!day.works.some(w=>w.name===n)&&!save.folk.some(f=>f.name===n)));
  day.used.push(name);if(save.mode!=='pro'&&shop)time+=10;
  const order=!thing&&(shop||mode.key==='quick')&&Math.random()<.62?pick(okOrders(L,time)):null;
  cur={L,persona,order,time,mul,hurry,tag,name,thing,back};pickTwist();
  kind(thing?'thing':'');guest=thing?new Thing(thing):new Character(L);if(!thing)guest.pitch=rnd(.75,1.7);if(L?.plaster)guest.mats[0].userData.grey.value=.25;scene.add(guest.root);setState('intro');shot=thing?'thing':'intro';hud();$('cname').textContent=name;$('corder').textContent=tag;if(shop)world.setTime(.15+day.i*.42);
  if(thing){guest.hop=1.6;await tween(.42,t=>{guest.hop=1.6*(1-t*t)});guest.sq=1;S.stamp();await wait(.45)}
  else if(L.plaster){guest.sit=1;guest.update(0,true);S.stamp();await wait(.5)}
  else{const R=guest.root;R.rotation.y=Math.PI/2;guest.walk=1;await tween(.85,t=>{R.position.set(lerp(-2.6,0,t),0,.15)});S.pop();await tween(.38,t=>{guest.walk=0;R.rotation.y=lerp(Math.PI/2,0,sstep(0,.6,t));guest.sit=sstep(.2,1,t);R.position.y=Math.sin(t*Math.PI)*.12});R.position.set(0,0,0)}
  $('starts').textContent=time?`限時 ${time} 秒`:'不限時間';$('intro').classList.add('on');
  const see=has('eye')||back;if(see&&persona)$('corder').textContent=(tag?tag+'｜':'')+PERSONAS[persona].name;
  if(thing){say(pick(thing.ask),60);return}
  if(back){const m=back.sat<40?'mad':back.sat<65?'ok':'good';say(pick(BACK[m]),4,m==='mad'?'angry':m==='ok'?'doubt':'happy',back.art)}else say(pick(PERSONAS[persona].ask),4,'neutral');
  await wait(back?3.2:2.2);if(order){say(order.text,60,'proud');$('corder').textContent='委託：'+order.hint}else say(mode.key==='free'?'慢慢來，我今天沒事。':mode.key==='practice'?(L.plaster?'……':'聽說我是來給你練習的？'):'那就麻煩老師了。',60)
}
const okOrders=(L,t)=>ORDERS.filter(o=>!(o.id==='hair'&&['long','afro','twin'].includes(L.hair))&&!(t<=35&&['full','color'].includes(o.id)));
const leaving=[];
$('start').onclick=()=>{if(state!=='intro'||!guest)return;S.bell();run(draw)};
async function draw(){
  cancel();const g=guest;g.walk=0;g.sit=1;g.root.position.set(0,0,0);g.root.rotation.y=0;g.pose='rest';g.expr='neutral';g.hop=0;g.update(0,true);
  cur.ref=snapshot(true,320);cur.portrait=snapshot(false,480).canvas;$('corder').textContent=cur.order?'委託：'+cur.order.hint:cur.thing?'':cur.tag;
  desk(cur.thing?'thingDraw':'draw');if(cur.thing&&mode.key==='practice')toast(cur.thing.tip);else if(!save.seen){save.seen=true;commit();toast('看著客人畫，時間到就強制交稿！')}
}
// 共用的作畫開場；傳話接龍與抽題也走這裡
function desk(sh){quiet();setState('draw');shot=sh;painter.gridOn=body.dataset.kind==='photo'?photo.grid:undefined;painter.reset();painter.guideKind=sh==='draw'?'face':'grid';if(['fill','eraser','stamp'].includes(painter.tool))painter.tool='pen';if(painter.col!=='#2b2230')setCol('#2b2230');painter.enabled=true;painter.resetView();Object.assign(cur,{left:cur.time,el:0,said:{},timeup:false,lastSay:0,lastLook:0,sure:0,live:{},prevSat:null});$('clock').classList.remove('warn');syncTools();lastSec=null;$('sec').textContent=mmss(cur.time)||'∞';tickClock(0)}
let lastSec=null,lookT=0;const mmss=s=>s>=100?`${s/60|0}:${String(s%60).padStart(2,'0')}`:s;
function tickClock(dt){
  cur.el+=dt;const gone=cur.el,mute=cur.thing||cur.host||cur.L?.plaster;twist();
  if(cur.time){cur.left=Math.max(0,cur.time-gone);const s=Math.ceil(cur.left);$('clock').style.setProperty('--p',cur.left/cur.time);
    if(s!==lastSec){lastSec=s;$('sec').textContent=mmss(s);if(s<=10&&s>0){S.tick(s<=5);$('clock').classList.add('warn')}
      if(!mute)for(const k of[45,30,15,5])if(s===k&&cur.time>k+4&&!cur.said[k]){cur.said[k]=1;const read=guest.pose==='read';if(!read)guest.pose=k===5?'shock':k===15?'rest':'chin';if(k===5||!cur.lastSay||gone-cur.lastSay>5){cur.lastSay=gone;say(deal('w'+k,WAIT[k]),k===5?2.5:3,read?null:{45:'doubt',30:'bored',15:'awkward',5:'shock'}[k])}if(k===45)peek=1.8}
      if(s<=5&&!mute)guest.expr='shock'}
    if(cur.left<=0){cur.timeup=true;S.timeup();submit();return}}
  if(!mute&&gone-cur.lastSay>11&&(!cur.time||cur.left>17)){cur.lastSay=gone;if(!painter.strokes&&gone>9)say(deal('dw',BANTER.dawdle),3,'doubt');else if(guest.pose!=='read'){guest.pose=pick(['rest','peace','think','cross']);if(!cur.time)say(deal('w60',WAIT[60]),3)}}
}
// 客人真的在看你畫：停筆時分析目前畫面，依性格變臉或開口
function liveLook(){
  if(state!=='draw'||paused||!cur.ref||cur.thing||cur.host||cur.L?.plaster||painter.cur||painter.strokes<3||cur.el-cur.lastLook<4||guest.pose==='read'||cur.time&&cur.left<7)return;cur.lastLook=cur.el;
  const a=analyse(cur.ref,cur.L,painter.export(),{strokes:painter.strokes,cols:painter.cols.size,tools:painter.used.size,log:painter.log}),h=cur.persona==='troll'?20:judge(a,cur.persona,null,{pay:1}).sat,p=cur.prevSat;cur.prevSat=h;
  const n=LIVE.find(l=>!cur.live[l.id]&&l.t(a));if(n&&cur.el-cur.lastSay>4){cur.live[n.id]=1;cur.lastSay=cur.el;peek=1.4;guest.pose=n.e==='shock'?'shock':n.e==='love'||n.e==='happy'?'cheer':'chin';say(pick(n.s),3,n.e);moodT=clock+3}
  else if(p!==null&&Math.abs(h-p)>7){peek=1;guest.expr=h>p?(h>55?'happy':'proud'):h<30?'sad':'awkward';guest.pose=h>p?'peace':'chin';moodT=clock+2.4}}
let moodT=0,peek=0;
painter.onundo=()=>{if(state==='draw'&&cur&&!cur.host&&!cur.thing&&painter.undos%4===3&&cur.el-cur.lastSay>5){cur.lastSay=cur.el;say(deal('un',BANTER.undo),3,'doubt')}};
painter.onstroke=v=>au.scratch(v,painter.tool);painter.onfill=()=>S.fill();

// ---------- 突發狀況 ----------
function pickTwist(){cur.tw=null;const k=mode.key;if(k==='practice'||k==='free'||k==='soul'||cur.time<28)return;if(k==='shop'&&day.no<=1&&day.i<1)return;if(Math.random()>(k==='quick'?.45:.72))return;
  let a=Object.keys(TWISTS);if(cur.thing)a=a.filter(x=>!['news','change'].includes(x));if(!cur.order)a=a.filter(x=>x!=='change');if(has('fish'))a=a.filter(x=>x!=='cat');if(has('clip'))a=a.filter(x=>x!=='wind');a=a.filter(x=>x!==day.lastTw);cur.tw=pick(a);day.lastTw=cur.tw;cur.twAt=cur.time*rnd(.26,.44)}
function twist(){
  if(!cur.tw||cur.twDone)return;const T=TWISTS[cur.tw],e=cur.el-cur.twAt;if(e<0)return;const k=cur.tw;
  if(!cur.twOn){cur.twOn=1;toast(T.n+'！'+T.d);S.whoosh();
    if(k==='cat'){S.meow();const y=rnd(.25,.7);cur.cat={x:-.12,y,n:0,flee:0,d:rnd(-.12,.12)};$('catwalk').hidden=false;painter.snap([painter.line])}
    if(k==='dark'){cur.wt=world.time;world.setTime(1.99);$('dark').hidden=false;$('dark').style.setProperty('--r',has('lamp')?'34%':'17%')}
    if(k==='news'){guest.pose='read';world.news.visible=true;quiet();say('我看個報紙，您忙。',2.6)}
    if(k==='mono'){body.classList.add('mono');cur.col0=painter.col;setCol(pick(PALETTE.filter(c=>!['#ffffff','#ffe0cc'].includes(c))))}
    if(k==='change'){cur.order=pick(okOrders(cur.L,cur.time).filter(o=>o.id!==cur.order.id&&o.id!=='fast'));cur.mul*=1.2;$('corder').textContent='委託：'+cur.order.hint;cur.lastSay=cur.el;say('等等，我改變主意了。'+cur.order.text,4,'proud')}}
  if(k==='cat'){const c=cur.cat,el=$('catwalk');c.x+=(c.flee?.9:.30)*lastDt;if(!c.flee&&c.x>c.n*.085+.02&&c.x<.98){const s=c.n%2?1:-1;paw((c.x)*1000,(c.y+c.d*c.x+s*.028)*1000,c.d);c.n++;S.pat()}el.style.left=c.x*100+'%';el.style.top=(c.y+c.d*c.x)*100+'%';el.style.transform=`translate(-50%,-50%) rotate(${90+c.d*50+Math.sin(cur.el*11)*5}deg)`;if(c.x>1.15)endTwist()}
  if(k==='wind'&&!painter.pz){painter.vt.r=Math.sin(cur.el*1.9)*.13;painter.vt.x=Math.sin(cur.el*2.7)*10;painter.vt.y=Math.cos(cur.el*2.2)*6;painter.vt.s=1.02;painter.applyView();$('unzoom').hidden=true}
  if(e>T.s)endTwist()}
function endTwist(){if(!cur?.twOn||cur.twDone)return;cur.twDone=1;const k=cur.tw;if(k==='cat'){$('catwalk').hidden=true;if(cur.cat.n){painter.strokes++;painter.log.push({t:'eraser',c:'#000000',s:0,p:[]});painter.onchange()}}if(k==='dark'){$('dark').hidden=true;world.setTime(cur.wt)}if(k==='wind')painter.resetView();if(k==='mono'){body.classList.remove('mono');setCol(cur.col0)}if(k==='news'){world.news.visible=false;if(guest?.pose==='read')guest.pose='rest'}}
function paw(x,y,r){const g=painter.line.getContext('2d');g.save();g.translate(x,y);g.rotate(Math.PI/2+r);g.fillStyle='rgba(74,42,52,.82)';g.beginPath();g.ellipse(0,8,21,17,0,0,7);g.fill();for(const[a,b]of[[-23,-11],[-9,-23],[9,-23],[23,-11]]){g.beginPath();g.ellipse(a,b,7.5,10,a*.02,0,7);g.fill()}g.restore();painter.dirty=1}
$('catwalk').addEventListener('pointerdown',e=>{e.stopPropagation();if(cur?.cat&&!cur.cat.flee){cur.cat.flee=1;S.meow()}});
{const g=$('catwalk').getContext('2d');g.translate(110,120);g.lineWidth=5;g.strokeStyle='#3a2036';const E=(x,y,a,b,r,c)=>{g.beginPath();g.ellipse(x,y,a,b,r||0,0,7);g.fillStyle=c||'#f0a552';g.fill();g.stroke()};g.lineCap='round';g.lineWidth=15;g.strokeStyle='#3a2036';g.beginPath();g.moveTo(0,60);g.quadraticCurveTo(44,86,14,112);g.stroke();g.lineWidth=8;g.strokeStyle='#f0a552';g.stroke();g.lineWidth=5;g.strokeStyle='#3a2036';for(const[x,y]of[[-30,-34],[30,-14],[-30,40],[30,56]])E(x,y,11,16);E(0,14,34,58);g.fillStyle='#c4662e';for(let i=0;i<4;i++){g.beginPath();g.ellipse(0,-14+i*20,24-i*2,4,0,0,7);g.fill()}for(const s of[-1,1]){g.beginPath();g.moveTo(s*32,-62);g.lineTo(s*34,-98);g.lineTo(s*8,-84);g.closePath();g.fillStyle='#f0a552';g.fill();g.stroke()}E(0,-60,36,31);g.beginPath();g.ellipse(0,-88,5,4,0,0,7);g.fillStyle='#e8606c';g.fill();g.fillStyle='#c4662e';for(const x of[-10,0,10]){g.beginPath();g.ellipse(x,-52,2.6,9,0,0,7);g.fill()}}
$('wrap').addEventListener('pointermove',e=>{if($('dark').hidden)return;const b=$('wrap').getBoundingClientRect();$('dark').style.setProperty('--x',(e.clientX-b.left)+'px');$('dark').style.setProperty('--y',(e.clientY-b.top)+'px')},true);

$('submit').onclick=()=>{if(state!=='draw')return;if(!painter.strokes&&!cur.sure){cur.sure=1;toast('紙還是白的。真的要交？再按一次就交。');return}submit()};
function submit(){
  if(state!=='draw')return;if(painter.cur)painter.finish();endTwist();body.classList.remove('peek');painter.enabled=false;painter.ptr.clear();painter.hideLoupe();$('pop').hidden=true;cur.art=painter.export();cur.log=structuredClone(painter.log);
  if(cur.done){const f=cur.done;cur.done=null;f();return}
  world.setArt(cur.art);const meta={strokes:painter.strokes,cols:painter.cols.size,tools:painter.used.size,log:painter.log},base={timeup:cur.timeup,secLeft:cur.time?cur.left:null,secs:Math.max(1,Math.round(cur.el))};
  const combo=1+Math.min(5,day.streak)*.12,pm={pay:mode.pay,mul:cur.mul*combo,hurry:cur.hurry};
  if(cur.thing){const a=analyseThing(cur.ref,cur.art,meta);cur.res={...a,...judgeThing(a,pm),...base}}
  else{const a=analyse(cur.ref,cur.L,cur.art,meta);a.timeLeft=cur.time?cur.left/cur.time:0;const j=judge(a,cur.persona,cur.order,pm);
    if(a.blank&&cur.persona==='critic'){if(save.blankTrick){j.sat=6;j.stars=0;j.pay=j.tip=0;j.harm=939;cur.trick=1}save.blankTrick=1}
    if(has('frame')&&!a.blank){j.sat=Math.min(100,j.sat+6)}if(has('luck'))j.tip=Math.round(j.tip*1.3);cur.res={...a,...j,...base,feud:!!(cur.back&&cur.back.sat<35&&j.sat>=60)};if(cur.res.feud)cur.res.tip+=80}
  cur.res.combo=combo;run(cur.thing?revealThing:reveal)}

// ---------- 交稿：接畫、沉默、抬頭、演出 ----------
async function hand(){const p=world.paper,g=guest,from=V(.2,.75,2.0),to=V(0,.98,.36);p.visible=true;paperMode='';g.pose='hold';await tween(.5,t=>{const e=sstep(0,1,t);p.position.lerpVectors(from,to,e);p.position.y+=Math.sin(e*Math.PI)*.12;p.rotation.set(lerp(-.3,.62,e),Math.PI*e,lerp(.4,0,e))});p.rotation.set(.62,Math.PI,0)}
async function reveal(){
  cancel();const r=cur.res,g=guest;setState('reveal');quiet();shot='reveal';S.whoosh();g.expr='neutral';g.pose='rest';peek=0;
  if(cur.time&&!cur.timeup&&cur.left>cur.time*.55)say(deal('ea',BANTER.early),1.2,'doubt');
  await hand();S.paper();g.headGoal.set(.34,0,0);g.st.gy=1;au.hush(true);await wait(.8);S.cricket();g.expr='think';await wait(1.0);g.expr=pick(['doubt','think']);await wait(.45);
  const P=PERSONAS[cur.persona],good=r.sat>=60,notes=NOTES.filter(n=>n.t(r));let q=deal('r_'+r.cat,REACT[r.cat]);if(r.cat==='ok'&&r.sat<35)q=pick(P.bad);
  let q2=notes.length&&Math.random()<.85&&!r.blank?pick(pick(notes).s):r.blank?null:pick(good?P.good:P.bad);const own=pick(good?P.good:P.bad);if(!r.blank&&r.cat!=='unfinished'&&Math.random()<.42&&q2!==own)q=own;if(q2===q)q2=null;
  if(r.cat==='tooReal'&&r.sim>=78)q='畫得很好，下次別畫了。';if(cur.trick){q='上次是概念，這次是偷懶。';q2=null}if(r.feud){q='……好吧。上次的事，我原諒你了。';q2='這八十塊是和解金，不要跟別人說。'}r.quote=q;r.quote2=q2;
  let ex=r.sat>=85?(r.cat==='pretty'?'love':r.soul>55?'laugh':'happy'):r.sat>=60?'happy':r.sat>=45?'awkward':r.cat==='ugly'||r.cat==='meme'?'shock':r.sat<25?'angry':'sad';if(P.flip&&r.sat>=60)ex='shy';if(cur.persona==='gambler')ex=r.sat>=50?'happy':'awkward';if(g.look.plaster)ex=r.sat>=50?'proud':'doubt';
  g.headGoal.set(-.03,0,0);g.st.gy=0;au.hush(false);g.expr=ex;
  await act(g.look.plaster?'show':{angry:P.flip||Math.random()<.45?'storm':'tear',shock:'stone',sad:'slump',laugh:'laugh',love:'spin',shy:'hug',awkward:'show',happy:r.sat>=80?'spin':'hug'}[ex]||'show',r,ex);
  say(q,8,ex);await wait(1.3+q.length*.065);if(q2){say(q2,8,ex);await wait(1.2+q2.length*.065)}finish()}
async function flip(d=.32){const p=world.paper,g=guest;g.pose='show';paperMode='';await tween(d,t=>{const e=sstep(0,1,t);p.position.set(0,lerp(.98,.86,e),.36);p.rotation.set(lerp(.62,-.10,e),Math.PI*(1-e),0)});paperMode='hand';S.paper()}
async function act(k,r,ex){const g=guest,R=g.root,p=world.paper;
  if(k==='tear'){S.bad();await flip();shake=.3;await wait(.25);g.pose='tear';g.k=0;await wait(.55);S.rip();p.visible=false;paperMode='half';world.half.forEach(h=>h.visible=true);shake=.5;world.scare();await tween(.22,t=>{g.k=t});await wait(.3)}
  else if(k==='storm'){S.bad();paperMode='seat';p.position.set(0,.74,.02);p.rotation.set(-.5,0,.12);g.pose='cross';shake=.35;await tween(.25,t=>{g.sit=1-t;R.position.z=.5*t});g.walk=1;R.rotation.y=-Math.PI/2;await tween(.75,t=>{R.position.x=-1.7*t});g.walk=0;S.cricket();await wait(.55);R.rotation.y=Math.PI/2;g.walk=1;await tween(.6,t=>{R.position.x=-1.7*(1-t)});g.walk=0;R.rotation.y=0;await tween(.25,t=>{g.sit=t;R.position.z=.5*(1-t)});g.pose='show';paperMode='hand';S.paper();world.scare()}
  else if(k==='stone'){await flip();S.stone();shake=.3;await tween(.45,t=>{for(const m of[g.mats[0],g.face.material])m.userData.grey.value=t*.95});g.frozen=1;await wait(1.0)}
  else if(k==='slump'){S.bad();g.pose='slump';paperMode='lap';g.headGoal.set(.42,0,.08);await tween(.7,t=>{g.lean=.34*sstep(0,1,t)});await wait(1.0);await tween(.35,t=>{g.lean=lerp(.34,.10,t)});g.headGoal.set(.05,0,.1);await flip()}
  else if(k==='laugh'){S.laugh();g.pose='knee';paperMode='lap';g.headGoal.set(-.22,0,.1);await wait(1.5);S.laugh();g.headGoal.set(0,0,0);await flip()}
  else if(k==='spin'){S.good();g.pose='lift';paperMode='over';await tween(.22,t=>{g.sit=1-t;R.position.z=.45*t});await tween(1.15,t=>{R.rotation.y=sstep(0,1,t)*Math.PI*4;R.position.y=Math.abs(Math.sin(t*Math.PI*4))*.07});R.rotation.y=0;R.position.y=0;await tween(.2,t=>{g.sit=t;R.position.z=.45*(1-t)});g.pose='show';paperMode='hand'}
  else if(k==='hug'){S.good();g.pose='hug';paperMode='chest';await tween(.3,t=>{R.rotation.y=-.45*t});g.headGoal.set(.12,0,.16);await wait(.95);g.headGoal.set(0,0,0);await tween(.25,t=>{R.rotation.y=-.45*(1-t)});g.pose='show';paperMode='hand';S.paper()}
  else{r.sat>=60?S.good():S.undo();await flip()}
}
// 畫紙跟著手走
function followPaper(){const g=guest,p=world.paper;if(!g||!paperMode||g.thing||paperMode==='seat')return;const R=g.root,a=g.arms.map(x=>x.cur),c=Math.cos(R.rotation.y),s=Math.sin(R.rotation.y),put=(o,x,y,z,rx,ry,rz)=>{o.position.set(R.position.x+x*c+z*s,R.position.y+y,R.position.z-x*s+z*c);o.rotation.set(rx,ry+R.rotation.y,rz,'YXZ')},mx=(a[0].x+a[1].x)/2,my=(a[0].y+a[1].y)/2,mz=(a[0].z+a[1].z)/2;
  if(paperMode==='hand')put(p,mx,my-.05,mz+.055,-.10,0,(a[1].y-a[0].y)*1.4);if(paperMode==='lap')put(p,mx,.82,.52,-.95,0,0);if(paperMode==='over')put(p,mx,my+.10,mz+.03,-.05,0,0);if(paperMode==='chest')put(p,0,.80,guest.look.body==='round'?.325:.25,-.05,Math.PI,.08);
  if(paperMode==='half')world.half.forEach((h,i)=>put(h,a[i].x,a[i].y-.02,a[i].z+.05,-.08,0,(i?-1:1)*.26*g.k))}
async function revealThing(){
  cancel();const r=cur.res,g=guest,d=cur.thing,p=world.paper;setState('reveal');quiet();shot='thingShow';S.whoosh();p.visible=true;paperMode='';
  await tween(.5,t=>{const e=sstep(0,1,t);p.position.set(lerp(.3,0,e),lerp(.6,.27,e)+Math.sin(e*Math.PI)*.2,lerp(2,.42,e));p.rotation.set(lerp(-.6,-.2,e),0,lerp(.5,-.03,e))});S.stamp();au.hush(true);await wait(.7);S.cricket();await wait(.9);
  if(!g.awake){S.pop();g.wake();g.sq=1;g.setExpr('shock');await wait(.8)}g.st.gy=1;g.headGoal.set(.3,0,0);await wait(.8);g.st.gy=0;g.headGoal.set(0,0,0);au.hush(false);
  r.quote=r.blank?pick(['你畫的是我的內心嗎？空的。','……（它決定當作沒看到。）']):deal('t_'+d.id+r.cat,d[r.cat]);r.quote2='';const ex=r.sat>=70?'laugh':r.sat>=50?'happy':r.sat>=28?'awkward':'angry';g.expr=ex;
  if(r.sat>=50){S.good();g.pose='hop';setTimeout(()=>{if(guest===g)g.pose=r.sat>=70?'giggle':'rest'},900)}else if(r.sat>=28){S.undo();g.pose='shake';setTimeout(()=>{if(guest===g)g.pose='rest'},500)}else{S.bad();shake=.4;g.pose='shake';await wait(.5);g.pose='rest';await tween(.35,t=>{g.fall=t*t});S.stamp();world.scare()}
  say(r.quote,8,ex);await wait(1.5+r.quote.length*.065);finish()}
$('stage').parentElement.addEventListener('pointerdown',e=>{if(state==='reveal'&&!paused&&!e.target.closest('button'))for(const w of waits)w.at=Math.min(w.at,clock+.28)});
const STAR='M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9z';
function level(){let i=0;while(i+1<LEVELS.length&&save.fame>=LEVELS[i+1][0])i++;return i}
const starRow=n=>{const st=el('div',{className:'stars'});st.setAttribute('aria-label',n+' 顆星');for(let i=0;i<5;i++)st.insertAdjacentHTML('beforeend',`<svg viewBox="0 0 24 24" class="${i<n?'f':''}" style="animation-delay:${.2+i*.12}s"><path d="${STAR}"/></svg>`);return st};
const shrink=(cv,n,q)=>{const c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');g.fillStyle='#fffdf6';g.fillRect(0,0,n,n);g.imageSmoothingQuality='high';g.drawImage(cv,0,0,n,n);return q?c.toDataURL('image/jpeg',q):c.toDataURL('image/png')};
// 點縮圖切換：作品 → 疊上本人輪廓 → 重播筆跡
function studio(art,ref,fit,log){const box=el('button',{className:'studio'}),c=el('canvas',{width:300,height:300}),t=el('small'),g=c.getContext('2d');let m=0,tm=0;box.setAttribute('aria-label','切換作品、對照、重播');
  const show=()=>{clearInterval(tm);g.drawImage(art,0,0,300,300);t.textContent=[fit?'點我對照':'點我看重播','再點看重播','重播中'][m];if(m===1&&fit){const k=300/128,x=(0-fit.ox)/fit.s+fit.acx,y=(0-fit.oy)/fit.s+fit.acy;g.globalAlpha=.52;g.drawImage(ref,x*k,y*k,300/fit.s,300/fit.s);g.globalAlpha=1}
    if(m===2){let n=0;const tot=log.length,st=Math.max(.12,tot/45);tm=setInterval(()=>{if(!c.isConnected){clearInterval(tm);return}n=Math.min(tot,n+st);g.drawImage(replay(log,300,n),0,0);if(n>=tot){clearInterval(tm);t.textContent='點我看作品'}},90)}};
  box.onclick=()=>{S.click();m=(m+1)%(log.length?3:2);if(m===1&&!fit)m=2;show()};box.append(c,t);show();return box}
function finish(){
  const r=cur.res,s=save,lv=level(),real=mode.pay>0,shop=mode.key==='shop';g_unfreeze();
  let lost='';if(shop){if(r.sat>=60)day.streak++;else day.streak=0;if(r.sat<26){if(day.duck){day.duck=false;lost='小鴨替你擋下負評'}else{day.hearts--;lost='招牌裂了一格'}}if(has('fish')&&day.i===0)r.tip+=40}
  if(real){s.coins+=r.pay+r.tip;s.fame+=Math.round(r.sat*1.2+(r.cat==='meme'?40:0)+r.tip*.2);day.earn+=r.pay+r.tip}
  if(mode.key!=='free'){s.count++;if(!cur.thing){s.simStreak=r.sim>=62?s.simStreak+1:0;if(r.beauty>=60&&r.sim<62)s.pretty++;if(r.beauty>=60&&r.tip>=100)s.prettyTips++;s.oddStreak=r.soul>=60?s.oddStreak+1:0}s.angryStreak=r.sat<35?s.angryStreak+1:0;if(cur.persona==='troll'&&r.sat>=60)s.trollWin++;s.best=Math.max(s.best,r.tip)}
  if(cur.thing)s.things[cur.thing.id]=Math.max(s.things[cur.thing.id]||0,r.sim,1);if(cur.L?.plaster)s.course.statue=Math.max(s.course.statue||0,r.sim);if(mode.key==='practice'&&!cur.thing&&!cur.L.plaster)s.course.human=Math.max(s.course.human||0,r.sim);
  if(shop&&!cur.thing){s.folk=s.folk.filter(f=>f.name!==cur.name);if(r.sat<35||r.sat>=70||cur.back)s.folk.unshift({L:cur.L,persona:cur.persona,name:cur.name,sat:r.sat,art:shrink(cur.art,150,.7)});s.folk=s.folk.slice(0,8)}
  const got=TITLES.filter(t=>!s.titles.includes(t.id)&&t.t(s,r));got.forEach(t=>s.titles.push(t.id));
  const w=cur.work={id:Date.now(),name:cur.name,persona:cur.thing?'非人類':PERSONAS[cur.persona].name,order:cur.order?.text||'',art:shrink(cur.art,800),portrait:cur.portrait.toDataURL('image/png'),quote:r.quote,quote2:r.quote2||'',secs:r.secs,strokes:r.strokes,tip:r.tip,pay:r.pay,stars:r.stars,sat:r.sat,harm:r.harm,sim:r.sim,beauty:r.beauty,comp:r.comp,creat:r.creat,soul:r.soul,title:got[0]?.name||'',fav:false,mode:mode.name,log:cur.log};
  store.put(w).then(()=>refreshBoards());day.works.push(w);commit();hud();const nl=level();
  if(real&&(r.pay+r.tip)){S.coin();if(r.tip)S.coin(.18)}
  const bar=(n,v,c)=>{const i=el('i');i.style.cssText=`--v:${v}%;--c:${c}`;return el('div',{},el('span',{textContent:n}),i,el('b',{textContent:v}))};
  const head=el('div',{className:'rh'},studio(cur.art,cur.ref.canvas,r.fit,cur.log),el('div',{},starRow(r.stars),el('p',{className:'q',textContent:'「'+r.quote+'」'})));if(r.quote2)head.lastChild.append(el('p',{className:'q2',textContent:'「'+r.quote2+'」'}));
  const pay=el('div',{className:'pay'});const tag=(t,c)=>pay.append(el('span',{textContent:t,className:c||''}));
  if(!cur.thing)tag(`${PERSONAS[cur.persona].name}：${PERSONAS[cur.persona].wish}`);if(cur.order)tag((r.orderOk?'委託達成：':'委託失敗：')+cur.order.hint,r.orderOk?'ok':'no');if(real){tag('酬勞 '+r.pay);if(r.tip)tag('小費 '+r.tip,'t')}
  if(shop&&day.streak>1)tag(`連續 ${day.streak} 位滿意，下位加成 ${Math.round(Math.min(5,day.streak)*12)}%`,'ok');if(lost)tag(lost,'no');if(mode.key==='practice'&&!cur.thing)tag('相似度 '+r.sim);
  (r.tips||[]).slice(0,2).forEach(t=>tag(t));if(cur.thing&&!r.tips?.length&&r.sim>=50)tag('形狀抓得很準','ok');got.forEach(t=>tag('新稱號：'+t.name,'t'));if(nl>lv)tag('升級：'+LEVELS[nl][1],'t');if(got.length||nl>lv)setTimeout(()=>{S.good();toast(nl>lv?'事業升級！'+LEVELS[nl][1]:'獲得稱號「'+got[0].name+'」')},700);
  const bars=el('div',{className:'bars'},...(cur.thing?[bar('相似',r.sim,'#1f8a80'),bar('完成',r.comp,'#4a7fc0')]:[bar('滿意',r.sat,'#e8503f'),bar('相似',r.sim,'#1f8a80'),bar('美化',r.beauty,'#ff7fa3'),bar('完成',r.comp,'#4a7fc0'),bar('創意',r.creat,'#f0a020'),bar('靈魂',r.soul,'#8c5ac8')]));
  const prac=mode.key==='practice',nx=prac?COURSE[COURSE.findIndex(c=>c[0]===mode.subject)+1]:null,last=day.i+1>=mode.n||day.hearts<=0;
  const go=()=>{if(state!=='result')return;if(prac)begin('practice',{subject:nx?nx[0]:'human'});else{if(mode.n===1)day.i=-1;next()}};
  const act=el('div',{className:'act'},prac?btn('再畫一次','',()=>begin('practice',{subject:mode.subject})):btn('迷因卡','teal',()=>shareCard(w)),btn(prac?(nx?'下一題：'+nx[1]:'再來一位真人'):mode.n===1?'再畫一張':last?'打烊結算':'下一位客人','pri',go));
  $('rin').replaceChildren(head,pay,bars,act);$('rin').scrollTop=0;setState('result');shot=cur.thing?'thingShow':'result';
}
const g_unfreeze=()=>{if(guest)guest.lean=0};
const COURSE=[['apple','蘋果'],['mug','馬克杯'],['cactus','仙人掌'],['pigeon','胖鴿子'],['cat','貓'],['statue','石膏像'],['human','真人']];
function course(){const best=k=>k==='statue'||k==='human'?save.course[k]:save.things[k],nx=COURSE.findIndex(c=>!best(c[0]));
  open('速寫練習',[p('從不會動、不會生氣的東西開始。每張畫完可以疊上實物輪廓，看哪裡歪了。'),el('div',{className:'course'},...COURSE.map(([k,n],i)=>{const b=el('button',{className:i===nx?'next':'',onclick:()=>{shut();begin('practice',{subject:k})}},el('b',{textContent:`${i+1}. ${n}`}),el('small',{textContent:best(k)?'最佳相似度 '+best(k):i===nx?'從這裡開始':'還沒畫過'}));return b}))])}
function dayEnd(){
  cancel();quiet();tidy();leave();const shop=mode.key==='shop',k=mode.key,w=day.works,s=save;let ok=true,lines=[],acts=[],no=day.no;
  if(shop){s.days++;ok=day.hearts>0&&day.earn>=day.target;s.bestDay=Math.max(s.bestDay||0,ok?no:no-1);
    if(ok){s.coins-=Math.min(s.coins,day.target);s.run.day++;lines.push(p(`付清攤位費 ${day.target} 元。明天要 ${rent(no+1)} 元。`))}
    else{lines.push(p(day.hearts<=0?'招牌碎光了，廣場管理員請你先休息。':`還差 ${day.target-day.earn} 元攤位費，攤子被收走了。`),p(`這次撐到第 ${no} 天${s.bestDay?`，最佳紀錄是付清 ${s.bestDay} 天`:''}。道具清空，金幣和回頭客會留著。`));s.run=null}}
  const got=TITLES.filter(t=>!s.titles.includes(t.id)&&t.t(s,null));got.forEach(t=>s.titles.push(t.id));commit();toTitle(true);ok?S.good():S.bad();
  const avg=Math.round(w.reduce((a,b)=>a+b.sat,0)/w.length),worst=w.reduce((a,b)=>b.sat<a.sat?b:a),harm=w.reduce((a,b)=>a+b.harm,0),num=(v,t)=>el('div',{},el('b',{textContent:v}),el('small',{textContent:t}));
  const n=[el('div',{className:'strip'},...w.map(x=>el('img',{src:x.art,alt:x.name}))),el('div',{className:'num'},num(day.earn,'今日收入'),num(avg,'平均滿意度'),num(harm,'總精神傷害')),...lines,p(`今日最痛：${worst.name}「${worst.quote}」`),...got.map(t=>p(`獲得稱號「${t.name}」：${t.desc}`))];
  if(shop&&ok){const coin=p(''),up=()=>coin.textContent=`打烊前逛畫具行，你有 ${s.coins} 元`;up();const off=PERKS.filter(x=>!s.run.perks.includes(x.id)).sort(()=>Math.random()-.5).slice(0,3);
    if(off.length)n.push(coin,el('div',{className:'shop'},...off.map(x=>{const b=el('button',{onclick:()=>{if(s.run.perks.includes(x.id))return;if(s.coins<x.c){toast('錢不夠，老闆把它收回櫃子');return}s.coins-=x.c;s.run.perks.push(x.id);commit();S.coin();b.classList.add('got');b.lastChild.textContent='已買下';up();stat()}},el('b',{textContent:x.n}),el('span',{textContent:x.d}),el('small',{textContent:x.c+' 元'}));return b})))}
  n.push(el('div',{className:'btns'},btn('收攤回家','',shut),btn(shop?(ok?`開始第 ${no+1} 天`:'重新擺攤'):'再來一輪','pri',()=>{shut();begin(k)})));open(shop?(ok?`第 ${no} 天打烊`:'攤子收起來了'):'今日打烊',n)
}
function toTitle(keep){cancel();quiet();tidy();kind('');painter.enabled=false;if(guest&&!keep){guest.dispose();guest=null}setState('title');shot='title';world.setTime(save.days%3===2?1.95:.95);stat();if(!guest)poser()}
function poser(){guest=new Character(randomLook());guest.pitch=1;guest.sit=1;guest.pose='peace';guest.expr='happy';scene.add(guest.root);guest.update(0,true)}
function stat(){const r=save.run;shareLinks();$('shopsub').textContent=r?`第 ${r.day} 天，攤位費 ${rent(r.day)} 元`:'賺到攤位費，撐越多天越好'}

// ---------- 抽題練習 ----------
function topic(t){const roll=()=>[pick(WHO),pick(DO),pick(HOW)];let c=t||roll(),sec=save.topicSec??90;const line=()=>c.map((x,i)=>{const b=el('button',{onclick:()=>{S.pop();c[i]=pick([WHO,DO,HOW][i].filter(y=>y!==x));draw3()}},el('small',{textContent:['主角','情境','規則'][i]}),el('b',{textContent:x}));return b}),box=el('div',{className:'reel'}),draw3=()=>box.replaceChildren(...line());draw3();
  const seg=el('div',{className:'seg s4'},...[[45,'45 秒'],[90,'90 秒'],[180,'3 分鐘'],[0,'不限時']].map(([v,n])=>el('button',{textContent:n,className:v===sec?'on':'',onclick:e=>{sec=save.topicSec=v;commit();for(const b of seg.children)b.classList.toggle('on',b===e.target);S.click()}})));
  open('抽題練習',[box,p('點其中一格可以只換那一格。'),seg,el('div',{className:'btns'},btn('全部重抽','',()=>{c=roll();draw3()}),btn('就畫這個','pri',()=>{shut();topicGo(c,sec)}))])}
function hostCat(){if(guest){guest.dispose();guest=null}guest=new Thing(THINGS[4]);guest.host=1;scene.add(guest.root);kind('thing')}
function topicGo(c,sec){au.init();cancel();tidy();mode={...MODES.topic,key:'topic',redo:()=>topic(c)};day={i:0,works:[],used:[],prev:[],hearts:3,streak:0};hostCat();cur={host:1,time:sec,name:c[0]+c[1],mul:1,done:()=>topicEnd(c)};hud();$('cname').textContent=c[0]+c[1];$('corder').textContent=c[2];world.setTime(rnd(.2,1.8));desk('thingDraw')}
function topicEnd(c){const m=painter,cov=analyseThing({canvas:cur.art},cur.art,{strokes:m.strokes,cols:m.cols.size,log:m.log}),cv=cov.cover,q=!m.strokes?'（貓看了看白紙，看了看你，繼續睡。）':cv<.10?'（貓覺得留白很多，剛好可以躺。）':m.cols.size>=6?'（貓的瞳孔放大了。顏色很多，牠喜歡。）':m.strokes>70?'（貓數到第七十筆就放棄了。）':cv>.7?'（貓找不到空位可以踩，很不滿意。）':'（貓點了點頭。也可能只是在打瞌睡。）';
  hostCat();setState('title');body.dataset.state='party';shot='thingDraw';S.good();const w={id:Date.now(),name:c[0]+c[1],persona:'抽題練習',order:c[2],art:shrink(cur.art,800),portrait:snapshot(false,480).canvas.toDataURL('image/png'),quote:q,quote2:'',secs:Math.max(1,Math.round(cur.el)),strokes:m.strokes,tip:0,pay:0,stars:0,sat:0,harm:0,sim:0,beauty:0,comp:0,creat:0,soul:0,title:'',fav:false,mode:'抽題練習',topic:1,log:cur.log};if(m.strokes)store.put(w).then(refreshBoards);
  open(c[0]+c[1],[el('div',{className:'mid'},studio(cur.art,null,null,cur.log)),p(q),p(`規則：${c[2]}。這題沒有分數，畫好會存進相簿。`),el('div',{className:'btns'},btn('回主畫面','',()=>{onShut=null;shut();toTitle()}),btn('同題再畫','',()=>{onShut=null;shut();topicGo(c,cur.time)}),btn('抽下一題','pri',()=>{onShut=null;shut();toTitle();topic()}))],()=>toTitle())}

// ---------- 照片寫生 ----------
const photo={src:null,cv:null,all:null,v:0,grid:true};
function photoMenu(){const file=cam=>{const i=el('input',{type:'file',accept:'image/*',hidden:true,onchange:async()=>{const f=i.files[0];if(!f)return;toast('正在沖洗照片……');try{photo.src=await loadPhoto(f);photoCrop()}catch{toast('這張照片打不開，換一張 JPG 或 PNG 試試')}}});if(cam)i.setAttribute('capture','environment');$('sbody').append(i);i.click()};
  open('照片寫生',[p('拍下眼前的東西，或挑一張照片，看著它慢慢畫。'),p('照片只留在這台裝置上，不會上傳。'),el('div',{className:'btns'},...(coarse?[btn('拍一張','pri',()=>file(1)),btn('從相簿選','',()=>file(0))]:[btn('選一張照片','pri',()=>file(0))])),...(photo.src?[el('div',{className:'btns'},btn('用上一張','',photoCrop))]:[]),h('適合先畫的東西'),p('杯子、水果、鞋子、窗邊的盆栽。背景乾淨、光從一側來的最好畫。')])}
function photoCrop(){const c=cropper(photo.src),z=el('input',{type:'range',min:100,max:500,value:100,oninput:e=>c.zoom(e.target.value/100)});z.setAttribute('aria-label','放大照片');c.onzoom=v=>z.value=v*100;let sec=save.photoSec??300;
  const seg=el('div',{className:'seg s4'},...[[180,'3 分鐘'],[300,'5 分鐘'],[600,'10 分鐘'],[0,'不限時']].map(([v,n])=>el('button',{textContent:n,className:v===sec?'on':'',onclick:e=>{sec=save.photoSec=v;commit();for(const b of seg.children)b.classList.toggle('on',b===e.target);S.click()}})));
  open('取景',[el('div',{className:'mid'},c.node),el('div',{className:'croprow'},el('span',{textContent:'縮放'}),z,btn('轉 90 度','',()=>c.turn())),seg,el('div',{className:'btns'},btn('換一張','',photoMenu),btn('開始畫','pri',()=>{photo.cv=c.get(800);photo.all=views(photo.cv);shut();photoGo(sec)}))])}
function photoGo(sec){au.init();cancel();tidy();mode={...MODES.photo,key:'photo',redo:()=>photoGo(sec)};day={i:0,works:[],used:[],prev:[],hearts:3,streak:0};hostCat();guest.root.visible=false;kind('photo');photo.v=0;photo.grid=true;refDraw();
  cur={host:1,time:sec,name:'照片寫生',mul:1,done:()=>photoEnd(sec)};hud();$('cname').textContent='照片寫生';$('corder').textContent='';world.setTime(.35);desk('intro');toast('點照片可以吸取顏色')}
function refDraw(){const g=$('refc').getContext('2d');g.drawImage(photo.all[photo.v],0,0,800,800);if(photo.grid)lines(g,800,.42);$('pview').textContent=VIEW[photo.v];$('pview').classList.toggle('on',photo.v>0);$('pgrid').classList.toggle('on',photo.grid);$('pgrid').setAttribute('aria-pressed',photo.grid)}
$('pgrid').onclick=()=>{S.click();photo.grid=!photo.grid;painter.gridOn=photo.grid;painter.dirty=1;refDraw()};
$('pview').onclick=()=>{S.click();photo.v=(photo.v+1)%3;refDraw();toast(['原圖','黑白：看哪裡最亮、哪裡最暗','色塊：先抓大面積，再畫細節'][photo.v])};
{const c=$('refc'),k=$('pick');let on=false;const take=e=>{const b=c.getBoundingClientRect(),x=clamp((e.clientX-b.left)/b.width)*794,y=clamp((e.clientY-b.top)/b.height)*794,d=photo.all[photo.v].getContext('2d',{willReadFrequently:true}).getImageData(x,y,6,6).data;let r=0,g=0,l=0;for(let i=0;i<d.length;i+=4){r+=d[i];g+=d[i+1];l+=d[i+2]}const n=d.length/4,hex='#'+[r,g,l].map(v=>Math.round(v/n).toString(16).padStart(2,'0')).join('');k.style.background=hex;k.style.left=e.clientX+'px';k.style.top=e.clientY+'px';k.hidden=false;return hex};let hex;
  c.addEventListener('pointerdown',e=>{if(state!=='draw'||!photo.all)return;e.preventDefault();on=true;try{c.setPointerCapture(e.pointerId)}catch{}hex=take(e)});c.addEventListener('pointermove',e=>{if(on)hex=take(e)});const end=()=>{if(!on)return;on=false;k.hidden=true;setCol(hex);const i=$('colors').querySelector('input');if(i){i.value=hex;i.parentElement.style.background=hex}S.pop()};c.addEventListener('pointerup',end);c.addEventListener('pointercancel',()=>{on=false;k.hidden=true})}
function photoEnd(sec){const m=painter,o=observe(photo.cv,cur.art),now=new Date();hostCat();setState('title');body.dataset.state='party';state='party';shot='thingDraw';
  const q=!m.strokes?'（貓看看照片，再看看白紙，決定稱它為極簡主義。）':o.good.length>=2&&o.tips.length<2?'（貓繞到照片後面，確認東西是不是真的在那裡。）':pick(['（貓比較喜歡你的版本，因為可以坐上去。）','（貓看看照片，看看你的畫，伸手想把兩個都推下桌。）','（貓認為照片和畫裡都少了一隻貓。）','（貓瞇起眼睛看。這是牠的評圖方式。）']);
  const w={id:Date.now(),name:`寫生 ${now.getMonth()+1}/${now.getDate()}`,persona:'照片寫生',order:'',art:shrink(cur.art,800),portrait:shrink(photo.cv,480,.82),quote:q,quote2:'',secs:Math.max(1,Math.round(cur.el)),strokes:m.strokes,tip:0,pay:0,stars:0,sat:0,harm:0,sim:0,beauty:0,comp:0,creat:0,soul:0,title:'',fav:false,mode:'照片寫生',topic:1,photo:1,log:cur.log};
  let got=[];if(m.strokes){save.photos=(save.photos||0)+1;got=TITLES.filter(t=>!save.titles.includes(t.id)&&t.t(save,null));got.forEach(t=>save.titles.push(t.id));commit();store.put(w).then(refreshBoards)}S.good();
  const nodes=[el('div',{className:'two'},el('img',{src:w.portrait,alt:'寫生的照片'}),studio(cur.art,photo.cv,{s:1,ox:0,oy:0,acx:0,acy:0},cur.log)),p(q),...(o.good.length&&m.strokes?[el('div',{className:'pay'},...o.good.map(t=>el('span',{textContent:t,className:'ok'})))]:[]),...o.tips.slice(0,2).map(p),...got.map(t=>p('獲得稱號「'+t.name+'」')),...(m.strokes?[el('div',{className:'btns'},btn('做成分享卡','teal',()=>shareCard(w,show)))]:[]),
    el('div',{className:'btns'},btn('回主畫面','',()=>{onShut=null;shut();toTitle()}),btn('同一張再畫','',()=>{onShut=null;shut();photoGo(sec)}),btn('換一張','pri',()=>{onShut=null;shut();toTitle();photoMenu()}))],show=()=>open(w.name,nodes,()=>toTitle());show()}

// ---------- 傳話接龍 ----------
let relay=null;
function relayMenu(){const w=el('div',{className:'wall'},p('正在找街坊……'));
  open('傳話接龍',[p('一張畫傳過好幾個人的手，最後猜它原本是什麼。'),el('button',{className:'big',onclick:()=>{shut();relayStart()}},el('b',{textContent:'和電腦朋友玩'}),el('small',{textContent:'三回合：你猜、你傳、你開頭'})),...(window.claude?.use?[h('街坊接力牆'),w,el('claude-share')]:[])]);if(window.claude?.use)wallList(w)}
function relayStart(){au.init();cancel();tidy();mode={...MODES.relay,key:'relay',redo:relayStart};day={i:0,works:[],used:[],prev:[],hearts:3,streak:0};world.setTime(.95);hostCat();body.dataset.state='party';state='party';shot='thingDraw';relay={r:0,pts:0,used:[],note:[]};relayRound()}
const newTopic=()=>{let i;do i=Math.random()*TOPICS.length|0;while(relay.used.includes(i));relay.used.push(i);return i};
const quit=()=>{onShut=null;$('sheet').hidden=true;toTitle()};
const face=b=>{const e=el('span',{className:'av',textContent:b.n.slice(0,1)});e.style.background=b.c||'#3a2036';return e};
const stepCard=(who,art,text,extra)=>{const d=el('div',{className:'stp'},el('div',{className:'wh'},face(who),el('div',{},el('b',{textContent:who.n}),el('small',{textContent:text}))));if(art){const i=el('img',{src:typeof art==='string'?art:art.toDataURL(),alt:who.n+'的畫'});d.append(i)}if(extra)d.append(el('p',{textContent:extra}));return d};
const lock_=(t,n)=>open(t,n,quit);
function relayRound(){const R=relay;R.r++;const i=newTopic(),B=bots(4);
  if(R.r===1){let l=TOPICS[i].d();const ch=[{who:B[0],art:topicArt(i),t:'看到題目，照著畫'}];for(const b of B.slice(1)){l=redraw(b,l);ch.push({who:b,art:replay(l,400),t:b.d,s:pick(b.s)})}
    let k=ch.length-1;const op=options(i),tried=new Set();const show=()=>{const g=el('div',{className:'ops'},...op.map(o=>btn(TOPICS[o].n,tried.has(o)?'no':'',()=>{if(tried.has(o))return;if(o===i){const pt=k===ch.length-1?3:k===ch.length-2?2:1;R.pts+=pt;S.good();done(pt)}else{tried.add(o);S.undo();shake=.2;if(k>1){k--;toast('不是。往前翻一張，比較接近原題。');show()}else done(0)}})));
      const n=[p(`第 1 回合：你來猜。這張已經傳過 ${k+1} 個人，猜中拿 ${k===ch.length-1?3:k===ch.length-2?2:1} 分。`),stepCard(ch[k].who,ch[k].art,ch[k].who.d,'「'+(ch[k].s||'')+'」'),g];lock_('原本是什麼？',n)};
    const done=pt=>{R.note.push(pt);chainShow(`答案是${TOPICS[i].n}`,ch,pt?`猜中了，得 ${pt} 分。`:'沒猜中。不怪你，看看它一路經歷了什麼。')};show()}
  else if(R.r===2){const b0=B[0],l0=redraw(B[1],TOPICS[i].d()),see=replay(l0,400);const c=el('p',{className:'cnt',textContent:'6'});lock_('第 2 回合：你來傳',[p('記住這張圖。倒數結束就會收走，換你憑記憶畫給下一個人。'),stepCard(B[1],see,'剛傳到你手上'),c]);
    run(async()=>{cancel();for(let s=6;s>0;s--){c.textContent=s;S.tick(s<3);await wait(1)}onShut=null;shut();relayDraw('憑記憶畫出剛剛那張','傳給下一位',45,()=>{const sc=compare(see,cur.art),pt=sc.sim>=50?3:sc.sim>=28?2:sc.sim>=10?1:0;R.pts+=pt;R.note.push(pt);const l2=cur.log,l3=redraw(b0,l2),l4=redraw(B[2],l3),last=replay(l4,400),g=guess(last);
      chainShow(`原題是${TOPICS[i].n}`,[{who:B[3],art:topicArt(i),t:'看到題目，照著畫'},{who:B[1],art:see,t:B[1].d,s:pick(B[1].s)},{who:ME,art:cur.art,t:`記憶吻合度 ${sc.sim}，得 ${pt} 分`},{who:b0,art:replay(l3,400),t:b0.d,s:pick(b0.s)},{who:B[2],art:last,t:B[2].d,s:pick(B[2].s)}],`最後 ${B[3].n} 猜的是「${TOPICS[g.i].n}」。${g.i===i?'居然還猜得到。':'這就是傳話。'}`)})})}
  else{lock_('第 3 回合：你開頭',[p('你的題目是'),el('p',{className:'cnt',textContent:TOPICS[i].n}),p('畫清楚一點。它要經過三個朋友的手，最後一位猜中你才得分。'),el('div',{className:'btns'},btn('開始畫','pri',()=>{onShut=null;shut();relayDraw('題目：'+TOPICS[i].n,'你是第一棒',45,()=>{const ch=[{who:ME,art:cur.art,t:'題目：'+TOPICS[i].n}];const first=guess(cur.art);let l=cur.log,g=first,pt=0;for(const b of B.slice(0,3)){l=redraw(b,l);const a=replay(l,400);g=guess(a);ch.push({who:b,art:a,t:b.d,s:pick(b.s)})}
      pt=g.i===i?4:first.i===i?2:guess(cur.art).top.includes(i)?1:0;R.pts+=pt;R.note.push(pt);chainShow(g.i===i?'猜中了！':'傳到最後走樣了',ch,`${B[3].n} 看完最後一張，猜「${TOPICS[g.i].n}」。${g.i===i?'你畫得夠清楚，得 4 分。':first.i===i?'不過直接看你的原圖牠們就認得，得 2 分。':pt?'看你的原圖有點線索，得 1 分。':`連看你的原圖都猜「${TOPICS[first.i].n}」。`}`)})}))])}}
const ME={n:'你',c:'#3a2036'};
function relayDraw(t,sub,sec,f){cancel();tidy();hostCat();cur={host:1,time:sec,name:'接龍',mul:1,done:()=>{body.dataset.state='party';state='party';S.good();f()}};hud();$('cname').textContent=t;$('corder').textContent=sub;desk('thingDraw')}
function chainShow(t,ch,verdict){const last=relay&&relay.r>=3,bd=el('div',{className:'chain'}),v=p(verdict),f=el('div',{className:'btns'});
  lock_(t,[bd,v,f]);v.hidden=f.hidden=true;let i=0;const tk=token;const add=()=>{if(tk!==token||!bd.isConnected)return;if(i<ch.length){const c=ch[i++];const e=stepCard(c.who,c.art,c.t,c.s?'「'+c.s+'」':'');bd.append(e);e.scrollIntoView({behavior:'smooth',block:'nearest',inline:'center'});S.pop();setTimeout(add,620)}else{v.hidden=f.hidden=false;S.bell();f.scrollIntoView({behavior:'smooth',block:'end'})}};setTimeout(add,200);
  f.append(btn('存成長圖','teal',()=>chainCard(t,ch,verdict)));if(relay)f.append(btn(last?'看總分':'下一回合','pri',()=>last?relayEnd():relayRound()))}
function relayEnd(){const q=relay.pts;save.relayBest=Math.max(save.relayBest||0,q);const got=TITLES.filter(t=>!save.titles.includes(t.id)&&t.t(save,null));got.forEach(t=>save.titles.push(t.id));commit();S.good();
  lock_('接龍結束',[el('p',{className:'cnt',textContent:q+' / 10'}),p(q>=8?'你們之間有心電感應，建議一起開攤。':q>=5?'大致有傳到。大致。':q>=2?'訊息在途中發生了一些事。':'你們各自畫了各自的東西，也是一種友情。'),p(`猜 ${relay.note[0]} 分、傳 ${relay.note[1]} 分、開頭 ${relay.note[2]} 分　最佳 ${save.relayBest} 分`),...got.map(t=>p('獲得稱號「'+t.name+'」')),el('div',{className:'btns'},btn('回主畫面','',quit),btn('再玩一局','pri',()=>{onShut=null;shut();relayStart()}))])}
async function chainCard(t,ch,v,back){toast('正在黏膠帶……');const c=await makeChain(t,ch.map(x=>({n:x.who.n,c:x.who.c,art:x.art,t:x.s||x.t})),v),u=c.toDataURL('image/png'),n=[el('img',{className:'full',src:u,alt:'接龍長圖'})];if(canSave())n.push(el('div',{className:'btns'},btn('下載 PNG','pri',async()=>download('傳話接龍.png',await blobOf(u)))));const old=[...$('sbody').childNodes],ot=$('sheet').querySelector('h2').textContent,os=onShut;n.push(p('也可以長按圖片儲存。'),el('div',{className:'btns'},btn('返回','',()=>open(ot,old,os))));open('接龍長圖',n,()=>open(ot,old,os))}
// 街坊接力牆：非同步，每人接一棒
const mineSet=()=>new Set(save.chains||[]);
async function wallList(w){let l;try{l=await listChains()}catch{l=null}if(!w.isConnected)return;
  if(!l){w.replaceChildren(p('目前連不上接力牆。要和朋友玩，請在分享時邀請他們，並給可互動的權限；對方需要登入 Claude。'));return}
  const m=mineSet(),nm=el('input',{type:'text',maxLength:8,placeholder:'你的筆名',value:save.nick||'',id:'nick',oninput:()=>{save.nick=nm.value.trim();commit()}});nm.setAttribute('aria-label','筆名');
  const open_=l.filter(c=>c.n<STEPS),fin=l.filter(c=>c.n>=STEPS).slice(0,20),row=(c,t,s,f,cls)=>el('div',{className:'wr'},el('div',{},el('b',{textContent:t}),el('small',{textContent:s})),btn(f[0],cls,f[1]));
  w.replaceChildren(el('label',{className:'set'},el('span',{textContent:'筆名（牆上的人都看得到）'}),nm),el('div',{className:'btns'},btn('開一條新接龍','pri',()=>wallStart())),
    ...open_.slice(0,12).map(c=>m.has(c.id)?row(c,`第 ${c.n+1} 棒徵人中`,`由 ${c.s[0].by} 開頭，你接過了`,['電腦補完',()=>wallFill(c)]):row(c,c.n===STEPS-1?'等人來猜答案':`第 ${c.n+1} 棒等你接`,`由 ${c.s[0].by} 開頭，已傳 ${c.n} 棒`,[c.n===STEPS-1?'我來猜':'接棒',()=>wallTake(c)],'teal')),
    ...fin.map(c=>row(c,`${TOPICS[c.topic].n} → ${TOPICS[c.s[STEPS-1].guess].n}`,c.s.map(x=>x.by).join('、'),['看全程',()=>wallShow(c)])),...(l.length?[]:[p('牆上還沒有接龍，你可以當第一個。')]))}
function wallMode(){au.init();cancel();tidy();relay=null;mode={...MODES.relay,key:'relay',redo:relayMenu};day={i:0,works:[],used:[],prev:[],hearts:3,streak:0};world.setTime(.95);hostCat();body.dataset.state='party';state='party';shot='thingDraw'}
const joined=id=>{save.chains=[id,...(save.chains||[])].slice(0,80);commit()},backWall=()=>{toTitle();relayMenu()};
async function pin(id,i,d){try{const ok=await addStep(id,i,{by:save.nick||'匿名畫師',...d});joined(id);toast(ok?'已經貼上接力牆':'有人比你早一步接走這棒')}catch(e){toast('沒有貼上去：這裡可能只能看、不能寫')}backWall()}
function wallStart(){onShut=null;shut();wallMode();const i=Math.random()*TOPICS.length|0,id=Date.now().toString(36)+Math.random().toString(36).slice(2,7);lock_('你開頭',[p('你的題目是'),el('p',{className:'cnt',textContent:TOPICS[i].n}),el('div',{className:'btns'},btn('開始畫','pri',()=>{onShut=null;shut();relayDraw('題目：'+TOPICS[i].n,'你是第一棒',60,()=>pin(id,0,{topic:i,art:pack(cur.art)}))}))])}
function wallTake(c){onShut=null;shut();wallMode();const L=c.s[c.n-1];if(c.n===STEPS-1){lock_('原本是什麼？',[stepCard({n:L.by},L.art,'上一棒'),el('div',{className:'ops'},...options(c.topic).map(o=>btn(TOPICS[o].n,'',()=>{const s=[...c.s,{by:save.nick||'匿名畫師',guess:o}];addStep(c.id,STEPS-1,{by:save.nick||'匿名畫師',guess:o}).then(()=>joined(c.id)).catch(()=>toast('沒有存到牆上，但答案先給你看'));wallShow({...c,s})})))]);return}
  const k=el('p',{className:'cnt',textContent:'8'});lock_('記住這張',[stepCard({n:L.by},L.art,'上一棒'),k]);run(async()=>{cancel();for(let s=8;s>0;s--){k.textContent=s;S.tick(s<3);await wait(1)}onShut=null;shut();relayDraw('憑記憶畫出剛剛那張','第 '+(c.n+1)+' 棒',60,()=>pin(c.id,c.n,{art:pack(cur.art)}))})}
async function wallFill(c){toast('電腦朋友接手中……');try{let img=await loadImg(c.s[c.n-1].art),i=c.n;for(const b of bots(STEPS)){if(i>=STEPS-1)break;const a=warp(img,b);await addStep(c.id,i++,{by:b.n,bot:true,art:pack(a)});img=a}const g=guess(img);await addStep(c.id,STEPS-1,{by:pick(BOTS).n,bot:true,guess:g.i});const l=await listChains(),d=l?.find(x=>x.id===c.id);if(d&&d.n>=STEPS){onShut=null;shut();wallMode();wallShow(d)}else backWall()}catch{toast('補完失敗，稍後再試')}}
function wallShow(c){if(state!=='party'){onShut=null;shut();wallMode()}const g=c.s[STEPS-1],B=n=>BOTS.find(b=>b.n===n)||{n,c:'#1f8a80'};relay=null;chainShow(`原題是${TOPICS[c.topic].n}`,c.s.slice(0,STEPS-1).map((x,i)=>({who:x.bot?B(x.by):{n:x.by,c:'#1f8a80'},art:x.art,t:i?`第 ${i+1} 棒`:'題目：'+TOPICS[c.topic].n})),`${g.by} 猜「${TOPICS[g.guess].n}」。${g.guess===c.topic?'猜中了！':'差很多，但很有道理。'}`)}
const loadImg=s=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=s});
// 牆上只存圖片，電腦朋友改用影像變形來臨摹
function warp(im,b){const n=400,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');g.fillStyle='#fffdf6';g.fillRect(0,0,n,n);if(b.id==='tilt'){g.translate(n/2,n/2);g.rotate(.38);g.transform(1,0,.15,1,0,0);g.drawImage(im,-n/2,-n/2,n,n);return c}const m=10,f=im.width/n;for(let y=0;y<n;y+=m)for(let x=0;x<n;x+=m){const u=(x-n/2)/n,v=(y-n/2)/n;let sx=x,sy=y;if(b.id==='big'){const k=.72+Math.hypot(u,v)*.5;sx=n/2+u*n*k;sy=n/2+v*n*k}else if(b.id==='grid'){sx=x-Math.sin(x/n*30)*7;sy=y-Math.sin(y/n*30)*7}else{const a=b.id==='shake'?5:15,w=b.id==='shake'?46:15;sx=x+Math.sin(v*w+1)*a;sy=y+Math.cos(u*w)*a}g.drawImage(im,sx*f,sy*f,m*f,m*f,x,y,m+.6,m+.6)}
  if(b.id==='cat'){g.strokeStyle='#2b2230';g.lineWidth=5;g.lineJoin='round';for(const s of[-1,1]){g.beginPath();g.moveTo(200+s*85,95);g.lineTo(200+s*78,25);g.lineTo(200+s*28,72);g.stroke();for(const d of[0,18]){g.beginPath();g.moveTo(200+s*70,215+d);g.lineTo(200+s*175,205+d*1.8);g.stroke()}}}if(b.id==='forget'){g.fillStyle='#fffdf6';g.beginPath();g.ellipse(rnd(120,280),rnd(120,280),55,42,rnd(3),0,7);g.fill()}return c}

// ---------- 工具列 ----------
const I={pencil:'<path d="M4 20l1-5L16 4l4 4L9 19z M13.5 6.5l4 4"/>',pen:'<path d="M12 21l-5-9 3-9h4l3 9z M12 21v-8"/><circle cx="12" cy="11.5" r="1.4"/>',marker:'<path d="M9 13l-3 3v4h4l3-3z M9 13l7-10 5 5-8 9z"/>',water:'<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z M9 15a3 3 0 0 0 3 3"/>',eraser:'<path d="M8 20l-5-5L14 4l7 7-9 9z M8.500 9.500l7 7 M12 20h9"/>',fill:'<path d="M4 12l8-8 7 7-8 8a2 2 0 0 1-3 0l-4-4a2 2 0 0 1 0-3z M9 3l3 3 M4.500 12h14 M20 15c1.200 1.800 1.800 2.700 1.800 3.600a1.800 1.800 0 0 1-3.600 0c0-.9.6-1.800 1.800-3.600z"/>',stamp:'<circle cx="12" cy="12" r="9"/><path d="M8 14.500c1 2 7 2 8 0 M9 9.200v.6 M15 9.200v.6"/>',ellipse:'<ellipse cx="12" cy="12" rx="9" ry="6.500" stroke-dasharray="3.500 3"/>',mirror:'<path d="M12 3v18 M9 7L3 17h6z M15 7l6 10h-6z"/>',undo:'<path d="M8 5L4 9l4 4 M4 9h10a5.500 5.500 0 0 1 0 11H9"/>',redo:'<path d="M16 5l4 4-4 4 M20 9H10a5.500 5.500 0 0 0 0 11h5"/>',layers:'<path d="M12 3l9 5-9 5-9-5z M3 12.500l9 5 9-5 M3 17l9 5 9-5"/>'};
const ico=k=>`<svg viewBox="0 0 24 24">${I[k]}</svg>`,TOOL=[['pencil','鉛筆 (1)'],['pen','代針筆 (2)'],['marker','麥克筆 (3)'],['water','水彩 (4)'],['eraser','橡皮擦 (E)'],['fill','一鍵填色 (G)'],['stamp','五官印章 (S)'],['ellipse','圓形輔助 (C)'],['mirror','左右對稱 (M)']];
for(const[k,t]of TOOL){const b=el('button',{title:t,innerHTML:ico(k)});b.setAttribute('aria-label',t);b.dataset.t=k;b.onclick=()=>{S.click();if(k==='mirror'){painter.mirror=!painter.mirror;painter.dirty=1;$('pop').hidden=true}else if(k==='stamp'){const o=painter.tool==='stamp'&&!$('pop').hidden;painter.tool='stamp';$('pop').hidden=o;if(!o)stampPop()}else{painter.tool=k;$('pop').hidden=true}syncTools()};$('brushes').append(b)}
const setCol=c=>{painter.col=c;if(painter.tool==='eraser')painter.tool='pen';if(!$('pop').hidden)stampPop();syncTools()};
PALETTE.forEach(c=>{const b=el('button',{onclick:()=>{S.click();setCol(c)}});b.style.background=c;b.dataset.c=c;b.setAttribute('aria-label','顏色 '+c);$('colors').append(b)});
{const i=el('input',{type:'color',value:'#ff8fb0',oninput:e=>setCol(e.target.value)});i.setAttribute('aria-label','自訂顏色');$('colors').append(el('label',{},i))}
for(const[k,t,f]of[['layers','圖層',()=>{const o=['auto','color','line'];painter.layer=o[(o.indexOf(painter.layer)+1)%3];toast({auto:'圖層：自動（線稿在上、上色在下）',color:'只畫在上色層',line:'只畫在線稿層'}[painter.layer])}],['undo','復原 (Ctrl+Z)',()=>painter.undo()],['redo','重做 (Ctrl+Y)',()=>painter.redo()]]){const b=el('button',{title:t,innerHTML:ico(k),onclick:()=>{k==='layers'?S.click():S.undo();f();syncTools()}});b.setAttribute('aria-label',t);b.id='a_'+k;$('acts').append(b)}
$('size').oninput=e=>{const k=sizeKey();painter.sizes[k]=k==='stamp'?+e.target.value*2.4+40:+e.target.value;painter.dirty=1;syncTools(1)};
const sizeKey=()=>painter.tool==='ellipse'||painter.tool==='fill'?'pen':painter.tool;
function syncTools(noSlider){for(const b of $('brushes').children)b.classList.toggle('on',b.dataset.t===painter.tool||b.dataset.t==='mirror'&&painter.mirror);for(const b of $('colors').children)b.classList.toggle('on',b.dataset.c===painter.col);const k=sizeKey(),v=painter.sizes[k];if(!noSlider)$('size').value=k==='stamp'?(v-40)/2.4:v;$('sizel').style.setProperty('--d',clamp((k==='stamp'?(v-40)/2.4:v)*.36,3,26)+'px');$('sizel').style.setProperty('--c',painter.tool==='eraser'?'#fff':painter.col);$('a_undo').disabled=!painter.undoS.length;$('a_redo').disabled=!painter.redoS.length;$('a_layers').classList.toggle('on',painter.layer!=='auto')}
painter.onchange=()=>{$('a_undo').disabled=!painter.undoS.length;$('a_redo').disabled=!painter.redoS.length};painter.onview=z=>$('unzoom').hidden=!z;$('look').onclick=()=>{S.click();body.classList.toggle('peek')};$('wrap').addEventListener('pointerdown',()=>body.classList.remove('peek'),true);$('unzoom').onclick=()=>painter.resetView();
let cat='eye';
function stampPop(){const nav=el('nav',{},...CATS.map(([k,t])=>el('button',{textContent:t,className:k===cat?'on':'',onclick:()=>{cat=k;S.click();stampPop()}}))),g=el('div',{className:'g'});
  STAMPS.forEach((s,i)=>{if(s.cat!==cat)return;const c=el('canvas',{width:128,height:128}),x=c.getContext('2d');x.translate(64,s.cat==='hair'?74:64);s.draw(x,s.cat==='hair'?84:92,painter.col,1);g.append(el('button',{className:i===painter.stamp?'on':'',onclick:()=>{painter.stamp=i;painter.tool='stamp';S.pop();$('pop').hidden=true;syncTools();if(!save.hint){save.hint=1;toast('點畫紙蓋上去，拖曳可以調位置')}}},c))});$('pop').replaceChildren(nav,g)}
const odone=painter.done.bind(painter);painter.done=(t,p)=>{if(t==='stamp')S.stamp();odone(t,p);if(cur)cur.lastInk=cur.el};
$('wrap').addEventListener('pointerdown',()=>{$('pop').hidden=true},true);

// ---------- 面板 ----------
let onShut=null;
function open(t,nodes,cb){$('sheet').hidden=false;$('sheet').querySelector('h2').textContent=t;$('sbody').replaceChildren(...nodes);$('sbody').scrollTop=0;onShut=cb||null}
function shut(){$('sheet').hidden=true;const f=onShut;onShut=null;f?.()}
$('close').onclick=()=>{S.click();shut()};$('sheet').addEventListener('pointerdown',e=>{if(e.target===$('sheet'))shut()});
const p=t=>el('p',{textContent:t}),h=t=>el('h3',{textContent:t});
const sw=(t,get,set)=>{const b=el('button',{className:'sw'+(get()?' on':''),onclick:()=>{set(!get());b.classList.toggle('on',get());b.setAttribute('aria-checked',get());S.click()}});b.setAttribute('role','switch');b.setAttribute('aria-label',t);b.setAttribute('aria-checked',get());return el('div',{className:'set'},el('span',{textContent:t}),b)};
const ctlSeg=()=>{const e=el('div',{className:'seg'},...[['soul','靈魂繪師','輔助全開，手指滑鼠適用'],['pro','專業繪師','筆壓、旋轉，輔助關閉']].map(([k,n,d])=>{const b=el('button',{className:save.mode===k?'on':'',onclick:()=>{S.click();setCtl(k)}},n,el('small',{textContent:d}));b.dataset.c=k;return b}));e.setAttribute('role','group');e.setAttribute('aria-label','操作模式');return e};
const setRows=()=>{const r=el('input',{type:'range',min:0,max:100,value:painter.stab*100,oninput:e=>{painter.stab=e.target.value/100}});r.setAttribute('aria-label','防手震強度');return[ctlSeg(),sw('音樂',()=>save.music,v=>{save.music=v;au.set('music',v);commit()}),sw('音效',()=>save.sfx,v=>{save.sfx=v;au.set('sfx',v);commit()}),sw('五官輔助線、吸附與放大鏡',()=>painter.assist,v=>{painter.assist=v;painter.dirty=1}),sw('景深與柔光',()=>post.on,v=>{post.on=save.dof=v;commit()}),sw('雙指可旋轉畫布',()=>!!painter.allowRotate,v=>{painter.allowRotate=v}),el('div',{className:'set'},el('span',{textContent:'防手震強度'}),r)]};
function pause(){if(paused||!['intro','draw','reveal'].includes(state))return;paused=true;if(painter.cur)painter.finish();au.suspend(true);const back=()=>{paused=false;au.suspend(false);last=performance.now()};
  open('休息一下',[p(state==='draw'?'倒數已經暫停。客人假裝沒看到你在滑手機。':'客人在原地等你。'),...setRows(),el('div',{className:'btns'},btn('重新開始','',()=>{const m=mode;shut();m.redo?(toTitle(),m.redo()):begin(m.key,m.opt)}),btn('回主畫面','',()=>{shut();toTitle()}),btn('繼續','pri',shut))],back)}
$('pause').onclick=()=>state==='result'?settings():pause();document.addEventListener('visibilitychange',()=>{if(document.hidden){if(state==='draw')pause();else au.suspend(true)}else if(!paused)au.suspend(false)});
const settings=()=>open('設定',[...setRows(),h('存檔'),p(store.persistent()?'作品與進度存在這台裝置的瀏覽器裡。清除瀏覽資料會一起消失，重要作品請記得備份。':'這個瀏覽環境不允許長期儲存，關閉頁面後作品會消失，請先下載或備份。')]);
const help=()=>open('怎麼玩',[p('客人坐下、提出要求，你在時間內把他畫出來。時間一到就強制交稿，只畫一隻眼睛也算。'),p('每天要賺到攤位費。氣走客人，招牌會裂一格；裂光或付不出來，這一輪就結束。打烊後可以買道具。'),p('畫到一半會出事：貓踩過畫紙、停電、起風、客人改變主意。'),h('賺錢的祕訣'),p('外表看不出性格。有人要像，有人要美，有人越荒謬越開心。聽他說的話猜，猜錯了就聽他罵。'),p('完成名牌上的「委託」條件會加滿意度。邊畫邊看他的臉色，他會偷看。'),p('畫得太差或太好的人都會記得你，改天再回來。'),h('照片寫生'),p('拍一張照片看著畫。點照片可以吸色；「格線」會同時出現在照片和畫紙上；「黑白」看明暗，「色塊」看大形。按眼睛可以放大照片。'),h('兩種操作'),p('靈魂繪師：防手震、五官輔助線、印章自動吸附，客人多 10 秒。'),p('專業繪師：筆壓控制粗細、關閉輔助線、雙指旋轉畫布。使用觸控筆時會忽略手掌。'),h('快捷鍵'),p('1 到 4 換筆，E 橡皮擦，G 填色，S 印章，C 圓形，M 對稱，[ ] 調整粗細，Ctrl+Z 復原，滾輪或雙指縮放，0 還原視角，Esc 暫停。'),h('評分怎麼來'),p('在你的裝置上比對輪廓、五官位置、髮量、顏色、對稱與筆觸，不會上傳你的畫。它看得懂位置與形狀，但看不懂你想表達的深意，跟客人一樣。')]);
const titles=()=>{const g=el('div',{className:'tl'},...TITLES.map(t=>{const o=save.titles.includes(t.id);return el('div',{className:o?'got':''},el('b',{textContent:t.name}),el('span',{textContent:t.desc}))}));const n=(v,t)=>el('div',{},el('b',{textContent:v}),el('small',{textContent:t})),i=level(),nx=LEVELS[i+1];open(`稱號 ${save.titles.length}/${TITLES.length}`,[el('div',{className:'num'},n(save.coins,'金幣'),n(save.count,'畫過的人'),n(save.bestDay||0,'最久撐過幾天')),p(`目前是「${LEVELS[i][1]}」${nx?`，再 ${nx[0]-save.fame} 點人氣升為「${nx[1]}」`:''}。`),g])};
async function refreshBoards(){const a=(await store.all()).filter(w=>w.strokes>0),b=[...a.filter(w=>w.fav),...a.filter(w=>!w.fav)].slice(0,8).map(w=>w.art);while(b.length<8)b.push(doodle(b.length));world.setBoards(b)}
let dl=null,native=false;if(window.claude?.use)claude.use('downloads').then(d=>dl=d).catch(()=>{});else native=true;
const canSave=()=>dl||native;
async function download(name,data){if(dl){try{await dl.save({filename:name,data});toast('已交給系統儲存')}catch(e){if(e?.code!=='declined')toast('這裡無法直接存檔，請長按圖片儲存')}return}
  const u=URL.createObjectURL(data),a=el('a',{href:u,download:name});a.click();setTimeout(()=>URL.revokeObjectURL(u),5000)}
const blobOf=async s=>{const[m,b]=s.split(','),q=atob(b),u=new Uint8Array(q.length);for(let i=0;i<q.length;i++)u[i]=q.charCodeAt(i);return new Blob([u],{type:/:(.*?);/.exec(m)[1]})};
const safe=s=>s.replace(/[^\p{L}\p{N}_-]/gu,'');
async function shareCard(w,back){toast('正在裱框……');const c=await makeCard(w),url=c.toDataURL('image/png'),n=[el('img',{className:'full',src:url,alt:'迷因分享卡'})];$('flash').classList.remove('on');void $('flash').offsetWidth;$('flash').classList.add('on');S.pop();
  if(canSave())n.push(el('div',{className:'btns'},btn('下載 PNG','pri',async()=>download(`似顏繪_${safe(w.name)}.png`,await blobOf(url)))));n.push(p('也可以長按（或右鍵）圖片直接儲存，再傳給朋友。'));open('迷因分享卡',n,back)}
async function album(){const a=await store.all();const io=el('div',{className:'btns'});if(a.length&&canSave())io.append(btn('備份全部作品','',()=>download('似顏繪相簿備份.json',new Blob([JSON.stringify({app:'dmaf',v:1,works:a})],{type:'application/json'}))));
  const f=el('input',{type:'file',accept:'.json,application/json',hidden:true,onchange:async()=>{try{const d=JSON.parse(await f.files[0].text()),ok=s=>typeof s==='string'&&/^data:image\/(png|jpeg|webp);base64,/.test(s);let n=0;if(d.app!=='dmaf')throw 0;for(const w of d.works)if(ok(w.art)&&ok(w.portrait)&&Number.isFinite(w.id)){await store.put({...w,name:String(w.name),quote:String(w.quote)});n++}toast(`匯入 ${n} 張作品`);refreshBoards();album()}catch{toast('這不是相簿備份檔')}}});io.append(btn('匯入備份','',()=>f.click()),f);
  open(`作品相簿（${a.length}）`,[a.length?el('div',{className:'grid'},...a.map(w=>el('button',{className:w.fav?'fav':'',onclick:()=>{S.click();detail(w)}},el('img',{src:w.art,alt:w.name,loading:'lazy'}),el('span',{},el('b',{textContent:w.name}),el('span',{textContent:'★'+w.stars}))))):p('還沒有作品。去傷害第一位客人吧。'),io])}
async function detail(w){let sure=0;const im=w.log?.length?await loadImg(w.art).catch(()=>null):null;const bar=[p(w.quote.startsWith('（')?w.quote:`「${w.quote}」`),w.quote2&&p(`「${w.quote2}」`),p(`${w.persona}${w.order?'，要求：'+w.order:''}`),!w.topic&&p(`滿意 ${w.sat}　相似 ${w.sim}　美化 ${w.beauty}　完成 ${w.comp}　創意 ${w.creat}　靈魂 ${w.soul}`),p(`${w.mode}，畫了 ${w.secs} 秒、${w.strokes} 筆${w.topic?'':`，酬勞 ${w.pay}、小費 ${w.tip}`}${w.title?'，獲得稱號「'+w.title+'」':''}`)].filter(Boolean);
  const del=btn('刪除','warn',async()=>{if(!sure){sure=1;del.textContent='確定刪除？';return}await store.del(w.id);refreshBoards();album()}),fav=btn(w.fav?'取消最愛':'加入最愛','',async()=>{w.fav=!w.fav;await store.put(w);fav.textContent=w.fav?'取消最愛':'加入最愛';refreshBoards()});
  const b=el('div',{className:'btns'},btn('迷因卡','teal',()=>shareCard(w)),fav);if(canSave())b.append(btn('下載原圖','',async()=>download(`作品_${safe(w.name)}.png`,await blobOf(w.art))));b.append(del,btn('回相簿','',album));open(w.name,[el('div',{className:'two'},w.topic&&!w.photo?'':el('img',{src:w.portrait,alt:w.photo?'寫生的照片':'客人原貌'}),im?studio(im,null,null,w.log):el('img',{src:w.art,alt:'玩家作品'})),...bar,b])}
// 首頁第二層：同性質的玩法收在一起
const enter=k=>{const f={practice:course,topic:()=>topic(),photo:photoMenu,relay:relayMenu}[k];if(f){S.click();f()}else begin(k)};
const GROUP={
  studio:['練習畫室','沒有客人等，畫壞了也沒人看到。',[['practice','速寫練習','從一顆蘋果開始，七關畫到真人'],['topic','抽題練習','隨機抽主角、情境和規則'],['free','自由畫室','不限時間，慢慢畫一位客人']]],
  rush:['限時快畫','手比腦快的時候，靈魂最誠實。',[['quick','街頭快畫','連續 5 位，前兩位不是人'],['soul','靈魂速寫','連續 5 位，只夠畫重點']]],
};
const T_='stroke="#3a2036" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"';
const PIC={practice:()=>document.querySelector('[data-group=studio] svg').cloneNode(true),
  topic:`<rect x="7" y="10" width="20" height="28" rx="3" transform="rotate(-12 17 24)" fill="#ffc83d" ${T_}/><rect x="20" y="9" width="21" height="29" rx="3" transform="rotate(9 30 24)" fill="#fff9ee" ${T_}/><path d="M26 19c1-4 8-3 7 1-.5 2.500-3.500 2.500-3.800 5.500M28.400 30.500v.2" fill="none" stroke="#e8503f" stroke-width="3" stroke-linecap="round"/>`,
  free:`<path d="M14 44l7-34M34 44L27 10M24 34v10" fill="none" ${T_}/><rect x="8" y="9" width="32" height="25" rx="2.500" fill="#fff9ee" ${T_}/><path d="M13 28c4-9 8-9 10-3s6 5 12-9" fill="none" stroke="#1f8a80" stroke-width="3" stroke-linecap="round"/><circle cx="15.500" cy="16" r="2.600" fill="#e8503f" stroke="none"/><path d="M5 34h38" fill="none" ${T_}/>`};
const pic=k=>{const v=PIC[k];if(!v)return el('i',{textContent:MODES[k].time});if(typeof v==='function')return v();const d=el('div');d.innerHTML=`<svg viewBox="0 0 48 48" aria-hidden="true">${v}</svg>`;return d.firstChild};
function group(k){const[t,d,l]=GROUP[k];open(t,[p(d),el('div',{className:'modes'},...l.map(([m,n,s])=>el('button',{onclick:()=>{shut();enter(m)}},pic(m),el('div',{},el('b',{textContent:n}),el('span',{textContent:s})))))])}
// 分享：一律指向公開網站；在 Claude 內或本機開啟時，改用正式網址
const SITE='https://comicpartykannon.github.io/draw-me-a-favor/';
const shareURL=()=>window.claude||location.protocol!=='https:'?SITE:location.origin+location.pathname.replace(/index\.html$/,'');
const shareText=()=>save.bestDay?`我在《畫得很好，下次別畫了》擺攤撐過 ${save.bestDay} 天，畫過 ${save.count} 位客人。換你來被罵。`:save.count?`我在《畫得很好，下次別畫了》畫了 ${save.count} 位客人，他們都說畫得很好，下次別畫了。`:'我是來畫似顏繪的，怎麼畫完才發現自己長這樣？《畫得很好，下次別畫了》';
function shareLinks(){const u=encodeURIComponent(shareURL()),t=encodeURIComponent(shareText());$('sh_fb').href='https://www.facebook.com/sharer/sharer.php?u='+u;$('sh_th').href=`https://www.threads.com/intent/post?text=${t}&url=${u}`;$('sh_x').href=`https://x.com/intent/tweet?text=${t}&url=${u}`}
$('menu').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;au.init();if(b.dataset.mode)enter(b.dataset.mode);else if(b.dataset.group){S.click();group(b.dataset.group)}else{S.click();({album,titles,help,settings})[b.dataset.open]()}});
function setCtl(m){save.mode=m;commit();painter.assist=m!=='pro';painter.stab=m==='pro'?.15:.6;painter.allowRotate=m==='pro';painter.dirty=1;for(const b of document.querySelectorAll('.seg [data-c]'))b.classList.toggle('on',b.dataset.c===m)}
$('wrap').addEventListener('pointerdown',e=>{if(e.pointerType==='pen'&&save.mode!=='pro'&&!save.penHint){save.penHint=1;commit();toast('用筆畫嗎？設定裡可以切換「專業繪師」')}},true);
addEventListener('keydown',e=>{if(e.target.matches?.('input[type=text]'))return;if(e.key==='Escape'){if(!$('sheet').hidden)shut();else if(!$('pop').hidden)$('pop').hidden=true;else pause();return}if(state!=='draw'||paused)return;const k=e.key.toLowerCase();
  if((e.ctrlKey||e.metaKey)&&(k==='z'||k==='y')){e.preventDefault();k==='y'||e.shiftKey?painter.redo():painter.undo();S.undo();syncTools();return}if(e.ctrlKey||e.metaKey||e.altKey)return;
  const m={1:'pencil',2:'pen',b:'pen',3:'marker',4:'water',e:'eraser',g:'fill',s:'stamp',c:'ellipse',m:'mirror'}[k];if(m)$('brushes').querySelector(`[data-t=${m}]`).click();if(k==='['||k===']'){const z=sizeKey();painter.sizes[z]=clamp(painter.sizes[z]*(k===']'?1.18:.85),2,z==='stamp'?420:160);painter.dirty=1;syncTools()}if(k==='0')painter.resetView()});

// 開店前就掛在展示板上的「歷年傑作」
function doodle(i){const c=document.createElement('canvas');c.width=c.height=320;const g=c.getContext('2d'),L=LOOKS[(i*5+2)%LOOKS.length],sk=L.skin,hc=L.hairC[0],r=n=>{const x=Math.sin(i*91.7+n*13.3)*999;return x-Math.floor(x)};g.fillStyle=['#fffdf6','#fdf1e0','#eef5f2','#fdeeee'][i%4];g.fillRect(0,0,320,320);g.save();g.translate(160,170);g.rotate((r(1)-.5)*.16);g.lineWidth=5;g.strokeStyle='#3a2036';g.lineJoin=g.lineCap='round';
  if(!['bald','fringe'].includes(L.hair)){g.fillStyle=hc;g.beginPath();for(let a=0;a<=20;a++){const q=Math.PI*(1.0-.12+a/20*1.24),R=(a%2?1.0:1.18)*(['spiky','afro','perm'].includes(L.hair)?1.1:1);g.lineTo(Math.cos(q)*96*R,Math.sin(q)*104*R)}g.closePath();g.fill();g.stroke()}
  g.fillStyle=sk;g.beginPath();g.ellipse(0,8,84+r(2)*14,92+r(3)*16,0,0,7);g.fill();g.stroke();if(!['bald','fringe','pomp'].includes(L.hair)){g.fillStyle=hc;g.beginPath();g.moveTo(-80,-30);g.quadraticCurveTo(0,-140,80,-30);for(let k=0;k<6;k++)g.lineTo(80-k*32,k%2?-34:-58);g.closePath();g.fill();g.stroke()}
  const o=(r(4)-.5)*26,z=[.7,1.5,1,1.9][i%4];g.save();g.translate(-36,-4+o);drawEye(g,L.eye.type,-1,21*z,{c:L.eye.c,skin:sk});g.restore();g.save();g.translate(38+r(5)*8,-4);drawEye(g,L.eye.type,1,21,{c:L.eye.c,skin:sk});g.restore();for(const s of[-1,1]){g.save();g.translate(s*38,-44+(s<0?o:0));drawBrow(g,s,44,8,r(6)-.5,'#3a2036');g.restore()}g.beginPath();g.moveTo(2,8);g.quadraticCurveTo(22+r(7)*14,34,-4,34);g.stroke();g.save();g.translate((r(8)-.5)*22,62);drawMouth(g,['laugh','wave','grit','smirk','o','happy','frown','smile'][i%8],26);g.restore();g.restore();return c.toDataURL('image/jpeg',.85)}

// ---------- 主迴圈 ----------
let last=performance.now(),acc=0,fr=0,slow=0,skip=0;
let lastDt=0;
function step(dt,real=dt){lastDt=real;
  if(!paused){clock+=dt;const due=waits.filter(w=>w.at<=clock);waits=waits.filter(w=>w.at>clock);due.forEach(w=>w.t===token?w.r():w.j('cancel'));if(state==='draw')tickClock(real);if(bubT&&clock>bubT)quiet();
    world.update(dt);followPaper();if(world.news.visible&&guest){world.news.position.set(0,.545+guest.head.position.y-.03,.50);world.news.rotation.set(-.12,0,Math.sin(clock*1.1)*.02)}if(guest){const g=guest;if(state==='draw'){peek=Math.max(0,peek-dt);const l=sstep(0,.4,peek);g.lean=l*.10;g.headGoal.set(l*.12,l*(W>H?.42:0),l*(W>H?-.12:0));const t=clock*.6;g.st.gx=peek>0?(W>H?1:0):Math.round(Math.sin(t)*1.2)/2;g.st.gy=peek>0?.8:0;if(moodT&&clock>moodT){moodT=0;if(!(cur.time&&cur.left<6)){g.expr='neutral';if(g.pose!=='read')g.pose='rest'}}if(clock>lookT){lookT=clock+.5;liveLook()}}else if(state==='intro'||state==='title'){g.headGoal.set(0,Math.sin(clock*.5)*.10,0);g.st.gx=0;g.st.gy=0;g.lean=0}if(!g.frozen||state==='title')g.update(dt)}
    for(let i=leaving.length-1;i>=0;i--){const q=leaving[i],c=q.g;q.t+=dt;c.sit=Math.max(0,c.sit-dt*4);c.walk=1;c.pose='rest';c.root.rotation.y=Math.PI/2;c.root.position.x+=dt*(q.mad?2.6:1.6);c.update(dt);if(c.root.position.x>4.5){c.dispose();leaving.splice(i,1)}}}
  camera(dt);painter.render();
}
function loop(n){requestAnimationFrame(loop);const raw=(n-last)/1000;last=n;const dt=Math.min(.05,Math.max(0,raw));if(manual)return;step(dt,Math.min(.5,Math.max(0,raw)));
  if(state==='draw'&&painter.cur&&low&&(skip^=1))return;paint3d();
  // 依實測幀時間自動調整解析度
  if(raw<.2&&!paused){acc+=raw;if(++fr===50){const a=acc/50;acc=fr=0;if(a>.0235&&(dpr>1||post.on)){slow++;if(slow>1&&dpr<=1.01&&post.on){post.on=false}if(slow>1){dpr=Math.max(1,dpr-.35);slow=0;resize()}}else slow=0;stats.ms=a*1000}}}
const DOF={title:.16,titleL:.16,intro:.40,thing:.5,draw:.72,reveal:.38,result:.45,thingDraw:.8,thingShow:.55};let dofK=.45;R.info.autoReset=false;const perf={drawCalls:0,triangles:0};function paint3d(){R.info.reset();dofK+=((DOF[shot]??.8)-dofK)*.08;post.render(scene,cam,C.p.distanceTo(C.a),dofK);perf.drawCalls=R.info.render.calls;perf.triangles=R.info.render.triangles}
let manual=false;const stats={ms:0};
async function boot(){
  resize();await store.open();setCtl(save.mode||(coarse?'soul':'soul'));au.set('music',save.music);au.set('sfx',save.sfx);refreshBoards();
  try{await Promise.race([document.fonts.load('78px Huninn','似顏繪不像用錢太也負責'),new Promise(r=>setTimeout(r,2500))])}catch{}world.drawSign();
  poser();world.setTime(.95);camera(9);step(.016);R.compile(scene,cam);R.render(scene,cam);setState('title');$('load').hidden=true;$('menu').hidden=false;stat();last=performance.now();requestAnimationFrame(loop);
}
// 測試用介面（不影響遊玩）
window.__game={perf:()=>({...perf}),shareText,shareURL,photo,photoCrop,photoMenu,act:k=>{setState('reveal');shot='reveal';cancel();guest.expr={tear:'angry',storm:'angry',stone:'shock',slump:'sad',laugh:'laugh',spin:'love',hug:'shy'}[k];world.paper.visible=true;run(()=>act(k,{sat:50}))},get s(){return{state,cur,day,save,mode,paused,stats,info:R.info.render}},painter,world,step:(sec,d=1/30)=>{for(let t=0;t<sec;t+=d)step(d)},render:()=>{dofK=DOF[shot]??.8;paint3d()},manual:v=>manual=v,force:o=>Object.assign(cur,o),get guest(){return guest},snapshot,begin,topicGo,relayStart,course,relayMenu,get relay(){return relay},analyse,LOOKS,Character};
boot();
