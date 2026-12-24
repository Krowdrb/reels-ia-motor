// DECORADO: el patio de la boda en Caná, con seis tinajas de piedra (Juan 2:1–11)
import {T,V3,S,sm,mix,rnd,seed,wood,stone,cloth,M,nb,fb,terrain,mixc,fig,palm,oak,house,torch,jar,basket,glow,beam,motes,copies,setOf,column,U} from './kit3d.js';
seed(211);export const box=(w,h,d,m,x,y,z,ry=0)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.y=ry;o.castShadow=o.receiveShadow=true;return o};
const rep=(o,a,b)=>{for(const k of['map','bumpMap']){o[k]=o[k].clone();o[k].repeat.set(a,b);o[k].needsUpdate=true}return o};
const mMu=rep(M({...stone(8,1024,1024,[206,176,136],.20)},5),2,1),mSu=rep(M({...stone(6,1024,1024,[186,166,140],.34),roughness:.55},3),9,9),mBm=M({color:'#4e3120'}),mTi={...stone(3,1024,512,[196,184,164],.02)};
const Y=new V3(0,1,0),palo=(a,b,r,m)=>{const q=new T.Mesh(new T.CylinderGeometry(r,r,a.distanceTo(b),7),m);q.position.copy(a).add(b).multiplyScalar(.5);q.quaternion.setFromUnitVectors(Y,b.clone().sub(a).normalize());q.castShadow=true;return q};
// ---------- las seis tinajas ----------
const per=[[.0,0],[.27,.0],[.31,.06],[.46,.32],[.53,.62],[.50,.88],[.40,1.05],[.37,1.10],[.45,1.16],[.46,1.21],[.41,1.23],[.355,1.17],[.345,1.08],[.40,.98],[.44,.80],[.46,.6],[.40,.3],[.0,.12]].map(a=>new T.Vector2(a[0],a[1]));
export const PT=[...Array(6)].map((_,i)=>[.42+.41*i,1.35-1.28*i]);
const mJ=[0,1,2].map(i=>M({...mTi,color:['#f2e6d2','#e6d5bb','#f7eedd'][i],roughness:.8},6));
export const tin=PT.map(([x,z],i)=>{const g=new T.Group(),q=new T.Mesh(new T.LatheGeometry(per,40),mJ[i%3]);q.rotation.y=i*1.7;g.add(q);for(const y of[.40,.84]){const r=new T.Mesh(new T.TorusGeometry(y<.5?.492:.512,.018,6,44),mJ[i%3]);r.rotation.x=Math.PI/2;r.position.y=y;g.add(r)}g.traverse(o=>{o.castShadow=o.receiveShadow=true});g.position.set(x,0,z);return g});
/* superficie del líquido: w=0 agua, w=1 vino; l = luz dorada */
export const liq=PT.map(([x,z],i)=>{const o=new T.Mesh(new T.CircleGeometry(.44,48),new T.ShaderMaterial({uniforms:{t:U.t,w:{value:0},l:{value:0},a:{value:.4},id:{value:i*3.7}},vertexShader:`varying vec2 p;varying vec3 wp;void main(){p=position.xy;vec4 q=modelMatrix*vec4(position,1.);wp=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
 fragmentShader:`varying vec2 p;varying vec3 wp;uniform float t,w,l,a,id;void main(){float r=length(p);vec2 d=p/(r+.001);vec2 g=d*cos(r*46.-t*7.)*a*exp(-r*2.)+.16*a*vec2(cos(p.x*17.+t*2.1+id),sin(p.y*19.-t*1.7+id))+.05*vec2(cos(p.y*9.+t*1.1+id),sin(p.x*8.-t+id));
 vec3 N=normalize(vec3(-g.x,1.,g.y)),V=normalize(cameraPosition-wp);vec3 R=reflect(-V,N);float F=.04+.96*pow(1.-max(dot(N,V),0.),4.);
 vec3 ag=mix(vec3(.05,.17,.21),vec3(.02,.07,.10),smoothstep(0.,.42,r)),vi=mix(vec3(.20,.004,.016),vec3(.06,.001,.005),smoothstep(0.,.42,r));vec3 c=mix(ag,vi,w);
 c+=F*mix(vec3(.55,.62,.80),vec3(.55,.20,.14),w)*(.35+.65*smoothstep(-.1,.9,R.y));
 float s=pow(max(dot(R,normalize(vec3(-.35,.75,-.55))),0.),60.)+.7*pow(max(dot(R,normalize(vec3(.5,.8,.2))),0.),90.);c+=s*vec3(2.4,1.7,.9)*(1.+l);c+=l*vec3(.42,.035,.03)*(1.-r*1.6)*mix(.5,1.,w);
 gl_FragColor=vec4(c,1.);}`}));o.rotation.x=-Math.PI/2;o.position.set(x,.2,z);return o});
export const brT=PT.map(([x,z])=>{const g=glow(.85,[1,.66,.28],0);g.material.depthTest=false;g.position.set(x,1.3,z);return g});
/* nivel 0..1 -> altura y radio del líquido */
export const nivel=(i,k)=>{const y=mix(.20,1.13,k),o=liq[i];o.position.y=y;let R=.34;for(let j=11;j<per.length-1;j++){const a=per[j],b=per[j+1];if(y<=a.y&&y>=b.y){R=mix(b.x,a.x,(y-b.y)/(a.y-b.y+1e-6));break}}o.scale.setScalar((R+.008)/.44)};
// chorro de agua: de un cántaro inclinado a la boca de la tinaja
export const chorro=[0,1,2].map(()=>{const c=new T.CatmullRomCurve3([new V3(.62,.98,0),new V3(.40,1.0,0),new V3(.16,.80,0),new V3(.05,.35,0),new V3(.02,-.35,0)]);const o=new T.Mesh(new T.TubeGeometry(c,30,.05,9),new T.ShaderMaterial({transparent:true,uniforms:{t:U.t,k:{value:1}},vertexShader:`varying vec2 u;varying vec3 n,v;void main(){u=uv;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position*1.,1.);v=-normalize(p.xyz);gl_Position=projectionMatrix*p;}`,fragmentShader:`varying vec2 u;varying vec3 n,v;uniform float t,k;void main(){float e=abs(dot(normalize(n),normalize(v)));float s=.6+.4*sin(u.x*42.-t*34.+sin(u.y*12.)*2.);gl_FragColor=vec4(mix(vec3(.95,.98,1.1),vec3(.20,.42,.55),e)*(.55+.7*s),k*(.45+.45*s));}`}));S.add(o);return o});
// ---------- arquitectura ----------
const pis=new T.Mesh(new T.PlaneGeometry(30,24),mSu);pis.rotation.x=-Math.PI/2;pis.position.set(0,.01,-3);pis.receiveShadow=true;
const luzv=new T.MeshBasicMaterial({color:new T.Color(1.5,.68,.20)});const arco=(w,h,m)=>{const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(-w/2,h-w/2);s.absarc(0,h-w/2,w/2,Math.PI,0,true);s.lineTo(w/2,0);return new T.Mesh(new T.ShapeGeometry(s,20),m)};
/* fachada con cinco arcos y piso alto */
const fac=(()=>{const g=new T.Group(),s=new T.Shape();s.moveTo(-9,0);s.lineTo(9,0);s.lineTo(9,4.6);s.lineTo(-9,4.6);s.lineTo(-9,0);for(let i=-2;i<=2;i++){const h=new T.Path(),x=i*3.3,w=2.3,y=3.3;h.moveTo(x-w/2,.02);h.lineTo(x-w/2,y-w/2);h.absarc(x,y-w/2,w/2,Math.PI,0,true);h.lineTo(x+w/2,.02);h.lineTo(x-w/2,.02);s.holes.push(h)}
 const q=new T.ExtrudeGeometry(s,{depth:.7,bevelEnabled:false,curveSegments:24}),m=M({...stone(8,1024,1024,[206,176,136],.20)},5);for(const k of['map','bumpMap'])m[k].repeat.set(.16,.2);g.add(new T.Mesh(q,m));g.add(box(18.4,.3,1.1,M({color:'#a98458'}),0,4.72,.35));g.add(box(18,4.8,.3,rep(M({...stone(8,512,512,[176,132,88],.2)},4),3,1),0,2.4,-3.2));
 const u=box(9.5,2.7,3.2,mMu,-2.2,6.2,-1.6);g.add(u,box(9.9,.22,3.6,M({color:'#a98458'}),-2.2,7.62,-1.6));for(const x of[-5.3,-3.2,-1.1,1.0]){const v=arco(.75,1.35,luzv);v.position.set(x,5.35,.02);g.add(v);g.add(box(1.0,.1,.24,mBm,x,5.3,.06))}g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});g.position.set(0,0,-13);return g})();
export const luzA=new T.PointLight('#ff9d48',20,16,1.4);luzA.position.set(0,2.6,-14.2);
const lat=[box(.5,2.7,17,mMu,-7.3,1.35,-4.8),box(.5,3.5,13,mMu,4.9,1.75,-4.6),box(.7,.2,17,M({color:'#a98458'}),-7.3,2.78,-4.8),box(.7,.2,13,M({color:'#a98458'}),4.9,3.58,-4.6)];
// parra sobre las tinajas
const per2=[];for(const z of[2.2,-1.2,-4.6,-8]){per2.push(box(.16,4.1,.16,mBm,1.0+(2.2-z)*.0+3.45,2.05,z));per2.push(box(4.4,.13,.13,mBm,3.0,4.1,z))}for(const x of[1.0,2.3,3.6])per2.push(box(.09,.09,11.4,mBm,x,4.2,-2.9));
seed(19);const hs=new T.Shape();hs.moveTo(0,-.12);hs.quadraticCurveTo(.16,-.10,.14,.03);hs.lineTo(.07,.05);hs.lineTo(0,.16);hs.lineTo(-.07,.05);hs.lineTo(-.14,.03);hs.quadraticCurveTo(-.16,-.10,0,-.12);
const hoj=new T.InstancedMesh(new T.ShapeGeometry(hs),M({color:'#ffffff',roughness:.7}),1500);{const q=new T.Object3D(),c=new T.Color();for(let i=0;i<1500;i++){const x=.8+rnd()*3.9,z=-8.6+rnd()*11.4,h=rnd()<.22?rnd()*.9:rnd()*.2;q.position.set(x,4.28+rnd()*.18-h*(fb(x*2,z*2)>.45?1:.1),z);q.rotation.set(rnd()*2.6-1.3,rnd()*6.28,rnd()*2-1);q.scale.setScalar(.8+rnd()*.9);q.updateMatrix();hoj.setMatrixAt(i,q.matrix);hoj.setColorAt(i,c.setRGB(.10+rnd()*.10,.19+rnd()*.13,.035+rnd()*.03))}hoj.castShadow=true;hoj.receiveShadow=true;hoj.frustumCulled=false}
const uv=[];for(let r=0;r<11;r++){const X=1.0+rnd()*3.2,Z=-7+rnd()*8.6;for(let j=0;j<22;j++){const k=j/22;uv.push([X+(rnd()-.5)*.26*(1-k),3.98-k*.46+rnd()*.04,Z+(rnd()-.5)*.26*(1-k)])}}
const uvas=copies(new T.Group().add(new T.Mesh(new T.SphereGeometry(.058,9,7),M({color:'#54204a',roughness:.38}))),uv.map(a=>[...a,0,1]));
// guirnaldas de lámparas
const bom=[],hil=[];for(const[a,b,n]of[[[-7,4.6,2.6],[4.6,5.1,-3],13],[[-7,4.7,-2.2],[4.6,5.0,-7.2],13],[[-7,5.0,-7.5],[4.6,4.9,-11],13],[[-7,4.9,-11.5],[1.0,4.5,-1.5],11]]){const A=new V3(...a),B=new V3(...b);let p=null;for(let i=0;i<=n;i++){const k=i/n,q=A.clone().lerp(B,k);q.y-=1.15*4*k*(1-k)*.8;if(p)hil.push(palo(p,q,.012,mBm));p=q;if(i&&i<n)bom.push(q)}}
export const mFo=new T.MeshBasicMaterial({color:new T.Color(5,2.5,.75)});const focos=new T.InstancedMesh(new T.SphereGeometry(.075,10,8),mFo,bom.length);{const q=new T.Object3D();bom.forEach((p,i)=>{q.position.copy(p);q.position.y-=.12;q.scale.set(1,1.35,1);q.updateMatrix();focos.setMatrixAt(i,q.matrix)});focos.frustumCulled=false}
export const luzG=[new T.PointLight('#ffb060',9,13,1.4),new T.PointLight('#ffb060',9,13,1.4)];luzG[0].position.set(-2.6,3.6,-1.6);luzG[1].position.set(-1.4,3.7,-7.4);
// mesa baja con comida, a la izquierda
const mesa=new T.Group();{const mm=M(wood(4,512,256,[120,78,44]),4);mesa.add(box(1.25,.09,6.2,mm,0,.72,0));const te=new T.Mesh(new T.PlaneGeometry(.8,6.4),M({map:cloth([168,60,44],[238,206,140])}));te.rotation.x=-Math.PI/2;te.position.y=.77;te.receiveShadow=true;mesa.add(te);for(const x of[-.5,.5])for(const z of[-2.8,0,2.8])mesa.add(box(.1,.7,.1,mBm,x,.35,z));seed(8);const fr=[M({color:'#c8472c'}),M({color:'#d99a35'}),M({color:'#6b8a35'}),M({color:'#5a244e'})],pl=M({color:'#b98a52'});
 for(let i=0;i<5;i++){const z=-2.5+i*1.25,p=new T.Mesh(new T.CylinderGeometry(.34,.22,.10,22),pl);p.position.set(.05,.83,z);mesa.add(p);for(let j=0;j<12;j++){const q=new T.Mesh(new T.SphereGeometry(.085+rnd()*.03,12,9),i%2?M({color:'#c99a5a'}):fr[(i+j)%4]);const a=rnd()*6.28,r=rnd()*.2;q.scale.y=i%2?.6:1;q.position.set(.05+Math.cos(a)*r,.92+(.2-r)*.55,z+Math.sin(a)*r);mesa.add(q)}}
 mesa.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})}mesa.position.set(-5.0,0,-5.2);
const lams=[];for(let i=0;i<4;i++){const g=glow(.34,[1,.6,.22],1.1);g.position.set(-5.2,1.02,-7.2+i*1.3);lams.push(g)}
// ---------- personas ----------
export const jesus=fig({h:1.54,c1:'#efe6d4',c2:'#f8f2e4'}),maria=fig({h:1.36,c1:'#3d6187',c2:'#e4e6ea'}),halo=glow(2.2,[1,.76,.42],0);
export const enc=fig({h:1.50,c1:'#7a2436',c2:'#e0b45a'}),novio=fig({h:1.46,c1:'#e6d9bd',c2:'#c99a3e'}),novia=fig({h:1.34,c1:'#f1e6d2',c2:'#fbf6ea'});
export const sir=[['#74512f','#cbb083'],['#4f6058','#d9ccb0'],['#6b4a35','#d6be94']].map(([c1,c2],i)=>fig({h:1.42+.03*i,c1,c2}));
const cq=['#b0714a','#a4633c','#bb8257'];export const can=[0,1,2].map(i=>jar(.92,cq[i])),jarra=jar(.62,'#a4633c');
export const copa=new T.Group();{const m=M({color:'#d9a548',metalness:.55,roughness:.32}),q=new T.Mesh(new T.LatheGeometry([[0,0],[.10,.0],[.095,.02],[.025,.05],[.025,.14],[.09,.19],[.12,.30],[.108,.30],[.08,.2],[0,.17]].map(a=>new T.Vector2(...a)),20),m);q.castShadow=true;copa.add(q)}S.add(copa);
export const gota=new T.Mesh(new T.SphereGeometry(.032,12,10),new T.MeshStandardMaterial({color:'#7a1024',roughness:.2,emissive:'#5a0818',emissiveIntensity:.8}));S.add(gota);
export const corro=[['#8a3f34','#ead9b4'],['#3f5f74','#e8dcc0'],['#7a6a2e','#efe0b8'],['#6a3f62','#e4cfa4'],['#4f6a4a','#ecdfc2'],['#9a5a2c','#f0dfb6'],['#54486e','#dccfae'],['#8a4a50','#f0e2c4']].map(([c1,c2],i)=>fig({h:i%2?1.34:1.46,c1,c2}));
seed(90);const G=[[],[],[]];for(const[x,z,r]of[[-6.3,-3.2,1.4],[-6.3,-4.5,1.6],[-6.3,-5.8,1.5],[-6.3,-7.1,1.7],[-3.95,-7.6,-1.5],[-3.3,-11.6,.2],[-2.1,-11.9,.1],[2.6,-11.7,-.2],[3.6,-11.2,-.5],[-4.6,-11.0,.5],[3.7,-9.6,-1.2],[-5.6,-10.2,.8]])G[rnd()*3|0].push([x,0,z,r+(rnd()-.5)*.4,.95+rnd()*.1]);
export const inv=[['#74512f','#cbb083'],['#5a4650','#d8c6a2'],['#4f6058','#d9ccb0']].map(([c1,c2],i)=>copies(fig({h:1.42,c1,c2}),G[i].length?G[i]:[[-6.3,0,-8.4,1.5,1]]));
export const pie=box(.46,.60,.46,M({color:'#8a6038'}),0,.30,0);S.add(pie);
export const haz=beam(1.3,2.4,34,[1,.82,.5],0),chis=motes(620,[9,5,12],.07,[1,.78,.42]),polvo=motes(260,[12,5,12],.05,[1,.80,.55]);
const col=(k,sl)=>mixc([.34,.25,.17],[.56,.42,.28],k).map(v=>v*(.7+.3*sl));
const lej=[terrain((x,z)=>-.06+(fb(x*.05+2,z*.05)-.35)*7*sm(12,40,Math.hypot(x,z+4))+22*Math.pow(1-Math.abs(2*fb(x*.013+3,z*.013+5)-1),2.2)*sm(50,120,Math.hypot(x,z)),col,{n:190,size:380,cz:-70,shadow:false}),palm(1.7),palm(1.45),oak(1.5)];lej[1].position.set(-8.8,0,-9.5);lej[2].position.set(6.6,0,-11.5);lej[3].position.set(8,0,-4);
export const tor=[torch(5),torch(5)];tor[0].position.set(-3.95,0,-11.9);tor[1].position.set(3.3,0,-11.9);
export const patio=setOf(pis,fac,luzA,...lat,...per2,hoj,uvas,...hil,focos,...luzG,mesa,...lams,...tin,...liq,...brT,...chorro,jesus,maria,halo,enc,novio,novia,...sir,...can,jarra,copa,gota,...corro,...inv,haz,chis,polvo,...lej,...tor,pie);
