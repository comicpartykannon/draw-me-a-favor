// 黃昏的歐式廣場。靜態物件全部合併，動態物件少量獨立
import * as THREE from 'three';
import {RIM,V,C,T,Builder,grid,lock,rbox,lathe,ball,cyl,blob,toonMat,outlineMat,gradientMap,lerp,clamp,sstep,rnd,pick,seeded} from './geo.js';
import {Character,randomLook} from './character.js';
const PI=Math.PI;
// 時段：0 午後、1 黃昏、2 夜晚
const SKY=[
  {top:'#6fb7d6',mid:'#bfe0d8',low:'#ffe3b0',sun:'#fff0c8',si:3.3,sky:'#e6f3f5',gnd:'#d0a088',hi:2.35,fog:'#f3dcb8',win:.15,sp:[-5,7,5]},
  {top:'#5a6fae',mid:'#ee9a86',low:'#ffcf87',sun:'#ffc98a',si:3.1,sky:'#ffdcd2',gnd:'#a06a90',hi:1.95,fog:'#f2b08c',win:.75,sp:[-6,4.6,4.5]},
  {top:'#1c2350',mid:'#3d3a78',low:'#8a5f93',sun:'#ffc27a',si:2.1,sky:'#9a9ee0',gnd:'#4a3a6a',hi:1.5,fog:'#4b4480',win:1.25,sp:[-3,5,5]},
];
export class World{
  constructor(scene,low){
    this.scene=scene;this.low=low;this.g=new THREE.Group();scene.add(this.g);this.t=0;this.sway=[];
    this.sun=new THREE.DirectionalLight('#fff',2);this.sun.castShadow=true;const sm=low?1024:2048;this.sun.shadow.mapSize.set(sm,sm);
    Object.assign(this.sun.shadow.camera,{left:-7,right:7,top:7,bottom:-5,near:1,far:26});this.sun.shadow.bias=-.0006;this.sun.shadow.normalBias=.03;this.sun.shadow.radius=4;
    this.hemi=new THREE.HemisphereLight('#fff','#888',1.4);this.pt=[new THREE.PointLight('#ffb25a',0,7,1.7),new THREE.PointLight('#ff9a5a',0,6,1.7)];this.pt[0].position.set(-1.7,2.2,1.0);this.pt[1].position.set(1.7,1.9,-.9);scene.add(this.sun,this.sun.target,this.hemi,...this.pt);scene.fog=new THREE.Fog('#fff',9,34);
    this.env=new THREE.MeshLambertMaterial({vertexColors:true});
    this.sky();this.ground();this.town();this.fountain();this.props();this.trees();this.stall();this.lights();this.people();this.critters();this.setTime(0);
  }
  add(b,mat=this.env,parent=this.g){const m=b.mesh(mat);parent.add(m);return m}
  sky(){
    this.skyU={a:{value:C('#fff')},b:{value:C('#fff')},c:{value:C('#fff')},t:{value:0},night:{value:0}};
    const m=new THREE.Mesh(new THREE.SphereGeometry(60,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:this.skyU,
      vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec3 p;uniform vec3 a,b,c;uniform float t,night;
      float h(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);}
      float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float f(vec2 q){return n(q)*.55+n(q*2.1)*.28+n(q*4.3)*.17;}
      void main(){vec3 d=normalize(p);float y=max(d.y,0.);vec3 col=mix(c,b,smoothstep(.0,.26,y));col=mix(col,a,smoothstep(.2,.75,y));
      vec2 q=d.xz/(d.y+.22)*1.7+vec2(t*.012,0.);float k=f(q*vec2(1.,1.9));float cl=smoothstep(.50,.62,k);float li=smoothstep(.50,.80,k);
      vec3 cc=mix(mix(c,vec3(1.),.45),mix(b,a,.35),li*.8);col=mix(col,cc,cl*.75*smoothstep(.03,.2,y)*(1.-night*.6));
      vec2 s=floor(d.xz/(d.y+.3)*90.);float st=step(.9965,h(s))*night*smoothstep(.1,.4,y)*(.6+.4*sin(t*3.+h(s+3.)*40.));col+=st*vec3(1.,.95,.8);
      gl_FragColor=vec4(col,1.);\n#include <colorspace_fragment>\n}`}));
    m.renderOrder=-10;this.g.add(m);
  }
  ground(){
    // 扇形鋪石路面
    const S=1024,cv=document.createElement('canvas');cv.width=cv.height=S;const g=cv.getContext('2d'),r=seeded(7);
    g.fillStyle='#8d7078';g.fillRect(0,0,S,S);const R=S/4;
    const stone=(x,y,w,h,a)=>{const k=r();g.save();g.translate(x,y);g.rotate(a);const cs=['#d9bfae','#cfae9f','#c9a99f','#e2cbb4','#bfa0a0','#d4b6a0'];g.fillStyle=cs[r()*6|0];g.beginPath();g.roundRect(-w/2,-h/2,w,h,Math.min(w,h)*.32);g.fill();g.fillStyle='rgba(255,240,215,.28)';g.beginPath();g.roundRect(-w/2+2,-h/2+2,w*.75,h*.42,h*.2);g.fill();g.fillStyle=`rgba(90,50,80,${.05+k*.14})`;g.beginPath();g.roundRect(-w/2,h*.12,w,h*.38,h*.2);g.fill();g.restore()};
    for(let row=9;row>=-1;row--)for(let c=-1;c<=4;c++){const cx=c*R+(row&1?R/2:0),cy=row*R/2;
      g.save();g.beginPath();g.arc(cx,cy,R*.52,PI,PI*2);g.lineTo(cx+R*.52,cy+4);g.lineTo(cx-R*.52,cy+4);g.clip();g.fillStyle='#8d7078';g.fillRect(cx-R,cy-R,R*2,R*2);
      for(let k=0;k<6;k++){const rad=R*(.49-.078*k),n=Math.max(2,Math.round(PI*rad/(R*.088)));for(let i=0;i<n;i++){const a=PI+(i+.5)/n*PI;stone(cx+Math.cos(a)*rad,cy+Math.sin(a)*rad,PI*rad/n-3,R*.07,a+PI/2)}}g.restore()}
    const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(14,14);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
    const m=new THREE.Mesh(new THREE.CircleGeometry(36,48),new THREE.MeshLambertMaterial({map:t}));m.rotation.x=-PI/2;m.receiveShadow=true;this.g.add(m);
  }
  house(b,gl,o){
    const {x,z,ry=0,w,h,wall,roof,shut,floors=3,shop,seed=1}=o,r=seeded(seed*991),M=T(x,0,z,0,ry),at=(px,py,pz,...a)=>M.clone().multiply(T(px,py,pz,...a)),d=2.4;
    const wd='#'+C(wall).lerp(C('#a0607a'),.38).getHexString(),trim='#fff1dc',box=(W,H,D,c,px,py,pz,c2,...a)=>b.add(rbox(W,H,D,Math.min(.03,W*.2,H*.2,D*.2)),{c,c2},at(px,py,pz,...a));
    b.add(new THREE.BoxGeometry(w,h,d,6,8,1),{c:wall,c2:wd,paint:(p,n,c)=>{c.multiplyScalar(.96+r()*.07)}},at(0,h/2,-d/2));
    box(w+.06,.34,.1,'#c9a596',0,.17,0,'#8e6a78');box(w+.16,.12,.24,trim,0,h-.04,0);box(w+.1,.07,.16,trim,0,1.55,0);
    for(const s of[-1,1])for(let i=0;i<h/.36-1;i++)box(i%2?.2:.3,.2,.07,'#f3dcc3',s*(w/2-(i%2?.08:.13)),.42+i*.36,.01);
    // 屋頂瓦列
    const rh=w*.42+r()*.25,ov=.22,n=9;b.add(new THREE.ConeGeometry(1,1,4,1),{c:wd},at(0,h+.02,-d/2,0,PI/4,0,.1,.1,.1));
    const sh=new THREE.Shape();sh.moveTo(-w/2,0);sh.lineTo(w/2,0);sh.lineTo(0,rh);sh.closePath();b.add(new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false}),{c:wall,c2:wd},at(0,h,-d));
    const sl=Math.hypot(w/2+ov,rh*(1+ov*2/w)),an=Math.atan2(rh,w/2),rd='#'+C(roof).lerp(C('#4a2350'),.4).getHexString();
    for(const s of[-1,1])for(let i=0;i<n;i++){const q=(i+.5)/n*sl,k=.0;const px=s*(w/2+ov-Math.cos(an)*q),py=h-ov*Math.tan(an)+Math.sin(an)*q+.07;
      b.add(rbox(sl/n*1.25,.07,d+.36,.02),{c:roof,paint:(p,nn,c)=>c.lerp(C(rd),(i%2?.12:0)+r()*.22)},at(px,py,-d/2+.02,0,0,-s*an+s*.05))}
    box(.14,.14,d+.42,roof,0,h+rh+.09,-d/2+.02,rd);
    box(.32,.8,.32,'#c98a78',w*.26,h+rh*.75,-d*.55,'#8e5a6a');box(.4,.1,.4,trim,w*.26,h+rh*.75+.42,-d*.55);
    const win=(px,py,ww=.52,hh=.8,fl)=>{
      box(ww+.16,hh+.16,.07,trim,px,py,.01);gl.add(new THREE.PlaneGeometry(ww,hh,1,3),{c:'#ffd58a',c2:'#ff9d5a'},at(px,py,.05));
      box(.035,hh,.03,trim,px,py,.06);box(ww,.035,.03,trim,px,py+hh*.12,.06);box(ww+.24,.07,.16,trim,px,py-hh/2-.09,.05);
      for(const s of[-1,1]){const q=px+s*(ww/2+.2);box(.25,hh+.06,.05,shut,q,py,.035,'#'+C(shut).lerp(C('#3a2350'),.3).getHexString());for(let i=0;i<6;i++)box(.19,.025,.02,'#'+C(shut).lerp(C('#fff'),.22).getHexString(),q,py-hh*.38+i*hh*.15,.065)}
      if(fl){box(ww+.18,.14,.17,'#a8604a',px,py-hh/2+.0,.16,'#7a3f48');for(let i=0;i<7;i++){b.add(blob(.075,i+seed,.2,1),{c:'#7fae5a',c2:'#3f7560'},at(px-ww/2+i*ww/6,py-hh/2+.1,.18));if(i%2)b.add(blob(.05,i,.2,1),{c:pick(['#ff7a8a','#ffd35c','#fff0ea','#f26a5c'])},at(px-ww/2+i*ww/6,py-hh/2+.17,.22))}}};
    const cols=w>2.9?3:2,fh=(h-1.75)/(floors-1);
    for(let f=0;f<floors-1;f++)for(let c=0;c<cols;c++)win((c-(cols-1)/2)*(w/cols),1.75+fh*(f+.52),.46,Math.min(.82,fh*.62),r()>.45);
    b.add(new THREE.CylinderGeometry(.2,.2,.08,20),{c:trim},at(0,h+rh*.42,.02,PI/2));gl.add(new THREE.CircleGeometry(.14,20),{c:'#ffd58a'},at(0,h+rh*.42,.07));
    if(shop){
      box(w*.86,1.25,.1,shop,0,.78,.03,'#'+C(shop).lerp(C('#3a2350'),.35).getHexString());gl.add(new THREE.PlaneGeometry(w*.42,.8),{c:'#ffe0a0',c2:'#ffab66'},at(-w*.17,.86,.095));box(.04,.8,.03,trim,-w*.17,.86,.11);
      gl.add(new THREE.PlaneGeometry(w*.18,.66),{c:'#ffe0a0',c2:'#ffab66'},at(w*.25,.95,.095));box(w*.24,1.12,.03,'#'+C(shop).lerp(C('#fff'),.15).getHexString(),w*.25,.72,.075);b.add(ball(.035),{c:'#ffd24a'},at(w*.16,.7,.12));
      const N=Math.round(w*.9/.2);for(let i=0;i<N;i++){const px=(i-(N-1)/2)*.2,c=i%2?'#fff6e6':shop;b.add(rbox(.2,.035,.86,.012),{c},at(px,1.55,.44,.42));b.add(new THREE.CylinderGeometry(.1,.1,.035,14),{c,c2:'#'+C(c).lerp(C('#7a3a60'),.2).getHexString()},at(px,1.36,.84,PI/2))}
    }else{b.add(rbox(.8,1.35,.08,.03),{c:shut,c2:'#3a2a4a'},at(0,.68,.03));box(.96,.14,.18,trim,0,1.42,.05);for(let i=0;i<4;i++)box(.28,.24,.03,'#'+C(shut).lerp(C('#fff'),.2).getHexString(),(i%2-.5)*.36,.42+(i>>1)*.46,.08);b.add(ball(.035),{c:'#ffd24a'},at(.3,.68,.11));if(cols>2)for(const s of[-1,1])win(s*w*.34,.95,.42,.62)}
  }
  town(){
    const b=new Builder(),gl=new Builder();
    [{x:-9.3,z:-4.5,ry:1.05,w:3.2,h:4.2,wall:'#f2c9a0',roof:'#c65a4a',shut:'#3f8f86',shop:'#2f7f78',seed:1},
     {x:-7.2,z:-8.0,ry:.55,w:2.7,h:5.0,wall:'#f5e2bd',roof:'#b34a4a',shut:'#5a7fb5',floors:4,seed:2},
     {x:-4.4,z:-9.7,ry:.22,w:2.9,h:4.1,wall:'#ec9f8a',roof:'#8f4a5e',shut:'#fff0d8',shop:'#d9504a',seed:3},
     {x:-1.4,z:-10.4,ry:.03,w:2.6,h:4.9,wall:'#a9cbb8',roof:'#cf6a4c',shut:'#c8574a',floors:4,seed:4},
     {x:1.5,z:-10.4,ry:-.03,w:2.9,h:4.3,wall:'#f7d98f',roof:'#a8485a',shut:'#4a7f6a',shop:'#e08a3a',seed:5},
     {x:4.4,z:-9.7,ry:-.22,w:2.6,h:5.2,wall:'#e9b5b0',roof:'#7f4a68',shut:'#6a5a9a',floors:4,seed:6},
     {x:7.2,z:-8.0,ry:-.55,w:3.0,h:4.2,wall:'#cfdcc0',roof:'#cc5a48',shut:'#b5604a',shop:'#4a6fae',seed:7},
     {x:9.3,z:-4.5,ry:-1.05,w:3.0,h:4.8,wall:'#f0b98a',roof:'#a04a55',shut:'#3f7f8a',floors:4,seed:8}].forEach(o=>this.house(b,gl,o));
    // 教堂鐘樓與遠景
    b.add(rbox(2,9,2,.05),{c:'#e8c8b8',c2:'#b88a98'},T(-2.6,4.5,-16));b.add(rbox(2.3,.25,2.3,.05),{c:'#fff1dc'},T(-2.6,8.9,-16));b.add(rbox(1.7,1.6,1.7,.05),{c:'#e8c8b8'},T(-2.6,9.7,-16));
    b.add(new THREE.ConeGeometry(1.5,3.4,8),{c:'#5f8f92',c2:'#3f5f7a'},T(-2.6,12.2,-16));b.add(ball(.16),{c:'#ffd24a'},T(-2.6,14,-16));
    b.add(cyl(.62,.62,.1,28),{c:'#fff6e6'},T(-2.6,7.6,-14.97,PI/2));b.add(rbox(.07,.45,.04,.01),{c:'#3a2036'},T(-2.6,7.78,-14.88));b.add(rbox(.07,.34,.04,.01),{c:'#3a2036'},T(-2.47,7.55,-14.88,0,0,-1.9));
    b.add(lathe([[3.1,0],[3,1.2],[2.4,2.5],[1.2,3.4],[.3,3.7],[0,3.8]].reverse().reverse(),28),{c:'#7fa89a',c2:'#5f7f8a'},T(8,6.2,-18));b.add(cyl(3,3.1,6.4,28),{c:'#e0bfb2',c2:'#a88098'},T(8,3.2,-18));
    this.add(b).castShadow=false; // 房屋的影子落在鏡頭外，不必再畫一次
    
    this.winMat=new THREE.MeshBasicMaterial({vertexColors:true});this.winMesh=gl.mesh(this.winMat);this.winMesh.castShadow=false;this.g.add(this.winMesh);
  }
  fountain(){
    const b=new Builder(),F=V(2.9,0,-5.2);this.F=F;const st={c:'#f0dccb',c2:'#a8879a'};
    b.add(lathe([[0,0],[1.55,0],[1.6,.1],[1.45,.16],[1.42,.42],[1.55,.48],[1.55,.56],[1.36,.56],[1.34,.3],[0,.28]],48),st,T(F.x,0,F.z));
    b.add(lathe([[0,.2],[.34,.25],[.2,.5],[.15,.9],[.24,1.05],[.78,1.22],[.84,1.32],[.74,1.34],[.3,1.2],[.0,1.2]],36),st,T(F.x,0,F.z));
    b.add(lathe([[0,1.1],[.14,1.2],[.1,1.6],[.16,1.7],[.42,1.8],[.46,1.88],[.38,1.88],[0,1.8]],28),st,T(F.x,0,F.z));b.add(ball(.11),st,T(F.x,1.98,F.z));this.add(b);
    this.watU={t:{value:0},l:{value:C('#fff')}};
    const wm=new THREE.ShaderMaterial({uniforms:this.watU,vertexShader:'varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec2 u;uniform float t;uniform vec3 l;void main(){float r=length(u);float w=sin(r*26.-t*5.)*.5+.5;float c=sin(u.x*14.+t*1.3+sin(u.y*11.-t))*sin(u.y*13.-t*1.1+sin(u.x*9.+t));vec3 k=mix(vec3(.17,.46,.52),vec3(.42,.76,.74),smoothstep(-.3,.9,c));k=mix(k,l,smoothstep(.86,1.,w)*.45+smoothstep(.62,.9,c)*.5);gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}`});
    for(const[r,y]of[[1.38,.46],[.76,1.29],[.39,1.86]]){const m=new THREE.Mesh(new THREE.CircleGeometry(r,40),wm);m.rotation.x=-PI/2;m.position.set(F.x,y,F.z);this.g.add(m)}
    const N=this.low?160:300;this.dropN=N;this.drop=new Float32Array(N*3);this.dropD=[...Array(N)].map((_,i)=>({a:rnd(PI*2),p:rnd(1),k:i%3}));
    const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(this.drop,3));
    this.dropM=new THREE.Points(dg,new THREE.PointsMaterial({color:'#e8fbff',size:.045,map:this.dot(),transparent:true,depthWrite:false,opacity:.9}));this.dropM.frustumCulled=false;this.g.add(this.dropM);
  }
  dot(){if(!this._dot){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.35,'rgba(255,255,255,.65)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64);this._dot=new THREE.CanvasTexture(c)}return this._dot}
  props(){
    const b=new Builder();
    // 咖啡座
    const table=(x,z,col)=>{b.add(cyl(.42,.42,.045,28),{c:'#fff3df'},T(x,.72,z));b.add(cyl(.03,.04,.7,8),{c:'#4a3a4f'},T(x,.36,z));b.add(lathe([[0,0],[.26,0],[.22,.03],[.03,.06],[0,.06]],16),{c:'#4a3a4f'},T(x,0,z));
      b.add(cyl(.055,.04,.08,12),{c:'#fff'},T(x-.12,.785,z+.1));b.add(cyl(.047,.047,.01,12),{c:'#6b3a2a'},T(x-.12,.822,z+.1));b.add(cyl(.09,.07,.015,14),{c:'#ffe3c4'},T(x-.12,.75,z+.1));b.add(blob(.07,2,.1,1),{c:'#f0b060',c2:'#b5683a'},T(x+.14,.78,z-.02,0,0,0,1.2,.7,1));
      for(const a of[.6,2.6,4.5]){const cx=x+Math.cos(a)*.78,cz=z+Math.sin(a)*.78;b.add(cyl(.2,.2,.045,18),{c:col},T(cx,.46,cz));for(let k=0;k<4;k++){const q=k*PI/2+a;b.add(cyl(.014,.018,.46,6),{c:'#6b4a4a'},T(cx+Math.cos(q)*.14,.23,cz+Math.sin(q)*.14))}
        b.add(new THREE.TorusGeometry(.19,.018,6,18,PI),{c:'#6b4a4a'},T(cx+Math.cos(a)*.17,.5,cz+Math.sin(a)*.17,0,-a+PI/2,0,1,1.9,1))}
      const p=new THREE.Group(),pb=new Builder();pb.add(cyl(.025,.025,2.2,8),{c:'#8a5f4a'},T(0,1.1,0));
      const R=1.15,N=8;for(let i=0;i<N;i++){const c=i%2?'#fff5e4':col,a0=i/N*PI*2,a1=(i+1)/N*PI*2;pb.add(grid(4,6,(u,v,o)=>{const a=lerp(a0,a1,u),q=1-v,sag=1-.09*Math.sin(u*PI)*q;o.set(Math.cos(a)*R*q*sag,2.28-Math.pow(q,1.5)*.5+.0,-Math.sin(a)*R*q*sag)},false),{c,c2:'#'+C(c).lerp(C('#8a3a60'),.22).getHexString()});
        pb.add(grid(4,1,(u,v,o)=>{const a=lerp(a0,a1,u),sag=1-.09*Math.sin(u*PI);o.set(Math.cos(a)*R*sag,1.78-(1-v)*(.13+.05*Math.sin(u*PI)),-Math.sin(a)*R*sag)},false),{c:'#'+C(c).lerp(C('#8a3a60'),.12).getHexString()})}
      pb.add(ball(.05),{c:'#ffd24a'},T(0,2.31,0));this.dbl||(this.dbl=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));const m=pb.mesh(this.dbl);p.add(m);p.position.set(x,0,z);this.g.add(p);this.sway.push([p,rnd(9),.018])};
    table(-3.7,-4.9,'#e2574c');table(-5.7,-3.1,'#2f9e93');table(-1.6,-7.3,'#e9a23a');table(6.4,-4.6,'#4a7fc0');
    // 花盆與長椅
    const pot=(x,z,s,cs)=>{b.add(lathe([[0,0],[.16,0],[.22,.3],[.25,.32],[.25,.38],[.2,.38],[0,.34]],18),{c:'#d07a58',c2:'#94485a'},T(x,0,z,0,0,0,s));for(let i=0;i<9;i++){const a=i*2.4,q=.05+.018*i;b.add(blob(.13,i,.2,1),{c:'#86b35c',c2:'#3f7560'},T(x+Math.cos(a)*q*s,(.45+(i%3)*.07)*s,z+Math.sin(a)*q*s,0,0,0,s))}for(let i=0;i<11;i++){const a=i*2.1;b.add(blob(.055,i,.15,1),{c:cs[i%cs.length]},T(x+Math.cos(a)*.19*s,(.52+(i%4)*.06)*s,z+Math.sin(a)*.19*s,0,0,0,s))}};
    pot(-2.2,-1.6,1,['#ff8fa8','#fff0ea']);pot(2.5,-1.9,1.15,['#ffd35c','#ff8a4a']);pot(-6.6,-5.4,1.4,['#fff','#c9a0ff']);pot(5.1,-6.8,1.4,['#ff7a7a','#ffd35c']);pot(.4,-8.6,1.4,['#ff8fa8','#fff']);
    for(const[x,z,ry]of[[4.9,-2.6,-.9]]){const M=(...a)=>T(x,0,z,0,ry).multiply(T(...a));for(let i=0;i<4;i++)b.add(rbox(1.5,.04,.1,.012),{c:'#c98a58',c2:'#9a5f4a'},M(0,.45,-.18+i*.12));for(let i=0;i<3;i++)b.add(rbox(1.5,.1,.035,.012),{c:'#c98a58',c2:'#9a5f4a'},M(0,.62+i*.14,-.26-i*.03));for(const s of[-1,1]){b.add(rbox(.05,.45,.45,.015),{c:'#3f3a50'},M(s*.65,.22,0));b.add(rbox(.05,.5,.05,.015),{c:'#3f3a50'},M(s*.65,.7,-.28))}}
    this.add(b);
  }
  trees(){
    const mat=new THREE.MeshLambertMaterial({vertexColors:true});this.wind={value:0};
    mat.onBeforeCompile=s=>{s.uniforms.wt=this.wind;s.vertexShader='uniform float wt;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;float wk=max(0.,position.y-1.4)*.02;transformed.x+=sin(wt*1.3+position.x*1.7+position.y)*wk;transformed.z+=cos(wt*1.1+position.z*2.)*wk*.7;')};
    const b=new Builder(),tr=new Builder(),r=seeded(21);
    for(const[x,z,s,pal]of[[-4.9,-7.4,1.05,0],[5.9,-7.2,1.1,1],[-8,-1.6,1.25,1],[7.8,-1.2,1.2,0],[.1,-8.9,.8,1]]){
      const g=pal?['#f2b04a','#c9643f']:['#9dbb5c','#4a7f64'];tr.add(lathe([[0,0],[.19,0],[.12,.4],[.1,1.6],[.0,2]],10),{c:'#9a6a55',c2:'#6a4050'},T(x,0,z,0,0,0,s));tr.add(new THREE.TorusGeometry(.5,.06,6,28),{c:'#d8bcae'},T(x,.03,z,PI/2,0,0,s));
      for(let i=0;i<15;i++){const a=r()*7,q=r()*.75,y=1.75+r()*1.35,k=(1-Math.abs(y-2.3)*.42)*(.42+r()*.24);b.add(blob(k,i*3+x,.22,2),{c:g[0],c2:g[1],paint:(p,n,c)=>{if(n.y>.5)c.lerp(C('#fff0a8'),.22*r()+.1);c.offsetHSL(0,0,(r()-.5)*.035)}},T(x+Math.cos(a)*q*s,y*s,z+Math.sin(a)*q*s,0,0,0,s))}}
    this.add(tr);this.add(b,mat);
  }
  stall(){
    // 客人坐的凳子、繪師的作品展示板、筆筒桌
    const b=new Builder(),wood={c:'#c98a5a',c2:'#8a5248'};
    b.add(cyl(.24,.24,.06,28),{c:'#e2574c',c2:'#a83a48'},T(0,.50,-.02));b.add(cyl(.25,.25,.03,28),wood,T(0,.455,-.02));
    for(let i=0;i<4;i++){const a=PI/4+i*PI/2;b.add(cyl(.02,.028,.46,8),wood,T(Math.cos(a)*.19,.23,Math.sin(a)*.19-.02,Math.sin(a)*.18,0,-Math.cos(a)*.18))}b.add(new THREE.TorusGeometry(.19,.012,6,24),wood,T(0,.2,-.02,PI/2));
    // 地毯
    b.add(cyl(1.0,1.0,.015,48),{c:'#3f8f86',paint:(p,n,c)=>{}},T(0,.008,.05));b.add(new THREE.RingGeometry(.80,.88,48),{c:'#ffe0a8'},T(0,.018,.05,-PI/2));b.add(new THREE.RingGeometry(.93,1,48),{c:'#e2574c'},T(0,.018,.05,-PI/2));
    this.boards=[];
    for(const[x,z,ry]of[[-1.5,-1.5,.42],[1.62,-1.55,-.42]]){const M=(...a)=>T(x,0,z,0,ry,0,.86).multiply(T(...a));
      for(const s of[-1,1]){b.add(rbox(.06,2.0,.06,.015),wood,M(s*.62,1.0,-.03,-.05));b.add(rbox(.05,1.9,.05,.015),wood,M(s*.62,.92,-.36,.2))}
      b.add(rbox(1.3,1.42,.04,.02),{c:'#f3dcb6',c2:'#d9ae8e'},M(0,1.17,0,-.05));for(const y of[.45,1.89])b.add(rbox(1.38,.07,.07,.02),wood,M(0,y,.01));
      for(let i=0;i<4;i++){const px=(i%2-.5)*.62,py=1.50-(i>>1)*.66;const q=M(px,py,.035,-.05,0,(i*37%5-2)*.022);b.add(rbox(.53,.56,.015,.006),{c:'#fffaf0'},q);b.add(rbox(.05,.09,.03,.008),{c:['#e2574c','#ffc23d','#2f9e93','#8c5ac8'][i]},q.clone().multiply(T(0,.28,.012)));
        const m=new THREE.Mesh(new THREE.PlaneGeometry(.47,.47),new THREE.MeshLambertMaterial({color:'#fff'}));m.applyMatrix4(q.clone().multiply(T(0,-.015,.0095)));m.receiveShadow=true;this.g.add(m);this.boards.push(m)}}
    // 工具桌
    const X=1.12,Z=.62;b.add(rbox(.62,.05,.46,.015),wood,T(X,.62,Z,0,-.3));for(const[i,k]of[[-1,-1],[1,-1],[-1,1],[1,1]])b.add(cyl(.02,.025,.6,8),wood,T(X+i*.25,.3,Z+k*.16));
    const jar=(x,z,c)=>{b.add(lathe([[0,.645],[.055,.645],[.065,.66],[.062,.80],[.052,.80],[0,.72]],18),{c,c2:'#5a3a5a'},T(x,0,z));for(let i=0;i<6;i++){const a=i*1.05,t=.16;b.add(cyl(.006,.007,.24,6),{c:['#e2574c','#ffc23d','#2f9e93','#8a5a48','#4a7fc0','#fff1dc'][i]},T(x+Math.cos(a)*.03,.85,z+Math.sin(a)*.03,Math.sin(a)*t,0,-Math.cos(a)*t));b.add(ball(.013,8,6),{c:'#4a2f3a'},T(x+Math.cos(a)*.052,.975,z+Math.sin(a)*.052,0,0,0,1,1.9,1))}};
    jar(X-.16,Z-.08,'#8fc9c4');jar(X-.02,Z-.13,'#ffb59a');b.add(blob(.15,3,.05,2),{c:'#e0a870'},T(X+.10,.66,Z+.04,0,0,0,1.2,.09,.85));['#e23f3f','#ffd24a','#58a9e0','#5cb85a','#fff','#8c5ac8'].forEach((c,i)=>{const a=i*1.05;b.add(ball(.024,10,6),{c},T(X+.10+Math.cos(a)*.11,.674,Z+.04+Math.sin(a)*.07,0,0,0,1,.45,1))});
    this.add(b);
    // 招牌
    const c=document.createElement('canvas');c.width=512;c.height=256;this.signCv=c;this.signTex=new THREE.CanvasTexture(c);this.signTex.colorSpace=THREE.SRGBColorSpace;this.drawSign();
    const sb=new Builder();sb.add(rbox(.62,.80,.035,.015),wood,T(-1.12,.42,.55,-.22,.35));sb.add(rbox(.6,.78,.03,.015),wood,T(-1.17,.40,.40,.22,.35));this.add(sb);const sm=new THREE.Mesh(new THREE.PlaneGeometry(.53,.265*1.9),new THREE.MeshLambertMaterial({map:this.signTex}));sm.applyMatrix4(T(-1.12,.42,.55,-.22,.35).multiply(T(0,.05,.0225)));sm.receiveShadow=true;this.g.add(sm);
    // 紙
    this.artTex=null;this.paper=new THREE.Group();const pg=rbox(.46,.46,.012,.004);const pb=new Builder();pb.add(pg,{c:'#f6e8d2'});this.paper.add(pb.mesh(new THREE.MeshLambertMaterial({vertexColors:true,emissive:'#7a6350'})));
    this.art=new THREE.Mesh(new THREE.PlaneGeometry(.44,.44),new THREE.MeshBasicMaterial({color:'#fffdf6'}));this.art.position.z=.0075;this.paper.add(this.art);this.paper.visible=false;this.g.add(this.paper);this.buildProps();
  }
  // 報紙與撕成兩半的畫
  buildProps(){const c=document.createElement('canvas');c.width=640;c.height=460;const g=c.getContext('2d');g.fillStyle='#f3ead6';g.fillRect(0,0,640,460);g.fillStyle='#33262e';g.textAlign='center';const f='"Noto Sans CJK TC","PingFang TC","Microsoft JhengHei",sans-serif';g.font='700 62px '+f;g.fillText('廣場日報',320,72);g.fillRect(24,92,592,5);g.font='700 44px '+f;g.fillText('街頭畫師又得罪人了',320,152);g.fillStyle='#b9a89c';g.fillRect(30,180,250,170);g.fillStyle='#8a7a78';g.beginPath();g.arc(155,255,48,0,7);g.fill();g.fillRect(100,300,110,50);g.fillStyle='#a89a94';for(let i=0;i<11;i++)g.fillRect(304,184+i*23,(i%4===3?200:306),9);for(let i=0;i<4;i++)g.fillRect(30,372+i*20,250-(i%2)*40,8);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;this.news=new THREE.Mesh(new THREE.PlaneGeometry(.76,.55),new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide}));this.news.visible=false;this.g.add(this.news);
    this.half=[-1,1].map(s=>{const sh=new THREE.Shape(),w=.22;sh.moveTo(s*w,-w);for(let i=0;i<=10;i++)sh.lineTo((i%2?.018:-.014)+(i%3)*.006,-w+i/10*w*2);sh.lineTo(s*w,w);sh.closePath();const q=new THREE.ShapeGeometry(sh),P=q.attributes.position,uv=[];for(let i=0;i<P.count;i++)uv.push(P.getX(i)/.44+.5,P.getY(i)/.44+.5);q.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));q.translate(-s*w*.55,0,0);const m=new THREE.Mesh(q,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));m.visible=false;this.g.add(m);return m})}
  drawSign(){const c=this.signCv,g=c.getContext('2d');g.fillStyle='#33413f';g.fillRect(0,0,512,256);g.fillStyle='rgba(255,255,255,.05)';for(let i=0;i<40;i++)g.fillRect(Math.random()*512,Math.random()*256,120,3);
    g.textAlign='center';g.fillStyle='#fff6e0';g.font='700 78px Huninn,"Noto Sans CJK TC","PingFang TC",sans-serif';g.fillText('似顏繪',256,96);g.fillStyle='#ffd24a';g.font='400 38px Huninn,"Noto Sans CJK TC","PingFang TC",sans-serif';g.fillText('不像不用錢',256,158);g.fillStyle='#ff9d8a';g.fillText('太像也不負責',256,214);this.signTex.needsUpdate=true}
  setBoards(images){this.boards.forEach((m,i)=>{const im=images[i];if(m.userData.src===im)return;m.userData.src=im;m.material.map?.dispose();if(!im){m.material.map=null;m.material.color.set(['#ffe9d0','#e4f0e6','#fbe0dc','#e6e4f4'][i%4]);m.material.needsUpdate=true;return}
      const I=new Image();I.onload=()=>{const t=new THREE.Texture(I);t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;m.material.map=t;m.material.color.set('#fff');m.material.needsUpdate=true};I.src=im})}
  setArt(canvas){this.artTex?.dispose();this.artTex=new THREE.CanvasTexture(canvas);this.artTex.colorSpace=THREE.SRGBColorSpace;this.artTex.anisotropy=4;this.art.material.map=this.artTex;this.art.material.color.set('#fff');this.art.material.needsUpdate=true;for(const h of this.half){h.material.map=this.artTex;h.material.needsUpdate=true}}
  lights(){
    const b=new Builder();this.glows=[];const gm=this.glowM=new THREE.SpriteMaterial({map:this.dot(),color:'#ffb84f',blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:0,fog:false});
    const glow=(x,y,z,s)=>{const q=new THREE.Sprite(gm);q.position.set(x,y,z);q.scale.setScalar(s);this.g.add(q)};
    const lamp=new Builder();
    for(const[x,z]of[[-2.9,-2.6],[3.6,-2.9],[-6.2,-6.6],[.2,-7.9]]){const m={c:'#3f4a58',c2:'#2c2a40'};b.add(lathe([[0,0],[.16,0],[.17,.1],[.09,.2],[.05,.5],[.038,1.2],[.032,2.35],[.06,2.42],[0,2.42]],14),m,T(x,0,z));b.add(lathe([[0,2.78],[.17,2.8],[.05,2.92],[.02,3.0],[0,3.02]].reverse().map(p=>p).reverse(),8),m,T(x,0,z));lamp.add(lathe([[0,2.42],[.08,2.43],[.14,2.76],[0,2.79]],8),{c:'#ffe9b8'},T(x,0,z));for(let i=0;i<4;i++){const a=i*PI/2+PI/4;b.add(cyl(.008,.008,.38,5),m,T(x+Math.cos(a)*.115,2.6,z+Math.sin(a)*.115,Math.sin(a)*.17,0,-Math.cos(a)*.17))}glow(x,2.62,z,1.9);
      b.add(new THREE.TorusGeometry(.16,.012,6,16,PI*1.3),m,T(x+.16,2.1,z))}
    // 燈串與三角旗
    const wires=[[V(-2.9,2.45,-2.6),V(3.6,2.45,-2.9)],[V(-2.9,2.45,-2.6),V(-6.6,3.4,-7.4)],[V(3.6,2.45,-2.9),V(6.4,3.4,-7.4)]];const fl=new Builder();
    wires.forEach(([p,q],w)=>{const cv=new THREE.QuadraticBezierCurve3(p,p.clone().add(q).multiplyScalar(.5).add(V(0,-.75,0)),q);b.add(new THREE.TubeGeometry(cv,24,.007,4),{c:'#4a3a4f'});const n=w?9:15;for(let i=1;i<n;i++){const o=cv.getPoint(i/n);if(i%2||w){lamp.add(ball(.04,10,8),{c:['#ffe08a','#ffb0a0','#bff0d8'][i%3]},T(o.x,o.y-.05,o.z));if(!this.low||i%2)glow(o.x,o.y-.05,o.z,.42)}else{const s=.13;fl.add(grid(1,3,(u,v,k)=>k.set(o.x+(u-.5)*2*s*v,o.y-(1-v)*.27,o.z+.01),false),{c:['#e2574c','#ffc23d','#2f9e93','#fff4e0'][(i/2|0)%4]})}}});
    this.add(b);this.lampMat=new THREE.MeshBasicMaterial({vertexColors:true});const lm=lamp.mesh(this.lampMat);lm.castShadow=false;this.g.add(lm);this.add(fl,this.dbl);
    // 飄落的花瓣
    const N=this.low?26:46;this.petN=N;this.pet=new THREE.InstancedMesh(new THREE.CircleGeometry(.035,6),new THREE.MeshBasicMaterial({color:'#ffd0b8',side:THREE.DoubleSide,transparent:true,opacity:.9}),N);this.petD=[...Array(N)].map(()=>[rnd(-6,6),rnd(0,4.5),rnd(-7,1),rnd(9),rnd(.12,.3)]);this.pet.frustumCulled=false;this.g.add(this.pet);
  }
  people(){
    this.walkers=[];const n=this.low?3:5,used=[];
    for(let i=0;i<n;i++){const L=randomLook(used);used.push(L.id);const c=new Character(L,.98,.6);c.walk=1;c.root.traverse(o=>{if(o.isMesh){o.castShadow=i<3&&!o.userData.outline}});const d=i%2?1:-1;
      c.root.position.set(rnd(-7,7),0,-2.8-i*.95-(i>1?.6:0));c.root.rotation.y=d*PI/2;this.g.add(c.root);this.walkers.push({c,d,v:rnd(.45,.75),stop:0})}
  }
  critters(){
    // 貓
    const col=pick([['#f0a04a','#fff0dc'],['#4a4252','#f6ead8'],['#e9dccb','#c98a58']]),b=new Builder(),o={c:col[0],c2:col[1]};
    b.add(blob(.12,2,.02,2),{...o,paint:(p,n,c)=>{if(Math.sin(p.z*60)>.55&&p.y>0)c.lerp(C('#b5582a'),.5)}},T(0,.19,0,0,0,0,.8,.85,1.55));b.add(ball(.095,16,12),o,T(0,.30,.19,0,0,0,1.08,.95,.95));
    for(const s of[-1,1]){b.add(new THREE.ConeGeometry(.036,.075,5),{c:col[0]},T(s*.055,.395,.18,0,0,-s*.25));b.add(ball(.012,8,6),{c:'#2b1c2a'},T(s*.04,.31,.278,0,0,0,1,1.5,.6));b.add(ball(.022,8,6),{c:'#fff6ea'},T(s*.016,.275,.272))}b.add(ball(.01,6,5),{c:'#e8707a'},T(0,.29,.288));
    this.cat=new THREE.Group();this.catMat=toonMat();this.cat.add(b.mesh(this.catMat,outlineMat(.005)));this.catLegs=[];
    for(let i=0;i<4;i++){const lb=new Builder();lb.add(cyl(.024,.02,.15,8),{c:col[0],c2:col[1]},T(0,-.07,0));const m=lb.mesh(this.catMat);m.position.set((i%2-.5)*.1,.15,i<2?.11:-.11);this.cat.add(m);this.catLegs.push(m)}
    const tb=new Builder();tb.add(lock([V(0,0,0),V(0,.10,-.10),V(0,.24,-.09),V(0,.33,-.15)],.022,.022,V(0,0,1),10,t=>1-t*.35),{c:col[0]});this.catTail=tb.mesh(this.catMat);this.catTail.position.set(0,.22,-.17);this.cat.add(this.catTail);this.cat.position.set(-5,0,-1.5);this.catS={wait:4,dir:1};this.g.add(this.cat);
    // 鴿子
    const pb=new Builder(),pc={c:'#a9b3c9',c2:'#e6e0ea'};pb.add(blob(.075,1,.0,2),pc,T(0,.10,0,.25,0,0,.85,.8,1.45));pb.add(ball(.042,12,10),{c:'#6f9a9a',c2:'#8a7fae'},T(0,.185,.085));pb.add(new THREE.ConeGeometry(.012,.04,6),{c:'#f0a04a'},T(0,.18,.135,PI/2));pb.add(rbox(.06,.012,.12,.004),{c:'#6f7a98'},T(0,.115,-.14,.2));for(const s of[-1,1]){pb.add(ball(.05,10,8),{c:'#7f8bab'},T(s*.055,.11,-.02,.2,0,0,.35,.75,1.5));pb.add(cyl(.005,.005,.06,5),{c:'#e8707a'},T(s*.022,.03,.0));pb.add(ball(.007,6,5),{c:'#2b1c2a'},T(s*.03,.195,.108))}
    const pg=pb.geo();this.pigeons=[];const pm=toonMat();for(let i=0;i<(this.low?5:8);i++){const m=new THREE.Mesh(pg,pm);m.castShadow=true;const x=rnd(-2.6,3.2),z=rnd(-4,-1.9);m.position.set(x,0,z);m.rotation.y=rnd(7);this.g.add(m);this.pigeons.push({m,x,z,ph:rnd(9),fly:0})}
  }
  scare(){for(const p of this.pigeons)if(!p.fly)p.fly=.001+rnd(.2)}
  setTime(k){ // k:0~2
    k=clamp(k,0,1.999);const i=k|0,f=k-i,A=SKY[i],B=SKY[i+1]||A,mc=p=>C(A[p]).lerp(C(B[p]),f),mn=p=>lerp(A[p],B[p],f);this.time=k;
    this.skyU.a.value.copy(mc('top'));this.skyU.b.value.copy(mc('mid'));this.skyU.c.value.copy(mc('low'));this.skyU.night.value=sstep(1.3,2,k);
    this.sun.color.copy(mc('sun'));this.sun.intensity=mn('si');this.sun.position.set(lerp(A.sp[0],B.sp[0],f),lerp(A.sp[1],B.sp[1],f),lerp(A.sp[2],B.sp[2],f));this.hemi.color.copy(mc('sky'));this.hemi.groundColor.copy(mc('gnd'));this.hemi.intensity=mn('hi');this.scene.fog.color.copy(mc('fog'));
    const w=mn('win');this.winMat.color.setRGB(.42,.55,.62).lerp(C('#fff'),clamp(w));this.lampMat.color.setScalar(lerp(.8,1,clamp(w)));this.glowM.opacity=clamp((w-.2)*.62);
    this.watU.l.value.copy(mc('low'));const nt=sstep(.9,2,k);this.pt[0].intensity=5.5*nt;this.pt[1].intensity=6.5*nt;RIM.c.value.set('#ffe2b0').lerp(C('#ff9a55'),clamp(k)).lerp(C('#ffc070'),clamp(k-1));RIM.i.value=k<1?lerp(.35,1.05,k):lerp(1.05,.95,k-1);
  }
  update(dt){
    const t=this.t+=dt;this.skyU.t.value=t;this.watU.t.value=t;this.wind.value=t;
    for(const[o,p,a]of this.sway){o.rotation.z=Math.sin(t*.9+p)*a;o.rotation.x=Math.cos(t*.7+p)*a*.7}
    const F=this.F,d=this.drop;this.dropD.forEach((q,i)=>{const s=(q.p+t*(q.k?.85:.95))%1;let x,y;if(q.k===0){x=s*.33;y=1.98+s*1.5-s*s*1.6}else if(q.k===1){x=.42+s*.3;y=1.88-s*s*.6}else{x=.8+s*.38;y=1.32-s*s*.86}d[i*3]=F.x+Math.cos(q.a)*x;d[i*3+1]=y;d[i*3+2]=F.z+Math.sin(q.a)*x});this.dropM.geometry.attributes.position.needsUpdate=true;
    const M=new THREE.Matrix4(),E=new THREE.Euler(),Q=new THREE.Quaternion(),one=V(1,1,1),P=V();this.petD.forEach((q,i)=>{q[1]-=q[4]*dt;q[0]+=dt*.22;if(q[1]<0){q[1]=4.5;q[0]=rnd(-6,5)}E.set(t*1.3+q[3],t+q[3],t*.8);M.compose(P.set(q[0]+Math.sin(t+q[3])*.3,q[1],q[2]),Q.setFromEuler(E),one);this.pet.setMatrixAt(i,M)});this.pet.instanceMatrix.needsUpdate=true;
    for(const w of this.walkers){const c=w.c,p=c.root.position;if(w.stop>0){w.stop-=dt;c.walk=Math.max(0,c.walk-dt*4);c.root.rotation.y+=((0)-c.root.rotation.y)*Math.min(1,dt*3)}else{c.walk=Math.min(1,c.walk+dt*3);c.root.rotation.y+=(w.d*PI/2-c.root.rotation.y)*Math.min(1,dt*5);p.x+=w.d*w.v*dt;if(Math.abs(p.x)>8.2){w.d*=-1;p.x=Math.sign(p.x)*8.1}if(Math.random()<dt*.03&&Math.abs(p.x)<3)w.stop=rnd(2,4)}
      // 避開噴水池
      if(Math.hypot(p.x-F.x,p.z-F.z)<2)p.z+=dt*(p.z>F.z?.8:-.8);c.update(dt)}
    const c=this.cat,s=this.catS;if(s.wait>0){s.wait-=dt;this.catLegs.forEach(l=>l.rotation.x*=.9);if(s.wait<=0){s.dir=-Math.sign(c.position.x)||1;c.rotation.y=s.dir*PI/2}}else{c.position.x+=s.dir*dt*.62;this.catLegs.forEach((l,i)=>l.rotation.x=Math.sin(t*9+(i%3?0:PI))*.5);c.position.y=Math.abs(Math.sin(t*9))*.012;if(Math.abs(c.position.x)>5.5&&Math.sign(c.position.x)===s.dir)s.wait=rnd(6,16);else if(Math.random()<dt*.08&&Math.abs(c.position.x)<1.6){s.wait=rnd(2,4);c.rotation.y=0}}this.catTail.rotation.z=Math.sin(t*2.2)*.35;
    for(const p of this.pigeons){const m=p.m;if(p.fly){p.fly+=dt;const f=p.fly;m.position.y=Math.max(0,f<3?f*1.3:(6-f)*1.3);m.position.x=p.x+Math.sin(p.ph)*f*(f<3?.8:0)+(f>=3?Math.sin(p.ph)*(6-f)*.8:0);m.scale.x=1+Math.abs(Math.sin(t*26))*1.4;if(f>6){p.fly=0;m.scale.x=1;m.position.set(p.x,0,p.z)}}else{const k=Math.sin(t*1.3+p.ph);m.rotation.x=k>.55?Math.abs(Math.sin(t*9))*.75:0;if(k<-.97)m.rotation.y+=dt*2}
      if(!p.fly&&c.position.distanceTo(m.position)<.8)p.fly=.001}
  }
}
