// DECORADOS: la llanura de Dura con la estatua de oro, el trono y el horno (Daniel 3)
import {T,V3,S,sm,mix,rnd,seed,stone,cloth,M,nb,fb,terrain,mixc,fig,kneel,palm,torch,glow,beam,motes,mist,copies,setOf,soldier,flames} from './kit3d.js';
const HY=Math.hypot;seed(303);
export const box=(w,h,d,m,x,y,z,ry=0)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.y=ry;o.castShadow=o.receiveShadow=true;return o};
export const th=(x,z)=>{const r=HY(x,z+6),rg=1-Math.abs(2*fb(x*.011+8,z*.011+1)-1);return(fb(x*.15+4,z*.15)-.5)*.9*sm(16,30,r)+(fb(x*.7,z*.7)-.5)*.05+20*Math.pow(rg,2.3)*sm(95,170,r)};
export const put=(g,x,z,r=0,dy=0)=>{g.position.set(x,th(x,z)+dy,z);g.rotation.set(0,r,0);return g};
const col=(k,sl)=>mixc([.40,.29,.19],[.60,.45,.30],k).map(v=>v*(.7+.3*sl));
export const suelo=[terrain(th,col,{n:200,size:56,cz:-8}),terrain((x,z)=>th(x,z)-1.1*(1-sm(24,27,Math.max(Math.abs(x),Math.abs(z+8)))),col,{n:180,size:440,cz:-90,shadow:false})];
const mO=M({color:'#e8ae3c',metalness:.38,roughness:.30,emissive:'#a8620c',emissiveIntensity:.22}),mO2=M({color:'#c98a2c',metalness:.4,roughness:.4,emissive:'#7a4408',emissiveIntensity:.18});
const rep=(o,a,b)=>{for(const k of['map','bumpMap']){o[k]=o[k].clone();o[k].repeat.set(a,b);o[k].needsUpdate=true}return o};
const lad=stone(16,1024,1024,[156,104,72],.45),mL=M({...lad},6),mL2=rep(M({...lad},6),.16,.16),azul=stone(16,1024,1024,[44,84,142],.40),mA=rep(M({...azul,roughness:.45},4),3,2);
// ---------- la estatua: 24 unidades = unos 27 m ----------
function estatua(){const g=new T.Group(),a=(q,m,x,y,z=0)=>{const o=new T.Mesh(q,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};a(new T.BoxGeometry(7,1.2,6),mL,0,.6);a(new T.BoxGeometry(5.6,1.2,4.8),mO2,0,1.8);
 const L=(p,m,sz=.72)=>{const o=a(new T.LatheGeometry(p.map(v=>new T.Vector2(...v)),30),m,0,0);o.scale.z=sz;return o};L([[2.0,2.4],[1.95,3],[1.55,7],[1.45,10.6],[1.62,12.2],[2.05,14.6],[1.95,15.9],[.75,16.8],[.62,17.6]],mO);for(const y of[3.4,4.1,10.3,10.9])L([[y<5?1.98:1.52,y],[y<5?2.02:1.58,y+.3]],mO2,.74);
 for(const q of[1,-1]){const b=a(new T.CapsuleGeometry(.46,4.6,8,16),mO,q*2.0,12.9,.1);b.rotation.z=q*.10;const f=a(new T.CapsuleGeometry(.40,2.2,8,14),mO,q*1.35,10.4,.9);f.rotation.set(-1.1,0,-q*.5)}
 a(new T.SphereGeometry(1.05,24,18),mO,0,18.6).scale.set(.95,1.12,1);const bb=a(new T.BoxGeometry(1.15,1.9,.7),mO2,0,17.2,.72);bb.rotation.x=.08;a(new T.CylinderGeometry(1.05,1.12,.5,26),mO2,0,19.5);a(new T.CylinderGeometry(.72,1.02,2.6,26),mO,0,21.0);a(new T.SphereGeometry(.42,16,12),mO2,0,22.6);return g}
export const est=estatua();S.add(est);est.scale.setScalar(1.05);est.position.set(0,0,-33);
seed(21);const FI=[[],[],[],[],[],[]],KN=[[],[],[],[],[],[]];for(let f=0;f<12;f++)for(let i=0;i<15;i++){const z=-1.9-f*1.55+(rnd()-.5)*.4,x=(i-7)*1.18+(f%2)*.55+(rnd()-.5)*.25;if(Math.abs(x)<2.0&&f<3)continue;const g=f>>1,a=[x,th(x,z)-.02,z,Math.PI+(rnd()-.5)*.15,.94+rnd()*.12];FI[g].push(a);KN[g].push(a)}
const C3=[['#74512f','#cbb083'],['#5a4650','#d8c6a2'],['#4f6058','#d9ccb0'],['#7a4636','#e4d2ae'],['#4a5a74','#d6cdb8'],['#6b5138','#c4a77c']];
export const pie=FI.map((l,i)=>copies(fig({h:1.4,c1:C3[i][0],c2:C3[i][1]}),l)),rod=KN.map((l,i)=>copies(kneel({h:1.4,c1:C3[i][0],c2:C3[i][1],lean:1.15}),l));
export const mus=[-1,1].map(q=>{const g=fig({h:1.45,c1:'#2f4f7a',c2:'#d9b25a'}),c=new T.Mesh(new T.ConeGeometry(.16,1.5,16,1,true),mO);c.rotation.x=-Math.PI/2-.35;c.rotation.x=-1.95;c.position.set(0,1.62,.86);g.add(c);return g});
export const polvo=motes(420,[20,6,14],.09,[1,.8,.55]);polvo.position.set(0,0,-4);
seed(4);const pal=[-1,1].flatMap(q=>[0,1,2].map(i=>put(palm(1.5+rnd()*.3),q*(11+rnd()*2),-7-i*8,rnd()*6)));
export const llanura=setOf(est,...pie,...rod,...mus,...pal);
// ---------- los tres, el rey y el cuarto ----------
export const tres=[fig({h:1.46,c1:'#2f5878',c2:'#e8dcc0'}),fig({h:1.50,c1:'#7a4a2a',c2:'#efe2c4'}),fig({h:1.44,c1:'#4c6a48',c2:'#e6d6b4'})];
const sog=M({color:'#d8bd86'});export const sogas=tres.map(g=>{const s=new T.Group();for(const y of[.98,1.06,1.14]){const r=new T.Mesh(new T.TorusGeometry(.315,.028,6,26),sog);r.rotation.x=Math.PI/2;r.scale.y=.80;r.position.y=y;s.add(r)}g.add(s);return s});
export const rey=fig({h:1.58,c1:'#5b2568',c2:'#e2b24c'});{const c=new T.Mesh(new T.CylinderGeometry(.17,.20,.30,20),mO);c.position.y=1.76;rey.add(c);const b=new T.Mesh(new T.CylinderGeometry(.205,.205,.06,20),mO2);b.position.y=1.63;rey.add(b)}
export const trono=setOf(box(3.6,.28,3.0,mL,0,.14,0),box(2.9,.28,2.4,mL,0,.42,-.1),box(1.15,.62,.9,mO2,0,.87,-.4),box(1.25,2.5,.22,mO,0,1.8,-.9),box(.18,.5,.9,mO,-.6,1.3,-.4),box(.18,.5,.9,mO,.6,1.3,-.4),(o=>{o.rotation.z=.785;return o})(box(.55,.55,.24,mO2,0,3.1,-.9)));
export const mBl=new T.MeshBasicMaterial({color:new T.Color(2.5,2.0,1.25),transparent:true,opacity:0,depthWrite:false});export const cuarto=fig({h:1.62});cuarto.traverse(o=>{if(o.isMesh){o.material=mBl;o.castShadow=false}});
export const luzQ=glow(1.9,[1,.86,.55],0),haz=beam(1.2,.5,60,[1,.86,.58],0);
// ---------- el horno ----------
export const ZB=-4.4,BW=2.35,BH=4.3;
const sh=new T.Shape();sh.moveTo(-7,0);sh.lineTo(-BW,0);sh.lineTo(-BW,BH-1.9);sh.absarc(0,BH-1.9,BW,Math.PI,0,true);sh.lineTo(BW,0);sh.lineTo(7,0);sh.lineTo(5.9,8.2);sh.lineTo(-5.9,8.2);sh.closePath();
const fr=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:1.1,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:1,curveSegments:22}),mL2);fr.position.set(0,0,ZB-1.1);fr.castShadow=fr.receiveShadow=true;
const mI=new T.MeshBasicMaterial({color:new T.Color(1.5,.42,.07)}),dentro=[];{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,256,0,0);g.addColorStop(0,'#ffc060');g.addColorStop(.35,'#e8641a');g.addColorStop(.75,'#7a1c06');g.addColorStop(1,'#2a0802');x.fillStyle=g;x.fillRect(0,0,256,256);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;mI.map=tx;mI.color.setScalar(1.25)}
export const fondo=mI;{const b=new T.Mesh(new T.PlaneGeometry(9,6.5),mI);b.position.set(0,3.1,ZB-5.2);dentro.push(b);for(const q of[1,-1]){const s=new T.Mesh(new T.PlaneGeometry(4.6,6.5),mI);s.rotation.y=-q*Math.PI/2;s.position.set(q*3.4,3.1,ZB-3.2);dentro.push(s)}const p=new T.Mesh(new T.PlaneGeometry(6.8,4.4),new T.MeshBasicMaterial({color:new T.Color(.62,.16,.03)}));p.rotation.x=-Math.PI/2;p.position.set(0,.05,ZB-3.0);dentro.push(p)}
const dov=[];for(let i=0;i<13;i++){const a=Math.PI*i/12,o=box(.62,.44,.5,i%2?mL:mO2,Math.cos(a)*(BW+.30),BH-1.9+Math.sin(a)*(BW+.30),ZB+.12);o.rotation.z=a;dov.push(o)}
export const fA=flames(5.4,4.6,3),fB=flames(5.0,1.35,2),fC=[-3.4,0,3.4].map(x=>{const f=flames(1.5,2.6,2);f.position.set(x,10.4,ZB-2.6);return f});fA.position.set(0,-.05,ZB-2.9);fB.position.set(0,-.05,ZB-.75);
export const luzH=new T.PointLight("#ff8a3c",15,26,1.3),glH=glow(5.2,[1,.40,.10],.5);luzH.position.set(0,2.3,ZB+1.4);glH.position.set(0,2.0,ZB+.5);
const cuerpo=[box(12.6,8.0,6.4,mL2,0,4.0,ZB-9.0),box(9.2,2.2,6,mL2,0,9.2,ZB-3.6),box(12.4,.5,6.6,mO2,0,8.35,ZB-3.0),box(11.5,8.0,.6,mL2,0,4,ZB-6.4)];for(const x of[-3.4,0,3.4]){const c=new T.Mesh(new T.CylinderGeometry(.75,.95,1.5,18,1,true),mL);c.position.set(x,10.2,ZB-2.6);cuerpo.push(c)}for(const q of[1,-1]){const b=box(1.3,8.6,2.0,mL2,q*5.6,4.3,ZB+.2);cuerpo.push(b);cuerpo.push(box(1.7,.4,2.4,mO2,q*5.6,8.7,ZB+.2))}
const mu=[];for(const q of[1,-1]){mu.push(box(18,7,1.4,mA,q*16.5,3.5,-13),box(18,.35,1.6,mO2,q*16.5,5.9,-13),box(18,.3,1.6,mO2,q*16.5,1.0,-13));for(let i=0;i<12;i++)mu.push(box(.8,.8,1.4,mA,q*(8.2+i*1.5),7.4,-13));mu.push(box(4,10,3,mA,q*9.8,5,-13),box(4.3,.4,3.3,mO2,q*9.8,9.0,-13))}
export const chis=motes(420,[11,9,7],.07,[1,.55,.18]);chis.position.set(0,.3,-3.4);export const humo=null;
export const gua=[soldier({h:1.55,c1:'#3a2a30',c2:'#a8823e'}),soldier({h:1.52,c1:'#3a2a30',c2:'#a8823e'})];seed(6);export const corte=copies(fig({h:1.4,c1:'#4a3a56',c2:'#cdb27a'}),[-1,1].flatMap(q=>[0,1,2,3,4].map(i=>[q*(3.6+i*.75+rnd()*.3),0,-2.4+rnd()*1.7,-q*1.2+Math.PI*.0,.95+rnd()*.1])));
export const tea=[-3.3,3.3].map(x=>{const t=torch(5);t.position.set(x,0,-2.9);return t});
export const horno=setOf(fr,...dentro,...dov,fA,fB,...fC,luzH,glH,...cuerpo,...mu,chis,corte,...tea);
