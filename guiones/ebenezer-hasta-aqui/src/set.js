// DECORADO: las colinas de Mizpa, el valle, el ejército en la loma y la piedra (1 Samuel 7)
import {T,V3,S,sm,mix,rnd,seed,stone,M,nb,fb,terrain,mixc,fig,kneel,oak,glow,beam,motes,mist,copies,setOf,jar,torch,mkBolt,house} from './kit3d.js';
const HY=Math.hypot;seed(712);
export const th=(x,z)=>{const r=HY(x,z),lom=5.4*Math.exp(-(((z+47)/11)**2))*(1-.25*Math.cos(x*.12)),rg=1-Math.abs(2*fb(x*.011+5,z*.011+3)-1);return(fb(x*.16+2,z*.16)-.5)*1.2*sm(5,12,r)+(fb(x*.7,z*.7)-.5)*.06-6.2*sm(-9,-30,z)*(1-sm(55,80,-z)*.5)+lom+(fb(x*.03,z*.03)-.45)*6*sm(18,50,Math.abs(x))+26*Math.pow(rg,2.2)*sm(90,165,r)};
const col=(k,sl,y,x,z)=>mixc(mixc([.36,.27,.17],[.55,.43,.27],k).map(v=>v*(.7+.3*sl)),mixc([.17,.17,.075],[.33,.29,.13],k),sm(.36,.66,fb(x*.13+2,z*.13)*.75+fb(x*.9,z*.9+4)*.25)*(.62-.30*sm(1,6,z))*sm(1.5,6,HY(x,z)));
export const suelo=[terrain(th,col,{n:240,size:50,cz:-5}),terrain((x,z)=>th(x,z)-1.1*(1-sm(21,24,Math.max(Math.abs(x),Math.abs(z+5)))),col,{n:210,size:420,cz:-90,shadow:false})];
export const put=(g,x,z,r=0,dy=0)=>{g.position.set(x,th(x,z)+dy,z);g.rotation.set(0,r,0);return g};
/* piedra irregular */
const _r=stone(5,1024,1024,[186,168,140],.05);
export function roca(w,h,d,sem,det=5){const q=new T.IcosahedronGeometry(1,det),p=q.attributes.position,n=new V3();for(let i=0;i<p.count;i++){n.fromBufferAttribute(p,i);const f=x=>Math.sign(x)*Math.pow(Math.abs(x),.62);let X=f(n.x),Y=f(n.y),Z=f(n.z);const b=1+.26*(fb(X*1.4+sem,Y*1.7+Z*1.3+sem)-.5)+.08*(fb(X*5+sem,Y*5+Z*4)-.5),t=1-.16*sm(-.2,1,Y);p.setXYZ(i,X*b*w/2*t,Y*b*h/2,Z*b*d/2*t)}q.computeVertexNormals();const o=new T.Mesh(q,M({..._r},5));o.castShadow=o.receiveShadow=true;const g=new T.Group();o.position.y=h/2-.10;g.add(o);S.add(g);return g}
export const piedra=roca(1.25,2.75,.95,3.1);
export const pasto=(()=>{seed(5);const g=new T.InstancedMesh(new T.ConeGeometry(.022,.34,4),M({color:'#8a8a3c'}),5200),q=new T.Object3D(),c=new T.Color();for(let i=0;i<5200;i++){const a=rnd()*6.283,r=3.2+15*Math.pow(rnd(),.7),x=r*Math.cos(a),z=r*Math.sin(a)-3,s=.5+rnd()*.9;q.position.set(x,th(x,z)+.10*s,z);q.rotation.set((rnd()-.5)*.5,rnd()*6,(rnd()-.5)*.5);q.scale.setScalar(fb(x*.4,z*.4)>.44&&z<1.6?s*.8:.001);q.updateMatrix();g.setMatrixAt(i,q.matrix);g.setColorAt(i,c.setRGB(.7+rnd()*.5,.7+rnd()*.4,.6))}g.receiveShadow=true;S.add(g);return g})();
export const samuel=fig({h:1.52,c1:'#8d7f68',c2:'#f1ead8',beard:false}),samK=kneel({h:1.5,c1:'#8d7f68',c2:'#f1ead8',lean:0});
export const ayuda=[fig({h:1.42,c1:'#74512f',c2:'#c9a873'}),fig({h:1.44,c1:'#4f6058',c2:'#d9ccb0'})];
export const cant=jar(.62),agua=new T.Mesh(new T.CylinderGeometry(.035,.055,1,10),new T.MeshStandardMaterial({color:'#bfe0ee',roughness:.15,emissive:'#7fb4cc',emissiveIntensity:.35,transparent:true,opacity:.85})),charco=new T.Mesh(new T.CircleGeometry(.62,30),new T.MeshStandardMaterial({color:'#6b5a40',roughness:.08,metalness:.3}));charco.rotation.x=-Math.PI/2;S.add(agua,charco);
const mk=(n,s,f)=>{seed(s);const A=[[],[],[]];for(let i=0;i<n;i++){const p=f(i);if(p)A[i%3].push([p[0],th(p[0],p[1])-.03,p[1],p[2],.93+rnd()*.14])}return A};
const C3=[['#74512f','#cbb083'],['#5a4650','#d8c6a2'],['#4f6058','#d9ccb0']];
const de=(A,f)=>setOf(A.map((l,i)=>copies(f({h:1.40,c1:C3[i][0],c2:C3[i][1],lean:.45}),l)));
// gente de pie, mirando hacia la piedra (0,0)
export const pie=de(mk(74,41,()=>{const x=(rnd()-.5)*17,z=-3.6-rnd()*9;if(Math.abs(x)<1.9&&z>-6.5)return null;return[x,z,Math.atan2(.6-x,-.5-z)+(rnd()-.5)*.4]}),fig);
// gente de rodillas, repartida
export const rod=de(mk(60,43,()=>{const x=(rnd()-.5)*16,z=-1.8-rnd()*11;if(Math.abs(x)<1.7&&z>-6)return null;return[x,z,Math.PI+(rnd()-.5)*.9]}),kneel);
export const solos=[kneel({h:1.42,c1:'#74512f',c2:'#cbb083',lean:.6}),kneel({h:1.36,c1:'#5a4650',c2:'#d8c6a2',lean:.7}),kneel({h:1.40,c1:'#4f6058',c2:'#d9ccb0',lean:.55})];
// ejército: siluetas con lanza y escudo redondo
const sold=()=>{const g=fig({h:1.75,c1:'#2c2a30',c2:'#4c2f2a'}),l=new T.Mesh(new T.CylinderGeometry(.018,.022,2.7,5),M({color:'#3a2a20'})),p=new T.Mesh(new T.ConeGeometry(.055,.26,6),M({color:'#b9b4a6',metalness:.6,roughness:.35})),e=new T.Mesh(new T.CylinderGeometry(.34,.34,.06,18),M({color:'#7a5230',metalness:.35,roughness:.4}));l.position.set(.42,1.25,.12);p.position.set(.42,2.72,.12);e.position.set(-.26,.95,.30);e.rotation.x=Math.PI/2;g.add(l,p,e);return g};
const fil=(s,lado)=>{seed(s);const L=[];for(let f=0;f<7;f++)for(let i=0;i<30;i++){const x=lado*(.55+i*1.12+rnd()*.5),z=-47+f*1.7+rnd()*.7;L.push([x,th(x,z)-.05,z,(rnd()-.5)*.25,1.05+rnd()*.15])}return L};
export const ejer=[copies(sold(),fil(91,-1)),copies(sold(),fil(92,1))];
export const teas=[];seed(8);for(let i=0;i<16;i++){const x=(i-7.5)*4.1+rnd(),z=-37+rnd()*2,g=glow(1.5,[1,.46,.14],1);g.position.set(x,th(x,z)+3.6,z);teas.push(g)}
export const altar=setOf([[0,0,0,.9,.42,.7,1],[-.2,.36,.02,.62,.34,.6,4],[.26,.36,0,.56,.36,.58,7],[0,.66,0,.92,.22,.70,9]].map(([x,y,z,w,h,d,s])=>{const r=roca(w*1.15,h,d*1.1,s,3);r.position.set(x,y+.02,z);return r}));
export const brasa=glow(.9,[1,.5,.16],0),luzA=new T.PointLight('#ff9340',0,9,1.6);
export const haz=beam(1.4,.6,60,[1,.86,.58],0),halo=glow(4.2,[1,.72,.36],0),polvo=motes(420,[22,6,16],.09,[1,.80,.55]),chis=motes(300,[6,5,5],.075,[1,.80,.45]);polvo.position.set(0,0,-3);
seed(33);export const arb=[put(oak(1.5),-6.6,-6.8,.6),put(oak(1.3),8.2,-9.5,2),put(oak(1.2),-11,-15,3)];
export const sueltas=[[-3.4,1.2,.7,.45],[3.6,.6,.9,.5],[2.9,2.6,.45,.28],[-4.6,-1.6,1.1,.6]].map(([x,z,w,h],i)=>put(roca(w,h,w*.8,20+i,3),x,z,i));
export const B=[mkBolt(new V3(-7,62,-62),77),mkBolt(new V3(8,60,-58),4243),mkBolt(new V3(-3,64,-66),905)];
