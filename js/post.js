// 景深＋柔光＋背景壓色：讓客人從街景裡跳出來
import * as THREE from 'three';
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
export class Post{
  constructor(R){this.R=R;this.on=true;const hf=R.extensions.has('EXT_color_buffer_float')||R.extensions.has('EXT_color_buffer_half_float');this.type=hf?THREE.HalfFloatType:THREE.UnsignedByteType;
    this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.sc=new THREE.Scene();this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.q.frustumCulled=false;this.sc.add(this.q);
    const F=`uniform float n,f,focus,str;float lin(float d){return n*f/(f-d*(f-n));}float coc(float z){return clamp((z-focus-.55)/3.2,0.,1.)*str;}`,U=()=>({n:{value:.1},f:{value:90},focus:{value:2.5},str:{value:1},c:{value:null},d:{value:null},b:{value:null},px:{value:new THREE.Vector2()}});
    const M=(fs,u)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:'varying vec2 v;uniform sampler2D c,d,b;uniform vec2 px;'+F+fs,depthTest:false,depthWrite:false,toneMapped:false});
    this.down=M(`void main(){vec4 s=vec4(0.);for(int i=0;i<4;i++){vec2 o=v+px*vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);float w=coc(lin(texture2D(d,o).x))+.002;s+=vec4(min(texture2D(c,o).rgb,vec3(4.))*w,w);}gl_FragColor=s*.25;}`,U());
    this.blur=M(`void main(){vec4 s=texture2D(c,v)*.16;float w=.16;for(int i=1;i<7;i++){float g=.16*exp(-float(i*i)/14.);s+=(texture2D(c,v+px*float(i)*.95)+texture2D(c,v-px*float(i)*.95))*g;w+=2.*g;}gl_FragColor=s/w;}`,U());
    this.comp=M(`void main(){vec3 s=texture2D(c,v).rgb;float k=coc(lin(texture2D(d,v).x));vec4 q=texture2D(b,v);vec3 bl=q.rgb/max(q.a,.0005);vec3 o=mix(s,bl,smoothstep(.03,.42,k));float l=dot(o,vec3(.3,.59,.11));o=mix(o,vec3(l),k*.10);o=mix(o,vec3(.42,.30,.30),k*.03);o+=max(bl-.80,0.)*.30*step(.01,q.a);gl_FragColor=vec4(o,1.);\n#include <colorspace_fragment>\n}`,U());
  }
  size(w,h){for(const t of['a','q1','q2'])this[t]?.dispose();this.a?.depthTexture?.dispose();const o={type:this.type,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false};
    this.a=new THREE.WebGLRenderTarget(w,h,{type:this.type,samples:4,depthTexture:new THREE.DepthTexture(w,h)});const x=Math.max(1,w>>2),y=Math.max(1,h>>2);this.q1=new THREE.WebGLRenderTarget(x,y,o);this.q2=new THREE.WebGLRenderTarget(x,y,o);this.w=w;this.h=h}
  pass(m,t){this.q.material=m;this.R.setRenderTarget(t);this.R.render(this.sc,this.cam)}
  render(s,c,focus,str){const R=this.R;if(!this.on||str<.02){R.setRenderTarget(null);R.render(s,c);return}
    R.setRenderTarget(this.a);R.render(s,c);const au=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;for(const m of[this.down,this.comp]){m.uniforms.focus.value=focus;m.uniforms.str.value=str;m.uniforms.d.value=this.a.depthTexture;m.uniforms.c.value=this.a.texture}
    this.down.uniforms.px.value.set(1/this.w,1/this.h);this.pass(this.down,this.q1);const B=this.blur.uniforms;B.c.value=this.q1.texture;B.px.value.set(1/this.q1.width,0);this.pass(this.blur,this.q2);B.c.value=this.q2.texture;B.px.value.set(0,1/this.q1.height);this.pass(this.blur,this.q1);
    this.comp.uniforms.b.value=this.q1.texture;this.pass(this.comp,null);R.shadowMap.autoUpdate=au}
}
