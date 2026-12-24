// 幾何工具：把大量零件合併成單一網格（頂點色），維持低 draw call
import * as THREE from 'three';
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const C=c=>new THREE.Color(c);
export const lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
export const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
export const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
export const pick=a=>a[Math.random()*a.length|0];
export function T(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx){
  return new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),V(sx,sy,sz));
}
export function seeded(s){return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646}}

let grad;
export function gradientMap(){
  if(!grad){const d=new Uint8Array([120,120,120,255,168,168,168,255,228,228,228,255,255,255,255,255]);
    grad=new THREE.DataTexture(d,4,1);grad.minFilter=grad.magFilter=THREE.LinearFilter;grad.needsUpdate=true;}
  return grad;
}
// 卡通材質加上夕陽輪廓光；grey 供「石化」使用
export const RIM={c:{value:new THREE.Color('#ffb070')},i:{value:0},d:{value:new THREE.Vector3(.80,.42,.0).normalize()}};
export function patchToon(m,rim){m.userData.grey={value:0};m.onBeforeCompile=s=>{Object.assign(s.uniforms,{rimC:RIM.c,rimI:RIM.i,rimD:RIM.d,grey:m.userData.grey});
  s.fragmentShader='uniform vec3 rimC,rimD;uniform float rimI,grey;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`float lg=dot(outgoingLight,vec3(.3,.6,.1));outgoingLight=mix(outgoingLight,vec3(lg*.8)*vec3(.94,.97,1.04)+.06,grey);
  ${rim?'float fr=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);float rm=smoothstep(.40,.62,fr)*smoothstep(.20,.60,dot(normal,rimD));outgoingLight+=rimC*rm*rimI*(.30+diffuseColor.rgb*.70);':''}
  #include <opaque_fragment>`)};m.customProgramCacheKey=()=>rim?'toonRim':'toonFace';return m}
export const toonMat=()=>patchToon(new THREE.MeshToonMaterial({vertexColors:true,color:'#e6dcdf',gradientMap:gradientMap()}),true);
export const outlineMat=(w=.0065,color='#3a2036')=>{
  const m=new THREE.MeshBasicMaterial({color,side:THREE.BackSide});
  m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed = position + normal*${w.toFixed(5)};`)};
  m.customProgramCacheKey=()=>'ol'+w; return m;
};

export class Builder{
  constructor(){this.p=[];this.n=[];this.c=[];this.i=[]}
  // opt.c 主色；opt.c2 底部色（沿 y 漸層）；opt.paint(pos,nor,color) 自訂上色
  add(g,opt={},m){
    const base=this.p.length/3,P=g.attributes.position,N=g.attributes.normal,c1=C(opt.c||'#fff'),c2=opt.c2?C(opt.c2):null;
    const v=V(),n=V(),col=new THREE.Color(),nm=m&&new THREE.Matrix3().getNormalMatrix(m);
    g.computeBoundingBox();const y0=g.boundingBox.min.y,yh=(g.boundingBox.max.y-y0)||1;
    for(let k=0;k<P.count;k++){
      v.fromBufferAttribute(P,k);n.fromBufferAttribute(N,k);
      col.copy(c1);if(c2)col.copy(c2).lerp(c1,clamp((v.y-y0)/yh));
      if(opt.paint)opt.paint(v,n,col);
      if(m){v.applyMatrix4(m);n.applyMatrix3(nm).normalize()}
      this.p.push(v.x,v.y,v.z);this.n.push(n.x,n.y,n.z);this.c.push(col.r,col.g,col.b);
    }
    const flip=m&&m.determinant()<0;
    const I=g.index?g.index.array:[...Array(P.count).keys()];
    for(let k=0;k<I.length;k+=3)flip?this.i.push(base+I[k],base+I[k+2],base+I[k+1]):this.i.push(base+I[k],base+I[k+1],base+I[k+2]);
    g.dispose();return this;
  }
  geo(){const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));
    g.setIndex(this.i);return g}
  mesh(mat,ol){const g=this.geo(),m=new THREE.Mesh(g,mat);m.castShadow=true;m.receiveShadow=true;
    if(ol){const o=new THREE.Mesh(g,ol);o.userData.outline=1;m.add(o)}return m}
}
// 參數曲面。wrap=true 時接合左右縫的法線
export function grid(nu,nv,fn,wrap=true){
  const p=[],i=[],v=V();
  for(let b=0;b<=nv;b++)for(let a=0;a<=nu;a++){fn(a/nu,b/nv,v);p.push(v.x,v.y,v.z)}
  const w=nu+1;
  for(let b=0;b<nv;b++)for(let a=0;a<nu;a++){const q=b*w+a;i.push(q,q+1,q+w,q+1,q+w+1,q+w)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(i);g.computeVertexNormals();
  if(wrap){const N=g.attributes.normal;for(let b=0;b<=nv;b++){const x=b*w,y=x+nu;const n=V(N.getX(x)+N.getX(y),N.getY(x)+N.getY(y),N.getZ(x)+N.getZ(y)).normalize();N.setXYZ(x,n.x,n.y,n.z);N.setXYZ(y,n.x,n.y,n.z)}}
  return g;
}
// 髮束：沿曲線的扁橢圓錐
export function lock(pts,w,th,center=V(0,0,0),seg=10,prof){
  const cv=new THREE.CatmullRomCurve3(pts),pr=prof||(t=>Math.sin(Math.PI*Math.pow(1-t,.62)*.5+.0)*(.55+.45*sstep(0,.3,t))*(t>.98?0:1));
  const P=[],F=[];
  for(let k=0;k<=seg;k++){const t=k/seg,p=cv.getPoint(t),tg=cv.getTangent(t),n=p.clone().sub(center);n.addScaledVector(tg,-n.dot(tg)).normalize();
    P.push(p);F.push([n,tg.clone().cross(n).normalize(),pr(t)])}
  return grid(8,seg,(u,v,o)=>{const k=Math.round(v*seg),[n,s,r]=F[k],a=u*Math.PI*2;
    o.copy(P[k]).addScaledVector(s,Math.cos(a)*w*r).addScaledVector(n,-Math.sin(a)*th*r*(Math.sin(a)>0?.5:1))});
}
// 圓角方塊（倒角足以抓到光）
export function rbox(w,h,d,r=.02){
  const s=new THREE.Shape(),x=w/2-r,y=h/2-r;
  s.moveTo(-x,-h/2);s.lineTo(x,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-y);s.lineTo(w/2,y);s.quadraticCurveTo(w/2,h/2,x,h/2);s.lineTo(-x,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,y);s.lineTo(-w/2,-y);s.quadraticCurveTo(-w/2,-h/2,-x,-h/2);
  const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,d-r*2),bevelEnabled:true,bevelSize:r*.6,bevelThickness:r,bevelSegments:1,curveSegments:2});
  g.translate(0,0,-(d-r*2)/2);return g;
}
export const lathe=(pts,seg=20)=>{const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg);g.computeVertexNormals();return g};
export const ball=(r=1,a=16,b=12)=>new THREE.SphereGeometry(r,a,b);
export const cyl=(a,b,h,s=12)=>new THREE.CylinderGeometry(a,b,h,s);
// 有機團塊（樹葉、爆炸頭）
export function blob(r,seed=1,amp=.18,det=2){
  const g=new THREE.SphereGeometry(r,10*det,7*det),P=g.attributes.position,v=V();
  for(let k=0;k<P.count;k++){v.fromBufferAttribute(P,k);const u=v.clone().normalize();
    const f=1+amp*(Math.sin(u.x*5+seed)*Math.sin(u.y*6+seed*2)*Math.sin(u.z*5+seed*3)+.5*Math.sin(u.x*11+u.y*9+seed)*Math.sin(u.z*10));P.setXYZ(k,v.x*f,v.y*f,v.z*f)}
  g.computeVertexNormals();return g;
}
