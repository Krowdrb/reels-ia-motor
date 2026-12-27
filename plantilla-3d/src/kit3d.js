// KIT 3D del canal «No Es Un Error». Piezas reutilizables: cielo, mar, terreno, madera, piedra, Clawd, personas, ovejas, paloma,
// palmeras, antorchas, rayos, luces, revelado de cine y subtítulos. Guía de uso: ../GUIA-3D.md
import * as T from 'three';
export {T};export const W=1080,H=1920,V3=T.Vector3;
const R=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W,H);
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.NoToneMapping;R.outputColorSpace=T.LinearSRGBColorSpace;R.autoClear=false;
export const S=new T.Scene(),cam=new T.PerspectiveCamera(45,W/H,.1,1500);
let sd=7;export const seed=n=>{sd=n};export const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;

// ---------- olas ----------
export const WV=[[.35,40,1.45],[1.25,25,.85],[-.45,16,.5],[2.1,10,.26],[.8,6,.13],[-1.3,3.7,.07]].map(([a,l,h])=>{const k=2*Math.PI/l;return{x:Math.cos(a),z:Math.sin(a),k,w:Math.sqrt(9.8*k),h}});
export const hgt=(x,z,t,A,n=3)=>{let y=0;for(let i=0;i<n;i++){const w=WV[i];y+=A*w.h*Math.sin(w.k*(w.x*x+w.z*z)-w.w*t)}return y};
export const U={t:{value:0},A:{value:1},storm:{value:1},flash:{value:0},sun:{value:new V3(-.80,.10,-.52).normalize()},bolt:{value:new V3(-.7,.35,-.55).normalize()},lamp:{value:new V3()},lampI:{value:1},cam:{value:new V3()},arkY:{value:0},ct:{value:0},day:{value:1},gray:{value:0},blue:{value:0},wl:{value:0},ship:{value:0},night:{value:0},star:{value:0},rbw:{value:0},rbd:{value:new V3(-.42,-.16,-.88).normalize()}};
const NOISE=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float hi(vec2 p){uvec2 q=uvec2(ivec2(p))*uvec2(1597334673u,3812015801u);uint n=(q.x^q.y)*1597334673u;return float(n>>8)/16777216.;} // con enteros: en la GTX el decimal dejaba costuras de baldosa en el agua
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hi(i),hi(i+vec2(1,0)),f.x),mix(hi(i+vec2(0,1)),hi(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;
const SKY=`uniform float storm,flash,t,day,gray,blue,night;uniform vec3 sun,bolt;
vec3 skyBase(vec3 d){float y=max(d.y,0.);float s=max(dot(d,sun),0.);
 vec3 st=mix(vec3(.055,.085,.12),vec3(.010,.017,.032),smoothstep(0.,.55,y));
 float b=max(dot(d,bolt),0.);st+=flash*(vec3(.30,.38,.62)*pow(b,5.)+vec3(.05,.07,.12));
 vec3 dn=mix(vec3(.80,.36,.13),vec3(.30,.25,.31),smoothstep(0.,.20,y));dn=mix(dn,vec3(.045,.10,.21),smoothstep(.12,.55,y));
 dn*=mix(.55,1.,pow(s,2.));dn+=vec3(1.0,.36,.08)*pow(s,16.)*.34+vec3(2.,.9,.28)*pow(s,300.)*.5;
 vec3 ov=mix(vec3(.40,.46,.53),vec3(.15,.23,.34),smoothstep(0.,.6,y))+vec3(.9,.62,.38)*pow(s,10.)*.5;vec3 bl=mix(vec3(.78,.74,.66),vec3(.10,.25,.50),smoothstep(0.,.60,y));dn=mix(mix(dn,ov,gray),bl,blue);vec3 nt=mix(vec3(.060,.095,.19),vec3(.008,.018,.058),smoothstep(0.,.6,y))+vec3(.5,.55,.7)*pow(s,40.)*.35;return mix(mix(dn,st,storm)*day,nt,night);}
`;
// ---------- cielo ----------
export const sky=new T.Mesh(new T.SphereGeometry(1000,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:U,
 vertexShader:`varying vec3 d;void main(){d=position;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;}`,
 fragmentShader:NOISE+SKY+`uniform float ct,rbw,star;uniform vec3 rbd;varying vec3 d;void main(){vec3 n=normalize(d);vec3 c=skyBase(n);
 vec2 q=n.xz/(max(n.y,0.)+.16);float f=fbm(q*1.15+vec2(ct*.05,ct*.02));float f2=fbm(q*2.3+f*1.6-vec2(ct*.07,0.));
 float cv=smoothstep(.32,.80,f*.55+f2*.55);
 float b=max(dot(n,bolt),0.),s=max(dot(n,sun),0.);
 vec3 cs=mix(vec3(.012,.018,.030),vec3(.095,.125,.165),f2*f2*1.5);cs+=flash*vec3(.75,.88,1.25)*(pow(b,3.)*1.2+.10)*(1.15-cv)*(.35+f2);
 vec3 cd=mix(vec3(.10,.11,.17),vec3(.60,.33,.24),smoothstep(.75,.25,f2)*.8);cd+=vec3(1.7,.70,.24)*pow(s,7.)*(1.12-cv)*.75;
 cd=mix(cd,mix(vec3(.22,.27,.34),vec3(.78,.79,.80),f2)+vec3(.8,.5,.28)*pow(s,8.)*.6,gray);cd=mix(cd,mix(vec3(.52,.56,.64),vec3(1.15,1.08,1.0),f2*1.15),blue);cd*=day;float cover=mix(smoothstep(.34,.74,f*.5+f2*.6)*smoothstep(.03,.26,n.y)*.95,.55+.45*cv,storm);
 c=mix(c,mix(cd,cs,storm),cover*smoothstep(-.02,.10,n.y));
 if(night>0.){vec2 sq=vec2(atan(n.x,n.z)*46.,asin(clamp(n.y,-1.,1.))*52.),si=floor(sq),sf=fract(sq)-.5;float sh=h2(si);vec2 so=(vec2(h2(si+7.),h2(si+13.))-.5)*.7;float sd=length((sf-so)*vec2(cos(asin(clamp(n.y,-1.,1.))),1.));c=mix(c,skyBase(n)+vec3(.05,.06,.10)*smoothstep(.45,.8,f2)*(1.-n.y),night);c+=night*step(.62,sh)*smoothstep(.085*sh,.0,sd)*(.6+.4*sin(t*2.+sh*90.))*vec3(1.6,1.7,2.1)*pow(sh,3.)*smoothstep(.02,.2,n.y);float gs=max(dot(n,sun),0.);c+=night*star*(vec3(9.,8.,6.)*smoothstep(.99985,.99997,gs)+vec3(.9,.85,.7)*pow(gs,900.));}float ra=acos(clamp(dot(n,rbd),-1.,1.));float rx=(ra-.50)/.085;if(rx>0.&&rx<1.){vec3 rc=clamp(vec3(1.5-abs(rx-1.)*3.2+.9*smoothstep(.22,0.,rx),1.35-abs(rx-.58)*3.6,1.35-abs(rx-.24)*3.8),0.,1.);c+=rc*rbw*.62*sin(3.1416*rx)*smoothstep(-.01,.08,n.y);}float disc=smoothstep(.99915,.99955,dot(n,sun));c+=(1.-storm)*(1.-gray*.9)*(1.-blue)*day*disc*vec3(7.,3.6,1.3);
 gl_FragColor=vec4(c,1.);}`}));sky.frustumCulled=false;S.add(sky);
// ---------- mar (oculto si la escena es en tierra: sea.visible = false) ----------
export let sea;
const wv=WV.map(w=>`vec4(${w.x.toFixed(5)},${w.z.toFixed(5)},${w.k.toFixed(5)},${w.w.toFixed(5)})`),wh=WV.map(w=>w.h.toFixed(4));
const WG=`const vec4 WV[6]=vec4[6](${wv});const float WH[6]=float[6](${wh});`;
{const n=420,g=new T.BufferGeometry(),p=new Float32Array((n+1)*(n+1)*3),ix=[];
 const f=s=>Math.sign(s)*(26*Math.abs(s)+620*Math.pow(Math.abs(s),4.5));
 for(let j=0,o=0;j<=n;j++)for(let i=0;i<=n;i++){p[o++]=10+f(i/n*2-1);p[o++]=0;p[o++]=8+f(j/n*2-1);}
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;ix.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}
 g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(ix);
 const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:U,
 vertexShader:`uniform float t,A,wl;${WG}varying vec2 q;varying vec3 wp;void main(){vec3 p=position;q=p.xz;
  for(int i=0;i<5;i++){vec4 w=WV[i];float f=w.z*dot(w.xy,q)-w.w*t;p.y+=A*WH[i]*sin(f);p.xz+=w.xy*A*WH[i]*.75*cos(f);}
  p.y+=wl;wp=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:NOISE+SKY+`uniform float A,lampI,arkY,wl,ship;uniform vec3 lamp,cam;${WG}varying vec2 q;varying vec3 wp;
 void main(){vec2 g=vec2(0.);float hh=0.,cr=0.;vec3 V=cam-wp;float D=length(V);V/=D;
  for(int i=0;i<6;i++){vec4 w=WV[i];float f=w.z*dot(w.xy,q)-w.w*t;g+=w.xy*w.z*A*WH[i]*cos(f);cr+=w.z*A*WH[i]*sin(f);hh+=A*WH[i]*sin(f);}
  float fd=1./(1.+D*D*.0009);float e=.12;vec2 a=q*1.1+vec2(t*.7,-t*.4),b=q*2.7-vec2(t*.6,t*.9);
  float n0=vn(a)+.5*vn(b);vec2 dn=vec2(vn(a+vec2(e,0.))+.5*vn(b+vec2(e,0.))-n0,vn(a+vec2(0.,e))+.5*vn(b+vec2(0.,e))-n0)/e;
  vec2 c4=q*.35+vec2(-t*.25,t*.3);float m0=vn(c4);dn+=1.2*vec2(vn(c4+vec2(e,0.))-m0,vn(c4+vec2(0.,e))-m0)/e;
  g+=dn*mix(.10,.30,storm)*(fd*.85+.15);
  vec3 N=normalize(vec3(-g.x,1.,-g.y));if(dot(N,V)<.02)N=normalize(N+V*(.04-dot(N,V)));
  vec3 r=reflect(-V,N);r.y=abs(r.y)+.015;r=normalize(r);
  float F=.02+.98*pow(1.-max(dot(N,V),0.),5.);F=min(F,.85);
  vec3 rc=min(skyBase(r),vec3(6.));
  // reflejo del arca (caja)
  vec3 ro=wp-vec3(0.,arkY+2.3,0.),bx=vec3(10.2,2.9,2.0);vec3 iv=1./r,t1=(-bx-ro)*iv,t2=(bx-ro)*iv,mn=min(t1,t2),mx=max(t1,t2);
  float tn=max(max(mn.x,mn.y),mn.z),tf=min(min(mx.x,mx.y),mx.z);float hit=smoothstep(0.,1.4,tf-max(tn,0.))*step(0.,tf);
  rc=mix(rc,mix(vec3(.10,.045,.02),vec3(.022,.018,.016),storm)*(1.+flash*2.),hit*.88*ship);
  vec3 deep=day*mix(vec3(.012,.060,.082),vec3(.006,.020,.028),storm),sc=mix(vec3(.05,.19,.19),vec3(.022,.080,.090),storm);
  float cs=smoothstep(-.2,1.,hh/(2.2*A+.2));
  vec3 c=mix(deep,sc,cs*.75);c+=sc*flash*1.6*cs;
  c+=(1.-storm)*vec3(.30,.13,.04)*pow(max(dot(-V,sun),0.),3.)*cs;
  c=mix(c,rc,F);
  c+=(1.-storm)*day*(1.-gray*.6)*mix(vec3(5.,2.5,.95),vec3(2.2,2.,1.7),blue)*pow(max(dot(r,sun),0.),260.);
  c+=flash*vec3(.8,.95,1.3)*pow(max(dot(r,bolt),0.),30.)*.8;
  // farol
  vec3 L=lamp-wp;float l=length(L);L/=l;vec3 hv=normalize(L+V);c+=lampI*vec3(1.,.47,.13)*(pow(max(dot(N,hv),0.),90.)*7.+.05*max(dot(N,L),0.))*14./(l*l+6.);
  // espuma
  float fn=fbm(q*1.5+vec2(t*.25,-t*.2)),ln=fbm(q*4.5-vec2(t*.3,0.));
  float fo=smoothstep(.40,1.05,cr*1.45+fn*.75-.18)*storm*smoothstep(.30,.72,ln+.12);
  vec2 k=vec2(wp.x/10.4,wp.z/2.5);float ds=length(k*vec2(1.,1.))-1.;float hw=pow(max(1.-pow(min(abs(wp.x)/9.6,1.),4.),0.),.5)*2.15;
  float near=ship*smoothstep(mix(.55,1.5,storm),.0,abs(wp.z)-hw)*step(abs(wp.x),10.6);fo=max(fo,near*smoothstep(.38,.62,fn+.25*ln+.1*storm)*mix(.45,.95,storm));
  vec3 fc=mix(vec3(.75,.52,.38),vec3(.15,.19,.23),storm)*(1.+flash*3.)+lampI*vec3(.8,.38,.1)*3./(l*l+6.);
  c=mix(c,fc,clamp(fo,0.,1.)*.88);
  vec3 hz=skyBase(normalize(vec3(-V.x,.02,-V.z)));c=mix(c,mix(hz*.85,hz*.75+vec3(.012,.018,.025),storm),1.-exp(-pow(D*mix(.0030,.011,storm),1.4)));
  gl_FragColor=vec4(c,1.);}`}));m.frustumCulled=false;S.add(m);sea=m;}
// ---------- materiales ----------
export function wood(rows,w,h,hue,shingle){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),b=document.createElement('canvas');b.width=w;b.height=h;const y=b.getContext('2d');
 y.fillStyle='#999';y.fillRect(0,0,w,h);const rh=h/rows;
 for(let r=0;r<rows;r++){let px=-rnd()*200;while(px<w){const L=shingle?46+rnd()*26:220+rnd()*260,k=.72+rnd()*.5;const col=hue.map(v=>Math.round(cl(v*k,0,255)));
   x.fillStyle=`rgb(${col})`;x.fillRect(px,r*rh,L,rh);const g=Math.round(130+rnd()*70);y.fillStyle=`rgb(${g},${g},${g})`;y.fillRect(px,r*rh,L,rh);
   for(let i=0;i<(shingle?8:34);i++){const gy=r*rh+rnd()*rh,a=.05+rnd()*.16;x.strokeStyle=rnd()<.6?`rgba(20,9,3,${a})`:`rgba(255,205,150,${a*.55})`;x.lineWidth=.6+rnd()*1.6;x.beginPath();
     if(shingle){const gx=px+rnd()*L;x.moveTo(gx,r*rh);x.lineTo(gx+rnd()*4-2,(r+1)*rh)}else{x.moveTo(px+rnd()*L*.4,gy);x.bezierCurveTo(px+L*.4,gy+rnd()*5-2.5,px+L*.6,gy+rnd()*5-2.5,px+L*(.6+rnd()*.4),gy)}x.stroke();}
   for(const[q,s]of[[x,'rgba(8,4,2,.85)'],[y,'#111']]){q.fillStyle=s;q.fillRect(px+L-2.5,r*rh,3.5,rh);}
   if(!shingle)for(const nx of[px+10,px+L-14])for(const ny of[.25,.75]){x.fillStyle='rgba(10,8,8,.8)';x.beginPath();x.arc(nx,(r+ny)*rh,2.6,0,7);x.fill();}
   px+=L;}
  const gr=x.createLinearGradient(0,r*rh,0,(r+1)*rh);gr.addColorStop(0,'rgba(0,0,0,.05)');gr.addColorStop(.8,'rgba(0,0,0,.12)');gr.addColorStop(1,'rgba(0,0,0,.75)');x.fillStyle=gr;x.fillRect(0,r*rh,w,rh);
  y.fillStyle='#050505';y.fillRect(0,(r+1)*rh-4,w,4);}
 const mk=k=>{const o=new T.CanvasTexture(k);o.wrapS=o.wrapT=T.RepeatWrapping;o.anisotropy=8;return o};const map=mk(c);map.colorSpace=T.SRGBColorSpace;return{map,bumpMap:mk(b)}}
export const M=(o,s=3)=>new T.MeshStandardMaterial({roughness:.82,metalness:0,bumpScale:s,side:T.DoubleSide,...o});
/* muro de adobe o piedra encalada: bloques suaves, manchas y grietas */
export function stone(rows,w,h,hue,joint=.16){const mk=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]},[c,x]=mk(),[b,y]=mk();x.fillStyle=`rgb(${hue})`;x.fillRect(0,0,w,h);y.fillStyle='#8a8a8a';y.fillRect(0,0,w,h);const rh=h/rows;
 for(let r=0;r<rows;r++){let px=(r%2?-.5:0)*rh*1.9;while(px<w){const L=rh*(1.5+rnd()*1.1),k=.90+rnd()*.17;x.fillStyle=`rgba(${hue.map(v=>Math.round(cl(v*k,0,255)))},.75)`;x.fillRect(px,r*rh,L,rh);const g=120+rnd()*50|0;y.fillStyle=`rgb(${g},${g},${g})`;y.fillRect(px+2,r*rh+2,L-4,rh-4);x.fillStyle=`rgba(60,38,20,${joint})`;x.fillRect(px+L-1.5,r*rh,3,rh);px+=L}x.fillStyle=`rgba(60,38,20,${joint})`;x.fillRect(0,(r+1)*rh-1.5,w,3)}
 for(let i=0;i<900;i++){const R=4+rnd()*rnd()*70,X=rnd()*w,Y=rnd()*h,g=x.createRadialGradient(X,Y,0,X,Y,R),d=rnd()<.55;g.addColorStop(0,d?'rgba(88,56,30,.10)':'rgba(255,240,214,.10)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(X-R,Y-R,2*R,2*R);if(i%3==0){y.fillStyle=`rgba(${d?0:255},${d?0:255},${d?0:255},.10)`;y.beginPath();y.arc(X,Y,R*.35,0,7);y.fill()}}
 const tx=k=>{const o=new T.CanvasTexture(k);o.wrapS=o.wrapT=T.RepeatWrapping;o.anisotropy=8;return o},map=tx(c);map.colorSpace=T.SRGBColorSpace;return{map,bumpMap:tx(b)}}
// ---------- terreno: terrain(alturas, colores) ----------
const nb=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,h=(a,b)=>{const q=Math.sin(a*127.1+b*311.7)*43758.5453;return q-Math.floor(q)},u=f*f*(3-2*f),v=g*g*(3-2*g);return mix(mix(h(i,j),h(i+1,j),u),mix(h(i,j+1),h(i+1,j+1),u),v)};
const fb=(x,y)=>nb(x,y)*.5+nb(x*2.1+3,y*2.1)*.27+nb(x*4.3,y*4.3+7)*.15+nb(x*9.1+1,y*9.1)*.08;
export {nb,fb};
/* th(x,z) -> altura. color(k,pendiente,y,x,z) -> [r,g,b] lineal. n = divisiones, size = lado en unidades */
export function terrain(th,color,{n=200,size=80,cx=0,cz=0,shadow=true}={}){let g=new T.PlaneGeometry(size,size,n,n);g.rotateX(-Math.PI/2);g.translate(cx,0,cz);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,th(p.getX(i),p.getZ(i)));g=g.toNonIndexed();const q=g.attributes.position,c=new Float32Array(q.count*3),a=new V3(),b=new V3(),e=new V3();
 for(let i=0;i<q.count;i+=3){a.fromBufferAttribute(q,i);b.fromBufferAttribute(q,i+1);e.fromBufferAttribute(q,i+2);const nn=b.clone().sub(a).cross(e.clone().sub(a)).normalize(),col=color(fb(a.x*.5,a.z*.5),Math.abs(nn.y),(a.y+b.y+e.y)/3,a.x,a.z);for(let j=0;j<3;j++)for(let m=0;m<3;m++)c[(i+j)*3+m]=col[m]}
 g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.95}));m.castShadow=m.receiveShadow=shadow;S.add(m);return m}
export const mixc=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
export const TIERRA={ // paletas de suelo listas
 desierto:(k,sl)=>mixc([.42,.27,.15],[.62,.44,.26],k).map(v=>v*(.75+.25*sl)),
 pradera:(k,sl)=>mixc(mixc([.20,.15,.115],[.36,.27,.20],k),mixc([.115,.150,.052],[.20,.225,.052],k),sm(.70,.86,sl)*.9),
 roca:(k,sl)=>mixc([.16,.13,.11],[.38,.31,.25],k*(.6+.4*sl))};
// ---------- Clawd ----------
const {RoundedBoxGeometry:RB}=await import('/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js');
export const clawd=new T.Group();S.add(clawd);const cU=.1,mC=new T.MeshStandardMaterial({color:'#e58360',roughness:.66,emissive:'#d9532a',emissiveIntensity:.07}),mE=new T.MeshStandardMaterial({color:'#140c08',roughness:.35});
const cb=(w,h,d,x,y,z,m,rr=.06)=>{const g=new T.Group(),o=new T.Mesh(new RB(w*cU,h*cU,d*cU,3,rr),m);o.castShadow=o.receiveShadow=true;g.add(o);g.position.set(x*cU,y*cU,z*cU);clawd.add(g);return g};
cb(12,8,6.5,0,6,0,mC,.075);const cA=[cb(2,2,2.4,-7,5,0,mC,.03),cb(2,2,2.4,7,5,0,mC,.03)],cL=[-4.5,-2.5,2.5,4.5].map((x,i)=>cb(1.1,2.2,1.6,x,1,i%2?1.2:-1.2,mC,.02)),cE=[cb(1.1,2.1,.5,-3.5,7,3.2,mE,.02),cb(1.1,2.1,.5,3.5,7,3.2,mE,.02)];
export function setC({p,ry=0,s=1,aL=0,aR=0,walk=0,st=0,blink=1,rz=0,rx=0}){clawd.position.copy(p);clawd.rotation.set(rx,ry,rz);clawd.scale.setScalar(s);cA[0].rotation.z=-aL;cA[1].rotation.z=aR;cL.forEach((l,i)=>{l.rotation.x=Math.sin(walk+i*2.2)*st});cE.forEach(e=>e.scale.y=blink)}
export const cLight=new T.PointLight('#ffc48a',0,7,1.6);S.add(cLight);

// ---------- personas y animales ----------
const mBeam=M({color:'#5d3820'});
/* fig({h,c1:túnica,c2:manto,staff,beard}) -> grupo; muévelo con position y rotation.y. De espaldas o de lejos: siluetas serenas, sin rasgos. */
export const fig=(o={})=>{const {h=1.4,c1='#7a5230',c2='#b08a5c',staff=false,beard=staff,child=false}=o;const g=new T.Group(),m1=M({color:c1}),m2=M({color:c2});const pr=[[.34,0],[.31,.18],[.235,.62],[.215,.95],[.25,1.17],[.215,1.30],[.09,1.38]].map(a=>new T.Vector2(a[0],a[1]));const ro=new T.Mesh(new T.LatheGeometry(pr,20),m1);ro.scale.z=.78;g.add(ro);
  const hd=new T.Mesh(new T.SphereGeometry(.135,16,12),M({color:'#8d5c3c'}));hd.position.set(0,1.50,.03);const ho=new T.Mesh(new T.SphereGeometry(.175,18,14),m2);ho.position.set(0,1.51,-.025);ho.scale.set(1,1.08,.95);const sh=new T.Mesh(new T.ConeGeometry(.27,.62,18,1,true),m2);sh.position.set(0,1.17,-.03);sh.scale.z=.85;const be=new T.Mesh(new T.CylinderGeometry(.225,.232,.07,18),m2);be.position.y=.88;be.scale.z=.78;g.add(hd,ho,sh,be);
  for(const q of[1,-1]){const a=new T.Mesh(new T.CapsuleGeometry(.075,.50,4,8),m1);a.position.set(q*.27,.98,.06);a.rotation.set(-.35,0,q*.22);g.add(a);(g.userData.br??=[]).push([a,q])}
  if(staff){const st=new T.Mesh(new T.CylinderGeometry(.022,.028,1.85,7),mBeam);st.position.set(.43,.92,.18);g.add(st)}
  if(beard){const b=new T.Mesh(new T.ConeGeometry(.10,.30,10),M({color:'#cfc6b8'}));b.rotation.x=Math.PI;b.position.set(0,1.33,.13);g.add(b)}
  g.traverse(o=>{o.castShadow=o.receiveShadow=true});g.scale.setScalar(h);S.add(g);return g};
export const sheep=(sc=1.2)=>{const g=new T.Group(),w=M({color:'#efe6d6'}),d=M({color:'#3a2a22'});for(const[a,b,c,q]of[[0,.62,0,.30],[.20,.64,0,.25],[-.20,.63,0,.26],[.08,.76,.05,.2],[-.1,.75,-.04,.2]]){const o=new T.Mesh(new T.IcosahedronGeometry(q,2),w);o.position.set(a,b,c);g.add(o)}const h=new T.Mesh(new T.SphereGeometry(.13,12,10),d);h.scale.set(1.3,1,.85);h.position.set(.47,.74,0);g.add(h);for(const a of[.2,-.2])for(const b of[.11,-.11]){const l=new T.Mesh(new T.CylinderGeometry(.035,.03,.42,6),d);l.position.set(a,.2,b);g.add(l)}g.traverse(o=>{o.castShadow=o.receiveShadow=true});g.scale.setScalar(sc);S.add(g);return g};
export const walk=(g,t,x,z,y)=>{g.position.set(x,y+.035*Math.abs(Math.sin(t*6)),z);g.rotation.z=.035*Math.sin(t*6)};
// ---------- palmera, antorcha y casa ----------
export function palm(s=1){const g=new T.Group(),tr=M({color:'#7a5a3a'}),lf=M({color:'#5d7a34'});for(let i=0;i<9;i++){const o=new T.Mesh(new T.CylinderGeometry(.13-.007*i,.16-.007*i,.52,8),tr);o.position.set(.018*i*i,.25+i*.5,0);o.rotation.z=-.036*i;g.add(o)}
 for(let i=0;i<13;i++){const sh=new T.Shape();sh.moveTo(0,-.03);sh.quadraticCurveTo(.9,-.26,1.95,0);sh.quadraticCurveTo(.9,.26,0,.03);const q=new T.ShapeGeometry(sh,10),p=q.attributes.position;for(let j=0;j<p.count;j++){const x=p.getX(j),z=p.getY(j);p.setXYZ(j,x,.34*x-.30*x*x-Math.abs(z)*.5,z)}q.computeVertexNormals();const o=new T.Mesh(q,lf);o.position.set(1.22,4.62,0);o.rotation.y=i*2.4;o.rotation.z=(i%3)*.16-.1;g.add(o)}
 g.traverse(o=>{o.castShadow=o.receiveShadow=true});g.scale.setScalar(s);S.add(g);return g}
export function torch(I=6){const g=new T.Group(),p=new T.Mesh(new T.CylinderGeometry(.035,.05,1.3,7),mBeam);p.position.y=.65;const c=new T.Mesh(new T.CylinderGeometry(.11,.06,.18,10),M({color:'#2a1c14'}));c.position.y=1.36;g.add(p,c);const fl=[];for(const[r,h,k]of[[.10,.42,3],[.065,.30,9]]){const f=new T.Mesh(new T.ConeGeometry(r,h,9),new T.MeshBasicMaterial({color:new T.Color(k,k*.42,k*.09)}));f.position.y=1.44+h/2;g.add(f);fl.push(f)}
 const l=new T.PointLight('#ff9238',I,12,1.7);l.position.y=1.8;g.add(l);g.userData.tick=t=>{const k=1+.16*nz(t*4,g.id);fl.forEach((f,i)=>{f.scale.set(1+.1*nz(t*5,i),k,1);f.rotation.z=.12*nz(t*3,i+2)});l.intensity=I*k};S.add(g);return g}
let _st;export function house(w=3,h=2.4,d=3,o={}){_st??=stone(8,1024,1024,[205,176,136]);const g=new T.Group(),m=M({..._st,color:o.color||'#ffffff'},4),b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.y=h/2;const r=new T.Mesh(new T.BoxGeometry(w+.16,.16,d+.16),M({color:'#b08f66'}));r.position.y=h+.04;g.add(b,r);
 const hole=(x,y,ww,hh,on)=>{const q=new T.Mesh(new T.PlaneGeometry(ww,hh),on?new T.MeshBasicMaterial({color:new T.Color(2.2,.95,.28)}):M({color:'#1c120c'}));q.position.set(x,y,d/2+.012);g.add(q);const li=new T.Mesh(new T.BoxGeometry(ww+.22,.1,.12),mBeam);li.position.set(x,y+hh/2+.05,d/2+.03);g.add(li)};hole(o.doorX??-.5,.72,.72,1.44,o.door);if(w>2)hole(w*.26,h*.64,.42,.42,o.light??true);
 g.traverse(q=>{q.castShadow=q.receiveShadow=true});S.add(g);return g}
// ---------- paloma ----------
export const dove=new T.Group();S.add(dove);const mW=new T.MeshStandardMaterial({color:'#fffaf2',roughness:.7,side:T.DoubleSide,emissive:'#ffd9b0',emissiveIntensity:.34});
{const b=new T.Mesh(new T.SphereGeometry(.17,20,14),mW);b.scale.set(1.95,.88,.9);dove.add(b);const h=new T.Mesh(new T.SphereGeometry(.105,16,12),mW);h.position.set(.36,.10,0);dove.add(h);const nk=new T.Mesh(new T.SphereGeometry(.115,14,10),mW);nk.scale.set(1.3,.9,.85);nk.position.set(.26,.05,0);dove.add(nk);
 const pk=new T.Mesh(new T.ConeGeometry(.028,.09,8),M({color:'#d98a5a'}));pk.rotation.z=-Math.PI/2;pk.position.set(.49,.09,0);dove.add(pk);for(const s of[1,-1]){const e=new T.Mesh(new T.SphereGeometry(.015,8,6),new T.MeshBasicMaterial({color:'#120a06'}));e.position.set(.41,.125,s*.085);dove.add(e)}
 const ts=new T.Shape();ts.moveTo(0,-.05);ts.lineTo(-.40,-.19);ts.quadraticCurveTo(-.47,0,-.40,.19);ts.lineTo(0,.05);const tl=new T.Mesh(new T.ShapeGeometry(ts),mW);tl.rotation.x=-Math.PI/2;tl.position.set(-.27,.0,0);dove.add(tl);
 const lf=M({color:'#6f9a3a'});const st=new T.Mesh(new T.CylinderGeometry(.007,.007,.34,5),lf);st.position.set(.56,.0,0);st.rotation.z=.5;dove.add(st);const ls=new T.Shape();ls.moveTo(0,0);ls.quadraticCurveTo(.07,.045,.16,0);ls.quadraticCurveTo(.07,-.045,0,0);
 for(let i=0;i<6;i++){const o=new T.Mesh(new T.ShapeGeometry(ls),lf);o.position.set(.56+.02*(i-3)*.9,-.13+i*.05,0);o.rotation.set(.5*(i%2?1:-1),i*.4,i%2?.5:2.6);dove.add(o)}}
export const wings=[];for(const s of[1,-1]){const a=new T.Group(),b=new T.Group();const s1=new T.Shape();s1.moveTo(.17,0);s1.lineTo(.20,.40);s1.lineTo(-.17,.42);s1.quadraticCurveTo(-.24,.2,-.17,0);const s2=new T.Shape();s2.moveTo(.20,0);s2.quadraticCurveTo(.18,.34,-.12,.66);for(let i=0;i<5;i++){s2.lineTo(-.17-.012*i,.56-i*.11);s2.lineTo(-.125-.01*i,.545-i*.11)}s2.lineTo(-.17,.02);
 const m1=new T.Mesh(new T.ShapeGeometry(s1),mW),m2=new T.Mesh(new T.ShapeGeometry(s2),mW);for(const m of[m1,m2]){m.rotation.x=s*Math.PI/2;}b.position.z=s*.40;b.add(m2);a.add(m1,b);a.position.set(.05,.07,s*.07);dove.add(a);wings.push([a,b,s])}
dove.scale.setScalar(1.3);
// ---------- luces y rayos ----------
export const hemi=new T.HemisphereLight('#5d7396','#0a1016',.5);S.add(hemi);export const key=new T.DirectionalLight('#ffffff',1);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-13,right:13,top:10,bottom:-8,near:1,far:80});key.shadow.bias=-.0006;key.shadow.normalBias=.04;S.add(key,key.target);export const fill=new T.DirectionalLight('#ffffff',.3);S.add(fill);
// rayo
export const boltG=new T.Group();S.add(boltG);export const mBolt=new T.MeshBasicMaterial({color:new T.Color(9,11,16)});
export function mkBolt(o,seed){sd=seed;const g=new T.Group();const br=(p,dir,len,r,dp)=>{const pts=[p.clone()];let q=p.clone();const n=Math.max(4,Math.round(len/5));for(let i=0;i<n;i++){q=q.clone().add(new V3(dir.x*len/n+(rnd()-.5)*7*(r/.5+.3),dir.y*len/n,(rnd()-.5)*4));pts.push(q);if(dp<2&&rnd()<.33)br(q,new V3(dir.x+(rnd()-.5)*1.7,dir.y*.75,0),len*(1-i/n)*.45,r*.42,dp+1)}const c=new T.CatmullRomCurve3(pts,false,'catmullrom',.05);g.add(new T.Mesh(new T.TubeGeometry(c,pts.length*4,r,5),mBolt))};br(o,new V3(.1,-1,0),o.y+4,.42,0);boltG.add(g);return g}
// ---------- revelado ----------
const rt=(w,h,o={})=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,...o});
const rA=rt(W,H,{samples:4}),b1=rt(W/4,H/4),b2=rt(W/4,H/4),c1=rt(W/12|0,H/12|0),c2=rt(W/12|0,H/12|0);
const qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1),qm=new T.Mesh(new T.PlaneGeometry(2,2));qm.frustumCulled=false;qs.add(qm);
const vs=`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`;const P=(f,un)=>new T.ShaderMaterial({vertexShader:vs,fragmentShader:'varying vec2 u;'+f,uniforms:un,depthTest:false,depthWrite:false});
const mBr=P(`uniform sampler2D a;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)c+=min(texture2D(a,u+px*(vec2(i%2,i/2)*2.-1.)).rgb,vec3(12.));c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.55,1.5,l),1.);}`,{a:{value:null},px:{value:new T.Vector2(1/W,1/H)}});
const mBl=P(`uniform sampler2D a;uniform vec2 d;void main(){vec3 c=texture2D(a,u).rgb*.1964;float w[4]=float[4](.1747,.1210,.0650,.0411);for(int i=1;i<5;i++)c+=w[i-1]*(texture2D(a,u+d*float(i)*1.4).rgb+texture2D(a,u-d*float(i)*1.4).rgb);gl_FragColor=vec4(c,1.);}`,{a:{value:null},d:{value:new T.Vector2()}});
export const mFi=P(NOISE+`uniform sampler2D a,b,c;uniform vec2 sp;uniform float t,storm,flash,rain,ray,ex,fade,warm;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float rl(vec2 p,float sc,float sp2,float len,float dn){p.x+=p.y*.16;vec2 q=vec2(p.x*sc,p.y*len+t*sp2);float id=floor(q.x);q.y+=h2(vec2(id,3.))*17.;float r=h2(vec2(id,floor(q.y)));vec2 f=fract(q);float x=(f.x-.5-(r-.5)*.5);return step(1.-dn,r)*smoothstep(.10,.0,abs(x))*smoothstep(0.,.35,f.y)*smoothstep(1.,.55,f.y);}
void main(){vec3 o=texture2D(a,u).rgb;o+=(texture2D(b,u).rgb*.26+texture2D(c,u).rgb*.34)*mix(.5,1.,storm);
 if(ray>.001){vec2 d=(sp-u)/26.,p=u;float w=1.;vec3 r=vec3(0.);p+=d*h2(gl_FragCoord.xy+t);for(int i=0;i<26;i++){r+=texture2D(b,p).rgb*w;p+=d;w*=.945;}o+=r*.008*ray*vec3(1.,.82,.6);}
 vec2 p=vec2(u.x*.5625,u.y);if(rain>.001){float r=rl(p,34.,6.2,2.1,.34)*.9+rl(p+3.1,72.,8.5,4.2,.36)*.55+rl(p+7.7,130.,10.,7.5,.40)*.35;o+=r*rain*(vec3(.050,.066,.085)+flash*vec3(.22,.26,.34)+o*.9);o=mix(o,vec3(.020,.028,.038)*(1.+flash*3.),.10*rain);}
 o*=ex;o=aces(o);o=mix(o,o*o*(3.-2.*o),.35);float l=dot(o,vec3(.3,.59,.11));o=mix(vec3(l),o,mix(1.16,1.05,storm));
 vec2 v=(u-.5)*vec2(.95,1.05);o*=1.-.62*smoothstep(.12,.58,dot(v,v)*1.35);
 o=mix(o,o*vec3(.22,.22,.25),smoothstep(.335,.18,u.y)*.55);
 o=pow(o,vec3(1./2.2));o+=(h2(gl_FragCoord.xy+fract(t)*91.)-.5)*.028;gl_FragColor=vec4(o*fade,1.);}`,
 {a:{value:null},b:{value:null},c:{value:null},sp:{value:new T.Vector2()},t:U.t,storm:U.storm,flash:U.flash,rain:{value:1},ray:{value:0},ex:{value:1},fade:{value:1},warm:{value:0}});
const pass=(m,o)=>{qm.material=m;R.setRenderTarget(o);R.render(qs,qc)};
const blur=(x,y,w,h)=>{mBl.uniforms.a.value=x.texture;mBl.uniforms.d.value.set(1/w,0);pass(mBl,y);mBl.uniforms.a.value=y.texture;mBl.uniforms.d.value.set(0,1/h);pass(mBl,x)};
// ---------- subtítulos ----------
export const TL=await(await fetch(new URL('../timeline.json',import.meta.url))).json();await document.fonts.load('800 60px Cinzel');await document.fonts.ready;
const out=document.getElementById('out'),X=out.getContext('2d');
function subs(t){for(const s of TL.subs){if(t<s.a||t>s.b)continue;const al=sm(s.a,s.a+.16,t)*(1-sm(s.b-.16,s.b,t)),k=mix(.95,1,sm(s.a,s.a+.22,t));X.save();X.globalAlpha=al;X.translate(W/2,1470);X.scale(k,k);X.textBaseline='middle';
  s.lines.forEach((ln,i)=>{const y=i*92;X.font='800 78px Cinzel';const fz=Math.min(78,78*930/X.measureText(ln.replace(/[*]/g,'')).width);X.font=`800 ${fz}px Cinzel`;const parts=ln.split('*');let w=parts.reduce((a,p)=>a+X.measureText(p).width,0),x=-w/2;parts.forEach((p,j)=>{X.shadowColor='rgba(0,0,0,.9)';X.shadowBlur=22;X.shadowOffsetY=4;X.lineWidth=9;X.lineJoin='round';X.strokeStyle='rgba(4,8,14,.72)';X.strokeText(p,x,y);X.shadowBlur=j%2?14:0;X.shadowColor=j%2?'rgba(255,170,50,.55)':'transparent';X.shadowOffsetY=0;X.fillStyle=j%2?'#ffc95e':'#fdf8ee';X.fillText(p,x,y);x+=X.measureText(p).width})});
  if(s.ref){X.globalAlpha=al*sm(s.a+.5,s.a+.9,t);X.font='600 36px Cinzel';X.textAlign='center';X.shadowColor='rgba(0,0,0,.9)';X.shadowBlur=14;X.fillStyle='#f1dfbd';X.fillText(s.ref,0,s.lines.length*92+4)}X.restore()}}
// ---------- movimiento y luz ----------
export const nz=(t,s)=>Math.sin(t*1.7+s)*.5+Math.sin(t*2.9+s*2.3)*.3+Math.sin(t*5.3+s*4.1)*.2,lk=(a,b,k)=>new V3(mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)),io=k=>k*k*(3-2*k);
export const wing=(t,gl,f=3.3)=>{const ph=t*2*Math.PI*f,a1=(.18+.85*Math.sin(ph))*gl+.22*(1-gl),a2=(.15+.62*Math.sin(ph-.95))*gl+.02*(1-gl);for(const[a,b,g]of wings){a.rotation.x=-g*a1;b.rotation.x=-g*a2;a.rotation.y=g*.12}};
export const bez=(P,q)=>{const i=1-q;return P[0].clone().multiplyScalar(i*i*i).addScaledVector(P[1],3*i*i*q).addScaledVector(P[2],3*i*q*q).addScaledVector(P[3],q*q*q)};
export const fly=(P,q,t)=>{const p=bez(P,q),d=bez(P,Math.min(1,q+.01)).sub(bez(P,Math.max(0,q-.01))).normalize();dove.position.copy(p);dove.position.y+=.05*Math.sin(t*20);dove.rotation.set(0,Math.atan2(-d.z,d.x),0);dove.rotateZ(Math.asin(d.y)*.7+.12);dove.rotateX(.18*Math.sin(t*2))};

export function light(h,g,hi,kc,ki,kp,fc,fi,fp){hemi.color.set(h);hemi.groundColor.set(g);hemi.intensity=hi;key.color.set(kc);key.intensity=ki;key.position.copy(kp);fill.color.set(fc);fill.intensity=fi;fill.position.copy(fp)}
/* Ambientes listos: luz + cielo. f = relámpago 0..1 */
export function mood(n,o={}){const f=o.flash||0,sun=(o.sun||{tormenta:[-.80,.10,-.52],noche:[-.6,.5,-.6],amanecer:[-.80,.10,-.52],dia:[.62,.42,.66],nublado:[-.4,.4,-.6],atardecer:[.80,.09,-.55]}[n]);U.sun.value.set(...sun).normalize();const K=k=>U.sun.value.clone().multiplyScalar(k);
 const Z={tormenta:[1,0,0,1],noche:[0,0,0,1],amanecer:[0,0,0,1],atardecer:[0,0,0,.9],dia:[0,0,.92,1],nublado:[0,.62,.12,1]}[n];U.storm.value=Z[0];U.gray.value=Z[1];U.blue.value=Z[2];U.day.value=Z[3];U.flash.value=f;U.rbw.value=o.rainbow||0;U.night.value=n=='noche'?1:0;U.star.value=o.star||0;
 if(n=='tormenta')light('#5d7396','#0a1016',.62+f*1.2,'#a9c0ea',.85+f*7,new V3(f>.02?-14:9,24,f>.02?4:15),'#7f9ac8',.45+f*1.6,new V3(14,5,14));
 else if(n=='noche')light('#5a70a8','#141a2a',.75,'#a9bcf0',1.25,new V3(-10,22,12),'#7f95cc',.45,new V3(14,6,14));
 else if(n=='nublado')light('#a9bdd6','#33424e',1.3,'#ffe2bd',2.6,K(40),'#cfdcf0',.9,new V3(6,14,16));
 else if(n=='dia')light('#a8c4e8','#6a5a44',1.25,'#ffe0b4',4.3,K(42),'#cfe0ff',.35,new V3(-14,8,10));
 else light('#9fb0cc','#7a4a30',1.7,'#ffb36a',5.2,K(40).add(new V3(0,6,0)),'#ffc9a0',1.9,new V3(10,8,16))}
export function title(t,top,ref,out=3.0){if(t>=out)return;const a=1-sm(out-.4,out,t);X.save();X.globalAlpha=a;X.textAlign='center';X.textBaseline='middle';X.shadowColor='rgba(0,0,0,.9)';X.shadowBlur=26;X.shadowOffsetY=5;X.fillStyle='#ffd27a';X.font='900 112px Cinzel';X.font=`900 ${Math.min(112,112*960/X.measureText(top).width)}px Cinzel`;X.fillText(top,W/2,330);X.fillStyle='#fdf8ee';X.font='600 50px Cinzel';X.fillText(ref,W/2,424);X.restore()}
/* Última llamada de cada cuadro: dibuja, revela y pone los subtítulos. */
export function finish(t,{ex=1,rain=0,ray=0,fade=1}={}){const F=mFi.uniforms;F.ex.value=ex;F.rain.value=rain;F.ray.value=ray;F.fade.value=fade;cam.updateProjectionMatrix();cam.updateMatrixWorld();U.cam.value.copy(cam.position);sky.position.copy(cam.position);
 R.setRenderTarget(rA);R.clear();R.render(S,cam);
 mBr.uniforms.a.value=rA.texture;pass(mBr,b1);blur(b1,b2,W/4,H/4);mBl.uniforms.a.value=b1.texture;mBl.uniforms.d.value.set(0,0);pass(mBl,c1);blur(c1,c2,W/12,H/12);blur(c1,c2,W/12,H/12);
 const s3=U.sun.value.clone().multiplyScalar(500).add(cam.position).project(cam);F.a.value=rA.texture;F.b.value=b1.texture;F.c.value=c1.texture;F.sp.value.set(s3.x*.5+.5,s3.y*.5+.5);
 pass(mFi,null);X.drawImage(R.domElement,0,0);subs(t);}
// ---------- piezas de aldea y desierto (22 dic 2026) ----------
const shd=g=>{g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});return g};
const tex=c=>{const o=new T.CanvasTexture(c);o.wrapS=o.wrapT=T.RepeatWrapping;o.anisotropy=8;o.colorSpace=T.SRGBColorSpace;return o};
/* tela tejida a rayas: hue = base, st = raya */
export function cloth(hue=[74,52,38],st=[168,128,84]){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle=`rgb(${hue})`;x.fillRect(0,0,512,512);for(const[y,h,a]of[[40,26,.75],[84,8,.6],[200,14,.35],[290,40,.7],[346,8,.6],[440,12,.4]]){x.fillStyle=`rgba(${st},${a})`;x.fillRect(0,y,512,h)}
 for(let i=0;i<2600;i++){x.fillStyle=rnd()<.5?'rgba(20,10,4,.16)':'rgba(255,226,180,.09)';const h=rnd()<.5;x.fillRect(rnd()*512,rnd()*512,h?12+rnd()*30:1.4,h?1.4:12+rnd()*30)}return tex(c)}
let _ct;
/* tent(ancho,fondo,alto,{map}) tienda de pelo de cabra, abierta hacia +z */
export function tent(w=5,d=3.6,h=2.5,o={}){_ct??=cloth();const g=new T.Group(),m=M({map:o.map||_ct,roughness:.95}),e=h*.52,Y=(u,v)=>{const a=Math.abs(u);return(e+(h-e)*Math.pow(1-Math.abs(v),1.3))*(1-.10*Math.pow(Math.cos(cl(a/.6)*Math.PI/2),2)-.34*sm(.6,1,a))};
 const sf=(nu,nv,f,ru,rv)=>{const p=[],uv=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){p.push(...f(i/nu,j/nv));uv.push(i/nu*ru,j/nv*rv)}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i;ix.push(a,a+nu+1,a+1,a+1,a+nu+1,a+nu+2)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('uv',new T.Float32BufferAttribute(uv,2));q.setIndex(ix);q.computeVertexNormals();const s=new T.Mesh(q,m);g.add(s);return s};
 sf(36,18,(a,b)=>{const u=a*2-1,v=b*2-1;return[u*w/2,Y(u,v),v*d/2]},2,2);
 sf(24,4,(a,b)=>{const u=a*2-1;return[u*w/2,Y(u,-1)*b,-d/2-.10*(1-b)-.05*Math.sin(a*30)*(1-b)]},2,.8);
 for(const s of[1,-1])sf(14,4,(a,b)=>{const v=a*2-1;return[s*(w/2+.12*(1-b)+.04*Math.sin(a*22)*(1-b)),Y(s,v)*b,v*d/2]},1.4,.7);
 const pole=(x,y,z,r=.045)=>{const q=new T.Mesh(new T.CylinderGeometry(r*.8,r,y,7),mBeam);q.position.set(x,y/2,z);g.add(q)};for(const u of[.6,-.6]){pole(u*w/2,Y(u,0)+.10,0,.06);pole(u*w/2,Y(u,1)+.05,d/2-.03)}
 const rope=(a,b)=>{const q=new T.Mesh(new T.CylinderGeometry(.014,.014,a.distanceTo(b),5),M({color:'#8a7350'}));q.position.copy(a).add(b).multiplyScalar(.5);q.quaternion.setFromUnitVectors(new V3(0,1,0),b.clone().sub(a).normalize());g.add(q)};
 for(const u of[.6,-.6]){rope(new V3(u*w/2,Y(u,1),d/2),new V3(u*w/2*1.25,0,d/2+1.3));rope(new V3(u*w/2,Y(u,-1),-d/2),new V3(u*w/2*1.25,0,-d/2-1.1))}
 g.userData.Y=Y;shd(g);S.add(g);return g}
/* paja o hierba seca: n briznas en un montón w x d x h */
export function straw(n=500,w=1,d=.6,h=.12,col='#d8ae5c'){const g=new T.InstancedMesh(new T.CylinderGeometry(.007,.004,.34,4),M({color:col}),n),q=new T.Object3D(),c=new T.Color();for(let i=0;i<n;i++){const r=Math.sqrt(rnd()),a=rnd()*6.283;q.position.set(r*Math.cos(a)*w/2,rnd()*h*(1.1-r*r),r*Math.sin(a)*d/2);q.rotation.set(1.57+(rnd()-.5)*.9,rnd()*6.28,(rnd()-.5)*.7,'YXZ');const s=.6+rnd()*.8;q.scale.set(1,s,1);q.updateMatrix();g.setMatrixAt(i,q.matrix);g.setColorAt(i,c.setScalar(.65+rnd()*.5))}g.castShadow=g.receiveShadow=true;S.add(g);return g}
let _mw;
/* pesebre: comedero de madera con patas en aspa; la paja va en y≈.62 */
export function manger(s=1){_mw??=wood(3,512,256,[134,88,52]);const g=new T.Group(),m=M(_mw,4);for(const q of[1,-1]){const a=new T.Mesh(new T.BoxGeometry(1.25,.52,.05),m);a.position.set(0,.62,q*.25);a.rotation.x=q*.50;g.add(a);const r=new T.Mesh(new T.BoxGeometry(1.36,.07,.08),mBeam);r.position.set(0,.86,q*.385);g.add(r);
  const e=new T.Mesh(new T.BoxGeometry(.05,.36,.52),m);e.position.set(q*.58,.60,0);g.add(e);for(const k of[1,-1]){const l=new T.Mesh(new T.BoxGeometry(.08,1.12,.08),mBeam);l.position.set(q*.50,.46,0);l.rotation.x=k*.62;g.add(l)}}
 const st=straw(420,1.16,.62,.16);st.position.y=.66;g.add(st);shd(g);g.scale.setScalar(s);S.add(g);return g}
/* cuna baja de madera con balancín */
export function cradle(s=1){_mw??=wood(3,512,256,[134,88,52]);const g=new T.Group(),m=M(_mw,4);for(const q of[1,-1]){const a=new T.Mesh(new T.BoxGeometry(1.15,.36,.05),m);a.position.set(0,.42,q*.29);a.rotation.x=q*.22;g.add(a);const e=new T.Mesh(new T.BoxGeometry(.06,q>0?.72:.5,.62),m);e.position.set(q*.58,q>0?.54:.43,0);g.add(e);const r=new T.Mesh(new T.TorusGeometry(.62,.045,8,20,1.25),mBeam);r.rotation.set(0,Math.PI/2,0);r.rotation.order='YXZ';r.rotation.z=-Math.PI/2-.625;r.position.set(q*.44,.66,0);g.add(r)}
 const b=new T.Mesh(new T.BoxGeometry(1.1,.05,.48),m);b.position.y=.26;g.add(b);const c=new T.Mesh(new T.CapsuleGeometry(.20,.62,6,12),M({color:'#efe2c8'}));c.rotation.z=Math.PI/2;c.scale.set(.62,1,1.05);c.position.y=.36;g.add(c);shd(g);g.scale.setScalar(s);S.add(g);return g}
/* bebé envuelto en pañales, sin rostro. Acostado a lo largo de x */
export function baby(s=1){const g=new T.Group(),m=M({color:'#f6ecd8',emissive:'#ffdca0',emissiveIntensity:.22}),m2=M({color:'#dcc9a4'});const b=new T.Mesh(new T.CapsuleGeometry(.13,.34,8,16),m);b.rotation.z=Math.PI/2;b.scale.set(1,1,.92);g.add(b);const h=new T.Mesh(new T.SphereGeometry(.125,18,14),m);h.position.set(.31,.035,0);g.add(h);for(let i=0;i<5;i++){const r=new T.Mesh(new T.TorusGeometry(.128,.014,6,20),m2);r.position.x=-.20+i*.09;r.rotation.set(0,Math.PI/2+(i%2?.35:-.35),0);g.add(r)}shd(g);g.scale.setScalar(s);S.add(g);return g}
/* persona de rodillas, inclinada hacia +z (lean 0..1) */
export function kneel(o={}){const{h=1.4,c1='#7a5230',c2='#b08a5c',lean=.25}=o,g=new T.Group(),u=new T.Group(),m1=M({color:c1}),m2=M({color:c2});const L=(p,m)=>new T.Mesh(new T.LatheGeometry(p.map(a=>new T.Vector2(a[0],a[1])),20),m);
 const lo=L([[.40,0],[.40,.10],[.33,.30],[.24,.46]],m1);lo.scale.z=1.25;const bk=new T.Mesh(new T.SphereGeometry(.30,16,12),m1);bk.scale.set(1.12,.50,1.5);bk.position.set(0,.02,-.26);g.add(lo,bk);
 const to=L([[.25,0],[.225,.20],[.25,.44],[.20,.56],[.09,.63]],m1);to.scale.z=.8;const hd=new T.Mesh(new T.SphereGeometry(.13,16,12),M({color:'#8d5c3c'}));hd.position.set(0,.75,.045);const ho=new T.Mesh(new T.SphereGeometry(.172,18,14),m2);ho.scale.set(1,1.08,.95);ho.position.set(0,.765,-.02);const sh=new T.Mesh(new T.ConeGeometry(.27,.62,18,1,true),m2);sh.position.set(0,.43,-.03);sh.scale.z=.85;u.add(to,hd,ho,sh);for(const q of[1,-1]){const a=new T.Mesh(new T.CapsuleGeometry(.07,.42,4,8),m1);a.position.set(q*.22,.24,.19);a.rotation.set(-.95,0,-q*.18);u.add(a)}
 u.position.y=.40;u.rotation.x=lean;g.add(u);g.userData.up=u;shd(g);g.scale.setScalar(h);S.add(g);return g}
/* cántaro (Lathe) y cesto */
export function jar(s=1,col='#b0714a'){const g=new T.Group(),m=M({color:col,roughness:.7}),q=new T.Mesh(new T.LatheGeometry([[.0,0],[.15,0],[.26,.14],[.31,.32],[.27,.50],[.15,.62],[.13,.70],[.19,.76],[.16,.765],[.10,.70],[.11,.60]].map(a=>new T.Vector2(a[0],a[1])),26),m);g.add(q);for(const k of[1,-1]){const a=new T.Mesh(new T.TorusGeometry(.10,.025,7,14,3.3),m);a.position.set(k*.21,.58,0);a.rotation.z=k>0?-1.75:1.6;g.add(a)}shd(g);g.scale.setScalar(s);S.add(g);return g}
let _bk;export function basket(s=1){if(!_bk){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#6b4a26';x.fillRect(0,0,256,256);for(let j=0;j<16;j++)for(let i=0;i<16;i++){const v=130+rnd()*60|0;x.fillStyle=`rgb(${v+38},${v},${v*.55|0})`;(i+j)%2?x.fillRect(i*16+1,j*16+3,15,10):x.fillRect(i*16+4,j*16+1,8,15)}_bk=tex(c);_bk.repeat.set(4,1)}
 const g=new T.Group(),m=M({map:_bk,bumpMap:_bk},4),q=new T.Mesh(new T.LatheGeometry([[0,.02],[.24,.02],[.31,.16],[.36,.36],[.33,.37],[.28,.18],[.0,.10]].map(a=>new T.Vector2(a[0],a[1])),28),m),r=new T.Mesh(new T.TorusGeometry(.35,.026,8,30),M({color:'#8f6a38'}));r.rotation.x=Math.PI/2;r.position.y=.37;g.add(q,r);shd(g);g.scale.setScalar(s);S.add(g);return g}
/* luz suave que siempre mira a la cámara: glow(radio,[r,g,b]); intensidad con .material.uniforms.k.value */
export function glow(r=1,c=[1,.7,.35],k=1){const o=new T.Mesh(new T.PlaneGeometry(2*r,2*r),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{c:{value:new V3(...c)},k:{value:k}},vertexShader:`varying vec2 u;void main(){u=uv*2.-1.;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy*vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));gl_Position=projectionMatrix*p;}`,fragmentShader:`varying vec2 u;uniform vec3 c;uniform float k;void main(){float d=length(u);gl_FragColor=vec4(c*k*pow(max(1.-d,0.),2.6),1.);}`}));S.add(o);return o}
/* haz de luz vertical que baja del cielo hasta su origen: beam(r abajo, r arriba, alto) */
export function beam(r0=1.2,r1=.5,h=30,c=[1,.82,.5],k=1){const g=new T.CylinderGeometry(r1,r0,h,40,1,true);g.translate(0,h/2,0);const o=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{c:{value:new V3(...c)},k:{value:k},t:U.t},vertexShader:`varying vec2 u;varying vec3 n,v;void main(){u=uv;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=-normalize(p.xyz);gl_Position=projectionMatrix*p;}`,fragmentShader:`varying vec2 u;varying vec3 n,v;uniform vec3 c;uniform float k,t;void main(){float e=pow(abs(dot(normalize(n),v)),1.6);float s=.8+.2*sin(u.x*50.+t*.7)*sin(u.x*23.-t*.5);gl_FragColor=vec4(c*k*e*s*mix(1.,.45,u.y)*smoothstep(0.,.02,u.y),1.);}`}));S.add(o);return o}
/* motas de luz o polvo: motes(n,[ancho,alto,fondo],tamaño,[r,g,b]); .userData.tick(t,intensidad,subida) */
export function motes(n=300,b=[10,6,10],sz=.05,c=[1,.8,.5]){const p=new Float32Array(n*3),a=new Float32Array(n*2);for(let i=0;i<n;i++){p[i*3]=(rnd()-.5)*b[0];p[i*3+1]=rnd()*b[1];p[i*3+2]=(rnd()-.5)*b[2];a[i*2]=rnd();a[i*2+1]=rnd()}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('a',new T.BufferAttribute(a,2));const o=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0},k:{value:1},v:{value:.1},b:{value:new V3(...b)},s:{value:sz},c:{value:new V3(...c)}},vertexShader:`attribute vec2 a;uniform float t,v,s,k;uniform vec3 b;varying float q;void main(){vec3 p=position;p.y=mod(p.y+t*v*(.5+a.x),b.y);p.x+=.25*sin(t*.6+a.y*40.);p.z+=.25*cos(t*.5+a.x*40.);float e=p.y/b.y;q=k*(.55+.45*sin(t*(1.+2.*a.x)+a.y*60.))*smoothstep(0.,.12,e)*smoothstep(1.,.75,e);vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=s*(.5+a.y)*2300./-m.z;}`,fragmentShader:`uniform vec3 c;varying float q;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*q*pow(max(1.-d,0.),1.8)*3.,1.);}`}));o.frustumCulled=false;o.userData.tick=(t,k=1,v=.1)=>{const u=o.material.uniforms;u.t.value=t;u.k.value=k;u.v.value=v};S.add(o);return o}
/* agrupa piezas en un decorado que se enciende y se apaga entero */
export function setOf(...a){const g=new T.Group();a.flat().forEach(o=>g.add(o));S.add(g);return g}
/* muchas copias baratas de una pieza: copies(grupo,[[x,y,z,giro,escala],...]). La pieza original se retira de la escena */
export function copies(g,L){const o=new T.Group();g.position.set(0,0,0);g.rotation.set(0,0,0);g.updateMatrixWorld(true);const q=new T.Object3D(),m=new T.Matrix4();g.traverse(c=>{if(!c.isMesh||c.isInstancedMesh)return;const k=new T.InstancedMesh(c.geometry,c.material,L.length);L.forEach(([x,y,z,r=0,s=1],i)=>{q.position.set(x,y,z);q.rotation.set(0,r,0);q.scale.setScalar(s);q.updateMatrix();k.setMatrixAt(i,m.multiplyMatrices(q.matrix,c.matrixWorld))});k.castShadow=k.receiveShadow=true;k.frustumCulled=false;o.add(k)});g.removeFromParent();S.add(o);return o}
/* granos sueltos: grains(n,(i)=>[x,y,z],tamaño,color). Ordénalos por cercanía y sube .count para que se extiendan */
export function grains(n,f,sz=.03,col='#fff6e2',em=.25,det=1){const g=new T.InstancedMesh(new T.IcosahedronGeometry(1,det),new T.MeshStandardMaterial({color:col,roughness:.55,emissive:col,emissiveIntensity:em}),n),q=new T.Object3D();for(let i=0;i<n;i++){q.position.set(...f(i));q.rotation.set(rnd()*6,rnd()*6,0);const s=sz*(.55+rnd()*.9);q.scale.set(s,s*.6,s);q.updateMatrix();g.setMatrixAt(i,q.matrix)}g.castShadow=false;g.receiveShadow=true;g.frustumCulled=false;S.add(g);return g}
/* neblina baja hecha de jirones suaves: mist(n,[ancho,alto,fondo],[r,g,b]); .userData.tick(t,opacidad) */
export function mist(n=90,b=[26,1.2,14],c=[.85,.88,.95]){const g=new T.InstancedBufferGeometry(),p=new T.PlaneGeometry(1,1);g.index=p.index;g.attributes.position=p.attributes.position;g.attributes.uv=p.attributes.uv;const o=new Float32Array(n*3),a=new Float32Array(n*3);for(let i=0;i<n;i++){o.set([(rnd()-.5)*b[0],.25+rnd()*b[1],(i/n-.5)*b[2]],i*3);a.set([4+rnd()*5,.9+rnd()*1.1,rnd()*50],i*3)}g.setAttribute('o',new T.InstancedBufferAttribute(o,3));g.setAttribute('a',new T.InstancedBufferAttribute(a,3));g.instanceCount=n;
 const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},k:{value:1},c:{value:new V3(...c)}},vertexShader:`attribute vec3 o,a;uniform float t;varying vec2 u;varying float q,y;void main(){u=uv*2.-1.;q=a.z;vec4 p=modelViewMatrix*vec4(o+vec3(sin(t*.25+a.z)*.8,0.,0.),1.);y=smoothstep(2.5,5.5,-p.z)*smoothstep(.02,.75,o.y+position.y*a.y);p.xy+=position.xy*a.xy;p.z+=.4;gl_Position=projectionMatrix*p;}`,fragmentShader:NOISE+`varying vec2 u;varying float q,y;uniform float t,k;uniform vec3 c;void main(){float r=max(1.-length(u),0.);float f=fbm(u*vec2(1.6,1.)+q+t*.08);gl_FragColor=vec4(c,k*y*.40*r*r*(3.-2.*r)*smoothstep(.2,.7,f));}`}));m.frustumCulled=false;m.userData.tick=(t,k)=>{m.material.uniforms.t.value=t;m.material.uniforms.k.value=k;m.visible=k>.003};S.add(m);return m}
/* encina o árbol frondoso: oak(escala) */
export function oak(s=1){const g=new T.Group(),tr=M({color:'#5a4030'}),lf=[M({color:'#5c6b32'}),M({color:'#6f7d3a'}),M({color:'#4a5a2c'})];const br=(a,b,r0,r1)=>{const q=new T.Mesh(new T.CylinderGeometry(r1,r0,a.distanceTo(b),9),tr);q.position.copy(a).add(b).multiplyScalar(.5);q.quaternion.setFromUnitVectors(new V3(0,1,0),b.clone().sub(a).normalize());g.add(q)};const c=new V3(.1,1.7,0);br(new V3(0,-.2,0),c,.34,.22);
 for(let i=0;i<6;i++){const a=i*1.05+rnd()*.4,e=new V3(Math.cos(a)*(1.1+rnd()*.6),2.7+rnd()*.7,Math.sin(a)*(1.0+rnd()*.5));br(c,e,.16,.07)}
 for(let i=0;i<34;i++){const a=rnd()*6.28,r=1.9*Math.sqrt(rnd()),y=3.1+rnd()*1.25*(1-r/3.2),k=.42+rnd()*.42,q=new T.IcosahedronGeometry(k,2),p=q.attributes.position;for(let j=0;j<p.count;j++){const x=p.getX(j),yy=p.getY(j),z=p.getZ(j),f=1+.45*(fb(x*4+i,z*4+yy*3)-.5);p.setXYZ(j,x*f,yy*f*.72,z*f)}q.computeVertexNormals();const o=new T.Mesh(q,lf[i%3]);o.position.set(Math.cos(a)*r,y,Math.sin(a)*r);g.add(o)}
 g.traverse(o=>{o.castShadow=o.receiveShadow=true});g.scale.setScalar(s);S.add(g);return g}
/* brazos de una figura de pie: hold(fig,k) k=0 caídos, k=1 sosteniendo algo delante del pecho */
export const hold=(g,k)=>g.userData.br.forEach(([a,q])=>{a.position.set(q*mix(.27,.17,k),mix(.98,.96,k),mix(.06,.20,k));a.rotation.set(mix(-.35,-1.25,k),0,mix(q*.22,-q*.55,k))});
/* persona dormida bajo una manta, acostada a lo largo de x (cabeza en +x). .userData.up respira */
export function sleeper(o={}){const{h=1.4,c1='#6d4a30',c2='#a98a62',map}=o,g=new T.Group(),u=new T.Group(),m=M(map?{map}:{color:c1}),mt=new T.Mesh(new T.BoxGeometry(1.95,.10,.86),M({color:'#c9b083'}));mt.position.set(-.05,.05,0);{const cu=new T.CatmullRomCurve3([[0,-1.04],[.13,-1.02],[.185,-.90],[.17,-.74],[.215,-.50],[.25,-.30],[.255,-.08],[.24,.14],[.285,.34],[.25,.48],[.12,.56],[0,.57]].map(a=>new V3(a[0],a[1],0))),q=new T.Mesh(new T.LatheGeometry(cu.getPoints(40).map(v=>new T.Vector2(Math.max(0,v.x),v.y)),26),m);q.rotation.z=-Math.PI/2;q.scale.set(.86,1,1.22);q.position.y=.24;u.add(q)}const br=new T.Mesh(new T.CapsuleGeometry(.065,.34,5,9),M({color:c1}));br.rotation.set(0,.5,1.35);br.position.set(.22,.47,.20);u.add(br);const al=new T.Mesh(new T.CapsuleGeometry(.11,.36,6,12),M({color:'#e2d3b0'}));al.rotation.x=Math.PI/2;al.scale.set(1.3,1,.7);al.position.set(.70,.15,0);const hd=new T.Mesh(new T.SphereGeometry(.135,16,12),M({color:'#8d5c3c'}));hd.position.set(.67,.30,.03);const ho=new T.Mesh(new T.SphereGeometry(.17,18,14),M({color:c2}));ho.scale.set(.95,1,1.05);ho.position.set(.72,.29,-.02);g.add(mt,u,al,hd,ho);g.userData.up=u;g.traverse(q=>{q.castShadow=q.receiveShadow=true});g.scale.setScalar(h);S.add(g);return g}
/* una figura de pie lleva al bebé en brazos: carry(fig,baby) después de colocarla */
export const carry=(g,b,k=1)=>{const h=g.scale.x,a=g.rotation.y;hold(g,k);b.visible=true;b.position.set(g.position.x+Math.sin(a)*.30*h,g.position.y+1.02*h,g.position.z+Math.cos(a)*.30*h);b.rotation.set(0,a,.16,'XYZ')};
/* columna de templo o palacio: column(alto,radio,{color,cap}) */
let _cl;export function column(h=6,r=.42,o={}){_cl??=stone(10,512,1024,[226,206,172],.10);const g=new T.Group(),m=M({..._cl,color:o.color||'#fff'},3),mc=M({color:o.cap||'#e0b660',metalness:.35,roughness:.42}),add=(q,mm,y)=>{const a=new T.Mesh(q,mm);a.position.y=y;g.add(a)};add(new T.CylinderGeometry(r*.88,r,h,22),m,h/2);add(new T.BoxGeometry(r*2.7,.24,r*2.7),m,.12);add(new T.CylinderGeometry(r*1.12,r*1.12,.16,22),m,.32);add(new T.CylinderGeometry(r*1.30,r*.9,.42,22),mc,h-.12);add(new T.BoxGeometry(r*3,.22,r*3),m,h+.18);g.traverse(q=>{q.castShadow=q.receiveShadow=true});S.add(g);return g}

// ---------- más piezas (23 dic 2026) ----------
/* roca irregular apoyada en y=0: roca(ancho,alto,fondo,semilla) */
let _rc;export function roca(w,h,d,sem=1,det=4){_rc??=stone(5,1024,1024,[186,168,140],.05);const q=new T.IcosahedronGeometry(1,det),p=q.attributes.position,f=x=>Math.sign(x)*Math.pow(Math.abs(x),.62);for(let i=0;i<p.count;i++){const X=f(p.getX(i)),Y=f(p.getY(i)),Z=f(p.getZ(i)),b=1+.26*(fb(X*1.4+sem+9,Y*1.7+Z*1.3+sem+9)-.5)+.08*(fb(X*5+sem+9,Y*5+Z*4+9)-.5),t=1-.16*sm(-.2,1,Y);p.setXYZ(i,X*b*w/2*t,Y*b*h/2,Z*b*d/2*t)}q.computeVertexNormals();const o=new T.Mesh(q,M({..._rc},5));o.castShadow=o.receiveShadow=true;o.position.y=h/2-.1;const g=new T.Group();g.add(o);S.add(g);return g}
/* brazos en alto (k 0..1): alza para figuras de pie, alzaK para kneel */
export const alza=(g,k)=>g.userData.br.forEach(([a,q])=>{a.position.set(q*mix(.27,.30,k),mix(.98,1.40,k),mix(.06,.10,k));a.rotation.set(mix(-.35,.30,k),0,mix(q*.22,-q*.42,k))});
export const alzaK=(g,k)=>{const u=g.userData.up;(g.userData.br??=u.children.slice(-2)).forEach((a,i)=>{const q=i?-1:1;a.position.set(q*mix(.22,.27,k),mix(.24,.66,k),mix(.19,.12,k));a.rotation.set(mix(-.95,.32,k),0,mix(-q*.18,-q*.40,k))})};
/* soldado con lanza y escudo redondo */
export function soldier(o={}){const g=fig({h:1.6,c1:'#5a2f2a',c2:'#b08a44',...o}),l=new T.Mesh(new T.CylinderGeometry(.018,.022,2.5,5),M({color:'#4a3322'})),p=new T.Mesh(new T.ConeGeometry(.055,.26,6),M({color:'#c9c2b0',metalness:.6,roughness:.35})),e=new T.Mesh(new T.CylinderGeometry(.33,.33,.06,20),M({color:o.sh||'#b98a3e',metalness:.5,roughness:.35}));l.position.set(.42,1.18,.12);p.position.set(.42,2.55,.12);e.position.set(-.26,.95,.30);e.rotation.x=Math.PI/2;g.add(l,p,e);g.traverse(q=>{q.castShadow=q.receiveShadow=true});return g}
/* caballo que mira a +z: horse(escala,color,crin). .userData.go(fase,k) mueve las patas */
export function horse(s=1,c='#6b4128',cr='#23140d'){const g=new T.Group(),m=M({color:c}),m2=M({color:cr}),ad=(q,mm,x,y,z,rx=0,rz=0,p=g)=>{const o=new T.Mesh(q,mm);o.position.set(x,y,z);o.rotation.set(rx,0,rz);p.add(o);return o};
 const b=ad(new T.CapsuleGeometry(.31,.86,8,18),m,0,1.22,0,Math.PI/2);b.scale.set(.92,1,1.05);ad(new T.SphereGeometry(.335,16,12),m,0,1.27,-.44);ad(new T.SphereGeometry(.31,16,12),m,0,1.25,.44);ad(new T.CylinderGeometry(.125,.235,.82,14),m,0,1.66,.70,.55);const hd=ad(new T.CapsuleGeometry(.115,.36,6,14),m,0,1.97,1.06,2.05);hd.scale.set(.9,1,1.1);ad(new T.SphereGeometry(.085,10,8),m2,0,1.87,1.29);for(const q of[1,-1])ad(new T.ConeGeometry(.04,.15,7),m,q*.065,2.16,.90);ad(new T.BoxGeometry(.055,.86,.17),m2,0,1.76,.55,.55);const co=ad(new T.ConeGeometry(.095,.86,9),m2,0,1.02,-.86,.28);co.rotation.x=Math.PI+.22;
 const L=[];for(const[x,z]of[[.17,.45],[-.17,.45],[.18,-.46],[-.18,-.46]]){const l=new T.Group();l.position.set(x,1.08,z);ad(new T.CylinderGeometry(.095,.062,.56,9),m,0,-.26,0,0,0,l);const r=new T.Group();r.position.y=-.54;ad(new T.CylinderGeometry(.056,.046,.46,8),m,0,-.22,0,0,0,r);ad(new T.CylinderGeometry(.062,.075,.10,9),m2,0,-.49,.01,0,0,r);l.add(r);g.add(l);L.push([l,r])}
 g.userData.go=(f,k=1)=>L.forEach(([l,r],i)=>{const a=f+[0,3.14,3.6,.5][i];l.rotation.x=.42*k*Math.sin(a);r.rotation.x=.55*k*Math.max(0,Math.cos(a))});g.traverse(o=>{o.castShadow=o.receiveShadow=true});g.scale.setScalar(s);S.add(g);return g}
/* carro de guerra que mira a +z (el tiro sale hacia delante). .userData.roll(ángulo) gira las ruedas */
export function chariot(s=1,c='#8a2f28'){const g=new T.Group(),m=M({color:c}),o=M({color:'#c9973f',metalness:.55,roughness:.35}),w=M({color:'#4d2f1c'}),R=[],ad=(q,mm,x,y,z,p=g)=>{const a=new T.Mesh(q,mm);a.position.set(x,y,z);p.add(a);return a};
 ad(new T.BoxGeometry(1.0,.09,1.0),w,0,.56,0);{const q=new T.CylinderGeometry(.56,.52,.72,26,1,true,-Math.PI/2,Math.PI),a=ad(q,m,0,.95,-.02);a.scale.z=1.05;const r=ad(new T.TorusGeometry(.56,.032,8,28,Math.PI),o,0,1.31,-.02);r.rotation.x=Math.PI/2;const r2=ad(new T.TorusGeometry(.53,.028,8,28,Math.PI),o,0,.62,-.02);r2.rotation.x=Math.PI/2}
 for(const q of[1,-1]){const a=new T.Group();a.position.set(q*.66,.50,-.05);const t=ad(new T.TorusGeometry(.46,.045,8,30),w,0,0,0,a);t.rotation.y=Math.PI/2;for(let i=0;i<4;i++){const e=ad(new T.CylinderGeometry(.022,.022,.9,6),w,0,0,0,a);e.rotation.x=i*Math.PI/4}const h=ad(new T.CylinderGeometry(.08,.08,.18,12),o,0,0,0,a);h.rotation.z=Math.PI/2;g.add(a);R.push(a)}const e=ad(new T.CylinderGeometry(.035,.035,1.4,7),w,0,.50,-.05);e.rotation.z=Math.PI/2;const v=ad(new T.CylinderGeometry(.035,.04,2.5,7),w,0,.80,1.6);v.rotation.x=Math.PI/2-.14;const y=ad(new T.CylinderGeometry(.03,.03,1.25,7),w,0,1.0,2.55);y.rotation.z=Math.PI/2;
 g.userData.roll=a=>R.forEach(q=>q.rotation.x=a);g.traverse(q=>{q.castShadow=q.receiveShadow=true});g.scale.setScalar(s);S.add(g);return g}
/* llamas de hoguera u horno: flames(ancho,alto,capas). .userData.tick(t,intensidad 0..1.5) */
export function flames(w=2,h=2,n=3,c=[1,.42,.09]){const g=new T.Group(),L=[];for(let i=0;i<n;i++){const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:{value:0},k:{value:1},s:{value:i*7.3},c:{value:new V3(...c)}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:NOISE+`varying vec2 u;uniform float t,k,s;uniform vec3 c;void main(){vec2 p=vec2((u.x-.5)*2.,u.y);float n=fbm(vec2(p.x*2.6+s,p.y*2.3-t*2.4+s))*.65+fbm(vec2(p.x*6.+s,p.y*5.-t*4.2))*.35;p.x+=(n-.5)*.5*u.y;float e=1.-smoothstep(.35,1.,abs(p.x));float f=n*1.75*e-u.y*1.12+.10;f=smoothstep(.0,.55,f)*smoothstep(0.,.06,u.y);vec3 q=mix(c,vec3(1.,.66,.22),smoothstep(.35,1.,f));gl_FragColor=vec4(q*f*k*2.4,1.);}`}));o.position.set(0,h/2,-i*.28);g.add(o);L.push(o)}g.userData.tick=(t,k=1)=>L.forEach((o,i)=>{o.material.uniforms.t.value=t+i*3.1;o.material.uniforms.k.value=k/(1+i*.25)});S.add(g);return g}
/* ondas en el agua: ripples(radio). .userData.tick(fase 0..1) */
export function ripples(r=2,n=3){const g=new T.Group(),L=[];for(let i=0;i<n;i++){const o=new T.Mesh(new T.RingGeometry(.90,1,56),new T.MeshBasicMaterial({color:'#dff2f4',transparent:true,depthWrite:false}));o.rotation.x=-Math.PI/2;g.add(o);L.push(o)}g.userData.tick=(q,a=1)=>L.forEach((o,i)=>{const v=cl((q-i*.14)/(1-i*.14));o.scale.setScalar(.25+r*Math.sqrt(v));o.material.opacity=.55*a*Math.pow(1-v,1.4)*sm(0,.05,v);o.visible=v>0&&v<1});S.add(g);return g}
/* cañas y juncos de ribera: reeds(n,(i)=>[x,y,z]) */
export function reeds(n,f){const g=new T.InstancedMesh(new T.CylinderGeometry(.006,.02,1,4),M({color:'#7f8f45'}),n),q=new T.Object3D(),c=new T.Color();for(let i=0;i<n;i++){const[x,y,z]=f(i),s=.8+rnd()*1.1;q.position.set(x,y+s*.45,z);q.rotation.set((rnd()-.5)*.35,0,(rnd()-.5)*.35);q.scale.set(1.3,s,1.3);q.updateMatrix();g.setMatrixAt(i,q.matrix);g.setColorAt(i,c.setRGB(.7+rnd()*.5,.75+rnd()*.4,.6))}g.castShadow=true;g.receiveShadow=true;S.add(g);return g}
// ---------- camello (24 dic 2026) ----------
/* camello que mira a +z, con montura y borlas: camel(escala,color,manta). .userData.go(fase,k) mueve las patas; el asiento queda en y=2.12 */
export function camel(s=1,c='#b98a56',mt=['#7a2436','#e0b45a']){const g=new T.Group(),m=M({color:c,roughness:.95}),m2=M({color:'#7d5a36'}),a1=M({color:mt[0]}),a2=M({color:mt[1]}),ad=(q,mm,x,y,z,p=g)=>{const o=new T.Mesh(q,mm);o.position.set(x,y,z);p.add(o);return o};
 const b=ad(new T.SphereGeometry(.5,22,16),m,0,1.52,0);b.scale.set(.80,.78,1.62);const h=ad(new T.SphereGeometry(.34,18,14),m,0,1.93,-.06);h.scale.set(.80,1.15,1.05);ad(new T.SphereGeometry(.33,16,12),m,0,1.55,.56);
 {const cu=new T.CatmullRomCurve3([[0,1.50,.70],[0,1.34,1.02],[0,1.58,1.32],[0,2.08,1.42],[0,2.30,1.50]].map(a=>new V3(...a))),q=new T.TubeGeometry(cu,22,1,12),p=q.attributes.position,v=new V3(),w=new V3();for(let i=0;i<p.count;i++){const k=Math.floor(i/13)/22;cu.getPointAt(k,w);v.fromBufferAttribute(p,i).sub(w).multiplyScalar(mix(.24,.12,Math.pow(k,.7))).add(w);p.setXYZ(i,v.x,v.y,v.z)}q.computeVertexNormals();ad(q,m,0,0,0)}
 const hd=ad(new T.CapsuleGeometry(.115,.26,6,14),m,0,2.33,1.66);hd.rotation.x=1.75;hd.scale.set(.92,1,1.05);ad(new T.SphereGeometry(.10,12,9),m2,0,2.27,1.86).scale.set(1,.8,1);for(const q of[1,-1]){const o=ad(new T.ConeGeometry(.035,.12,7),m,q*.09,2.46,1.50);o.rotation.x=-.5}
 const br=ad(new T.TorusGeometry(.128,.018,6,18),a1,0,2.32,1.72);br.rotation.x=.18;const t=ad(new T.CylinderGeometry(.028,.018,.55,6),m2,0,1.35,-.84);t.rotation.x=.25;ad(new T.SphereGeometry(.055,8,6),m2,0,1.08,-.91);
 const ma=ad(new T.SphereGeometry(.5,24,10,0,6.283,0,1.45),a1,0,1.585,-.05);ma.scale.set(.86,.92,1.02);const rb=ad(new T.TorusGeometry(.5,.032,7,34),a2,0,1.645,-.05);rb.rotation.x=Math.PI/2;rb.scale.set(.865,1.03,1);for(let i=0;i<14;i++){const a=i/14*6.283,o=ad(new T.ConeGeometry(.028,.15,6),a2,Math.cos(a)*.435,1.55,-.05+Math.sin(a)*.52);o.rotation.x=Math.PI}
 ad(new T.BoxGeometry(.42,.12,.50),a2,0,2.10,-.08);ad(new T.BoxGeometry(.44,.26,.10),a1,0,2.22,-.34);for(const q of[1,-1]){const o=ad(new T.SphereGeometry(.21,14,10),a2,q*.46,1.50,-.12);o.scale.set(.62,1.05,1.05);ad(new T.TorusGeometry(.13,.022,6,16),a1,q*.53,1.60,-.12).rotation.y=Math.PI/2}
 const L=[];for(const[x,z]of[[.21,.50],[-.21,.50],[.21,-.52],[-.21,-.52]]){const l=new T.Group();l.position.set(x,1.38,z);ad(new T.CylinderGeometry(.125,.07,.74,10),m,0,-.33,0,l);const r=new T.Group();r.position.y=-.70;ad(new T.SphereGeometry(.082,10,8),m,0,0,0,r);ad(new T.CylinderGeometry(.062,.05,.62,9),m,0,-.31,0,r);const p=ad(new T.SphereGeometry(.095,12,8),m2,0,-.64,.03,r);p.scale.set(1,.45,1.25);l.add(r);g.add(l);L.push([l,r])}
 g.userData.go=(f,k=1)=>L.forEach(([l,r],i)=>{const a=f+[0,3.14,.45,3.59][i];l.rotation.x=.34*k*Math.sin(a);r.rotation.x=.55*k*Math.max(0,Math.cos(a))});g.traverse(o=>{o.castShadow=o.receiveShadow=true});g.scale.setScalar(s);S.add(g);return g}
/* estrella con destellos que siempre mira a la cámara: estrella(radio). Intensidad en .material.uniforms.k.value */
export function estrella(r=10,k=1,c=[1,.90,.68]){const o=new T.Mesh(new T.PlaneGeometry(2*r,2*r),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{c:{value:new V3(...c)},k:{value:k},t:U.t},vertexShader:`varying vec2 u;void main(){u=uv*2.-1.;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy;gl_Position=projectionMatrix*p;}`,fragmentShader:`varying vec2 u;uniform vec3 c;uniform float k,t;void main(){float d=length(u),f=max(1.-d,0.);float a=exp(-abs(u.x)*90.)*pow(max(1.-abs(u.y),0.),3.)+exp(-abs(u.y)*90.)*pow(max(1.-abs(u.x)*1.35,0.),3.);vec2 q=mat2(.7071,.7071,-.7071,.7071)*u;a+=.45*(exp(-abs(q.x)*110.)*pow(max(1.-abs(q.y)*1.9,0.),3.)+exp(-abs(q.y)*110.)*pow(max(1.-abs(q.x)*1.9,0.),3.));float w=.88+.12*sin(t*3.1)*sin(t*1.7+1.);gl_FragColor=vec4(k*w*(c*(.30*pow(f,3.5)+1.5*a*f)+vec3(9.)*smoothstep(.055,.02,d)),1.);}`}));o.frustumCulled=false;S.add(o);return o}
