// DECORADO: la cima del monte Carmelo sobre el mar, el altar de doce piedras y la multitud (1 Reyes 18)
import {T,V3,S,sm,mix,rnd,seed,stone,wood,M,nb,fb,terrain,mixc,fig,kneel,oak,glow,beam,motes,copies,setOf,jar,roca,flames} from './kit3d.js';
const HY=Math.hypot;seed(1812);
export const AX=0,AZ=-2.2,RZ=2.15;                                            // centro del altar y radio de la zanja
export const AB=[-13,-9];                                                     // el altar de Baal
export let cava=1;
const base=(x,z)=>{const r=HY(x,z+2);return(fb(x*.16+2,z*.16)-.5)*1.3*sm(8,20,r)+(fb(x*.7,z*.7)-.5)*.05-38*sm(-26,-62,z)-16*sm(26,75,Math.abs(x))+(fb(x*.05+7,z*.05)-.45)*7*sm(16,42,r)*(1-sm(-26,-40,z))};
export const zanja=(x,z)=>{const d=Math.abs(HY(x-AX,z-AZ)-RZ);return .40*(1-sm(.16,.40,d))};
export const th=(x,z)=>base(x,z)-zanja(x,z);
export const put=(g,x,z,r=0,dy=0)=>{g.visible=true;g.position.set(x,base(x,z)+dy,z);g.rotation.set(0,r,0);return g};
const col=(k,sl,y,x,z)=>{const w=1-sm(.35,.9,Math.abs(HY(x-AX,z-AZ)-RZ));return mixc(mixc(mixc([.40,.27,.17],[.62,.46,.30],k),[.27,.25,.12],sm(.52,.72,fb(x*.12+2,z*.12)*.7+fb(x*.9,z*.9+4)*.3)*.7*sm(4,9,HY(x,z+2))),[.26,.16,.10],.75*w).map(v=>v*(.68+.32*sl))};
const cerca=f=>terrain(f,col,{n:270,size:36,cz:-6});
export const suelo=cerca(th),sueloL=terrain(base,(k,sl,y,x,z)=>col(k,sl,y,x+60,z),{n:200,size:36,cz:-6}),lejos=terrain((x,z)=>base(x,z)-1.0*(1-sm(15,18,Math.max(Math.abs(x),Math.abs(z+6)))),col,{n:230,size:260,cz:-20,shadow:false});
// ---------- el altar: doce piedras, siete abajo y cinco arriba ----------
seed(12);export const piedras=[];const PP=[];for(let i=0;i<7;i++){const a=i/7*6.283+.3;PP.push([Math.cos(a)*.62,0,Math.sin(a)*.62,.72,.52,.62,a])}for(let i=0;i<5;i++){const a=i/5*6.283+.75;PP.push([Math.cos(a)*.42,.46,Math.sin(a)*.42,.72,.46,.62,a])}
PP.forEach(([x,y,z,w,h,d,a],i)=>{const r=roca(w,h,d,i*3+1,3);r.userData.b=[AX+x,y,AZ+z];r.rotation.y=-a;piedras.push(r)});
const mL=M({color:'#6b4426'});export const lena=(()=>{const g=[];for(let c=0;c<3;c++)for(let i=0;i<4;i++){const o=new T.Mesh(new T.CylinderGeometry(.065,.075,1.25-.1*c,9),mL),q=(i-1.5)*.27;o.rotation.set(c%2?0:Math.PI/2,0,c%2?Math.PI/2:0);o.rotation.y=(rnd()-.5)*.12;o.position.set(c%2?0:q,.98+c*.13,c%2?q:0);o.castShadow=o.receiveShadow=true;g.push(o)}const s=setOf(...g);s.position.set(AX,0,AZ);return s})();
// ---------- agua ----------
export const mAg=new T.ShaderMaterial({transparent:true,uniforms:{t:{value:0},c:{value:new V3(1,.62,.34)}},vertexShader:`varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:`varying vec3 w;uniform float t;uniform vec3 c;void main(){vec2 p=w.xz;float a=0.;vec2 g=vec2(0.);for(int i=0;i<6;i++){float f=float(i),an=f*2.1+.4;vec2 d=vec2(cos(an),sin(an));float k=5.+f*3.7,h=dot(p,d)*k-t*(2.+f*.7);g+=d*cos(h)*(.075-.008*f);}vec3 N=normalize(vec3(-g.x,1.,-g.y)),V=normalize(cameraPosition-w);float F=.04+.96*pow(1.-max(dot(N,V),0.),4.);vec3 R=reflect(-V,N);vec3 sk=mix(c,vec3(.14,.20,.32),clamp(R.y*1.3,0.,1.));vec3 q=mix(vec3(.035,.085,.10),sk,clamp(F*.85+.05,0.,1.))+c*1.1*pow(max(dot(R,normalize(vec3(-.3,.22,-.93))),0.),60.);gl_FragColor=vec4(q,.93);}`});
export const agua=new T.Mesh(new T.RingGeometry(RZ-.36,RZ+.36,90,4),mAg);agua.rotation.x=-Math.PI/2;agua.receiveShadow=true;S.add(agua);
const mCh=new T.MeshStandardMaterial({color:'#c6e6f2',roughness:.12,emissive:'#86bcd2',emissiveIntensity:.40,transparent:true,opacity:.62});
export const chorros=[0,1,2,3].map(()=>{const o=new T.Mesh(new T.CylinderGeometry(.045,.085,1,12),mCh);S.add(o);return o});
/* el agua que baja por las piedras: una falda fina con hilos que corren */
export const moja=(()=>{const q=new T.LatheGeometry([[.30,1.02],[.62,.99],[.80,.86],[.90,.62],[1.00,.42],[1.07,.20],[1.10,.0]].map(a=>new T.Vector2(...a)),72),p=q.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),k=1+.07*(fb(Math.cos(a)*2.4+5,Math.sin(a)*2.4+p.getY(i)*2)-.5)*2;p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}q.computeVertexNormals();
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:{value:0},k:{value:1}},vertexShader:`varying vec2 u;varying vec3 n,v;void main(){u=uv;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=-normalize(p.xyz);gl_Position=projectionMatrix*p;}`,
 fragmentShader:`varying vec2 u;varying vec3 n,v;uniform float t,k;float h(vec2 p){uvec2 q=uvec2(ivec2(p))*uvec2(1597334673u,3812015801u);uint n=(q.x^q.y)*1597334673u;return float(n>>8)/16777216.;}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){float y=u.y,w=u.x*62.+.8*vn(vec2(u.x*30.,y*3.));float a=vn(vec2(w,y*2.2-t*2.6))*.6+vn(vec2(w*2.3,y*5.-t*4.4))*.4;a=smoothstep(.46,.78,a);float e=pow(1.-abs(dot(normalize(n),v)),2.);float g=pow(vn(vec2(w*3.1,y*9.-t*6.)),5.)*2.2;gl_FragColor=vec4(mix(vec3(.30,.42,.50),vec3(.95,.93,.90),a*.6+g*.6+e*.3),k*clamp(a*.55+e*.20+g*.35+.05,0.,.85)*smoothstep(0.,.10,y)*smoothstep(1.,.93,y));}`}),o=new T.Mesh(q,m);o.position.set(AX,0,AZ);o.renderOrder=3;S.add(o);return o})();
export const gotas=motes(150,[2.3,1.3,2.3],.035,[.55,.85,1]);gotas.position.set(AX,.3,AZ);
// ---------- personas ----------
export const elias=fig({h:1.56,c1:'#6a4a32',c2:'#bda27e',staff:true,beard:false}),eliP=fig({h:1.56,c1:'#6a4a32',c2:'#bda27e'});
{const v=elias.children.find(o=>o.geometry.parameters?.height==1.85);v.scale.y=.88;v.position.y=.81;}
{for(const g of[elias,eliP]){const m=M({color:'#3a2415'}),b=new T.Mesh(new T.CylinderGeometry(.236,.242,.10,20),m);b.position.y=.88;b.scale.z=.80;b.castShadow=true;g.add(b)}}
export const mozos=[['#4f6058','#d9ccb0'],['#7a4636','#e4d2ae'],['#4a5a74','#d6cdb8'],['#6b5138','#c4a77c']].map(([c1,c2])=>fig({h:1.42,c1,c2})),cant=[0,1,2,3].map(i=>jar(.66,['#b0714a','#a8653e','#bb7d52','#9f6342'][i]));
const mk=(n,s,f)=>{seed(s);const A=[[],[],[]];for(let i=0;i<n;i++){const p=f(i);if(p)A[i%3].push([p[0],base(p[0],p[1])-.03,p[1],p[2],.93+rnd()*.14])}return A};
const C3=[['#74512f','#cbb083'],['#5a4650','#d8c6a2'],['#4f6058','#d9ccb0']],B3=[['#5e1f28','#8a3a34'],['#47202f','#a8804a'],['#6d2a22','#5a2438']];
const de=(A,C,f,o={})=>A.map((l,i)=>copies(f({h:1.40,c1:C[i][0],c2:C[i][1],...o}),l));
// el pueblo: en arco detrás del altar
const arco=(n,s,fr)=>mk(n,s,()=>{const a=-Math.PI*(.06+.88*rnd()),r=5.3+7*Math.pow(rnd(),.8),x=AX+Math.cos(a)*r*1.15,z=AZ+Math.sin(a)*r*.95+.4;return[x,z,fr(x,z)]});
export const pueblo=setOf(...de(arco(105,41,(x,z)=>Math.atan2(AX-x,AZ-z)+(rnd()-.5)*.3),C3,fig)),puebloK=setOf(...de(arco(105,41,(x,z)=>Math.atan2(AX-x,AZ-z)+(rnd()-.5)*.3),C3,kneel,{lean:1.05}));
// los 450 profetas de Baal, exactamente 450 figuras
export const NB=450;{seed(450)}
const filas=(()=>{const A=[[],[],[]];let i=0;for(let f=0;f<18;f++)for(let c=0;c<25;c++){const x=(c-12)*1.02+(f%2)*.5+(rnd()-.5)*.35,z=-6.2-f*1.12+(rnd()-.5)*.3;A[(i++)%3].push([x,base(x,z)-.03,z,(rnd()-.5)*.3,.93+rnd()*.14])}return A})();
export const baal=setOf(...de(filas,B3,fig));
export const clama=[...Array(14)].map((_,i)=>fig({h:1.42+.03*(i%4),c1:B3[i%3][0],c2:B3[i%3][1]}));
export const altB=(()=>{const g=new T.Group(),m=M(stone(5,512,512,[150,120,96],.3),5),a=(w,h,d,y)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.y=y;o.castShadow=o.receiveShadow=true;g.add(o)};a(2.6,.4,2.0,.2);a(2.1,.75,1.5,.75);for(const x of[-1,1])for(const z of[-1,1]){const c=new T.Mesh(new T.ConeGeometry(.12,.34,4),m);c.position.set(x*.92,1.28,z*.62);c.castShadow=true;g.add(c)}for(let i=0;i<5;i++){const o=new T.Mesh(new T.CylinderGeometry(.06,.07,1.3,8),mL);o.rotation.x=Math.PI/2;o.position.set((i-2)*.3,1.18,0);o.castShadow=true;g.add(o)}S.add(g);return g})();
// ---------- fuego ----------
export const llama=flames(2.7,3.6,4),llama2=flames(1.9,2.0,3),col1=flames(3.0,26,3,[1,.50,.14]),luzF=new T.PointLight('#ff8f3a',0,34,1.25),halo=glow(5.5,[1,.50,.16],0),haz=beam(1.15,2.6,70,[1,.62,.24],0),nucleo=beam(.42,1.1,70,[1,.90,.66],0),chis=motes(620,[9,8,9],.085,[1,.62,.22]),vapor=motes(260,[5.6,3.4,5.6],.20,[.62,.60,.58]),polvo=motes(380,[20,5,14],.085,[1,.80,.55]),oro=beam(2.6,1.2,70,[1,.86,.58],0);S.add(luzF);
llama.position.set(AX,.55,AZ+.35);llama2.position.set(AX,.10,AZ+.7);col1.position.set(AX,.6,AZ-.1);luzF.position.set(AX,2.6,AZ+1.3);halo.position.set(AX,1.7,AZ+.2);haz.position.set(AX,.2,AZ);nucleo.position.set(AX,.4,AZ);chis.position.set(AX,.1,AZ);vapor.position.set(AX,0,AZ);oro.position.set(AX,-.2,AZ);
export const quem=new T.Mesh(new T.CircleGeometry(1.5,40),new T.MeshStandardMaterial({color:'#1c110b',roughness:1,transparent:true,opacity:.92}));quem.rotation.x=-Math.PI/2;S.add(quem);
export const brasas=(()=>{seed(9);const n=90,q=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({color:'#3a1408',emissive:'#ff5a14',emissiveIntensity:1.6}),n),o=new T.Object3D();for(let i=0;i<n;i++){const a=rnd()*6.283,r=1.3*Math.sqrt(rnd());o.position.set(AX+Math.cos(a)*r,.05,AZ+Math.sin(a)*r);o.scale.setScalar(.03+.05*rnd());o.rotation.set(rnd()*6,rnd()*6,0);o.updateMatrix();q.setMatrixAt(i,o.matrix)}S.add(q);return q})();
seed(33);export const arb=[[-9.5,-7.5,1.5,.6],[10.5,-8.5,1.35,2],[15,-3,1.4,3],[-15,-2,1.3,1]].map(([x,z,s,r])=>{const g=oak(s);g.position.set(x,base(x,z)-.05,z);g.rotation.y=r;return g});
export const sueltas=[[-4.4,1.6,.8,.5],[4.6,1.0,1,.55],[3.4,3.2,.45,.28],[-6,-1,1.2,.7]].map(([x,z,w,h],i)=>put(roca(w,h,w*.8,20+i,3),x,z,i));
