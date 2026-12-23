// DECORADOS: la casa de Nazaret, Belén de noche, el desierto, Egipto y el taller (Mateo 1–2)
import {T,V3,S,sm,mix,rnd,seed,wood,stone,cloth,M,nb,fb,terrain,mixc,TIERRA,fig,sleeper,baby,palm,oak,torch,house,jar,glow,beam,motes,copies,setOf,straw,sheep} from './kit3d.js';
seed(120);const H=Math.hypot;export const box=(w,h,d,m,x,y,z,ry=0)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.y=ry;o.castShadow=o.receiveShadow=true;return o};
const mPa=M({...stone(8,1024,1024,[206,176,136],.18)},5),mSu=M({...stone(6,1024,1024,[176,146,108],.28)},4),mMa=M(wood(5,512,512,[138,92,54]),4),mBm=M({color:'#5a3a24'});
const J={h:1.46,c1:'#6d4a30',c2:'#a98a62',staff:true,beard:false},MA={h:1.33,c1:'#3d6187',c2:'#e4e6ea'};
// ---------- cuarto y taller ----------
export const dorm=sleeper({h:1.12,map:cloth([112,78,50],[206,170,118])});dorm.position.set(.78,0,-.15);dorm.rotation.y=-.10;
export const brillo=glow(2.1,[1,.70,.34],0),hazS=beam(1.0,.35,9,[1,.82,.5],0),chS=motes(260,[4.2,3.4,2.6],.075,[1,.80,.45]),luzS=new T.PointLight('#ffcf8a',0,9,1.5);brillo.position.set(.7,1.75,-.5);hazS.position.set(.7,.25,-.35);chS.position.set(.7,.4,-.3);luzS.position.set(.7,1.7,.3);
export const vela=new T.Group();{const p=new T.Mesh(new T.LatheGeometry([[0,0],[.12,.01],[.16,.06],[.11,.10],[.03,.11]].map(a=>new T.Vector2(...a)),18),M({color:'#a5673e'})),f=new T.Mesh(new T.SphereGeometry(.034,10,8),new T.MeshBasicMaterial({color:new T.Color(12,6,1.6)}));f.scale.y=1.9;f.position.set(.12,.15,0);vela.add(p,f)}export const luzV=new T.PointLight('#ff9d45',5,8,1.6);luzV.position.set(.12,.4,.1);vela.add(luzV,);vela.position.set(-2.0,1.02,-1.35);
const ven=[box(.16,1.5,.3,mBm,-1.05,2.35,-2.02),box(.16,1.5,.3,mBm,.25,2.35,-2.02),box(1.6,.16,.36,mBm,-.4,3.1,-2.02),box(1.6,.16,.42,mBm,-.4,1.62,-1.98),box(.07,1.4,.07,mBm,-.4,2.35,-2.02),box(1.2,.07,.07,mBm,-.4,2.35,-2.02)];
const pared=[box(2.4,4.2,.3,mPa,-2.3,2.1,-2.1),box(3.2,4.2,.3,mPa,1.9,2.1,-2.1),box(1.4,1.6,.3,mPa,-.4,.8,-2.1),box(1.4,1.05,.3,mPa,-.4,3.68,-2.1),box(.3,4.2,5.4,mPa,-3.45,2.1,.4),box(.3,4.2,5.4,mPa,3.45,2.1,.4)];
const banco=[box(1.9,.12,.75,mMa,-2.1,.96,-1.3),box(.12,.95,.12,mBm,-2.95,.47,-1.05),box(.12,.95,.12,mBm,-1.25,.47,-1.05),box(.12,.95,.12,mBm,-2.95,.47,-1.6),box(.12,.95,.12,mBm,-1.25,.47,-1.6)];
const tablas=[];for(let i=0;i<6;i++){const b=box(.22,2.7-.18*(i%3),.06,mMa,2.35+i*.17,1.25,-1.78+.03*i);b.rotation.x=-.13;b.rotation.z=.04*(i%2?1:-1);tablas.push(b)}
const rueda=new T.Mesh(new T.TorusGeometry(.52,.07,8,26),mBm);rueda.position.set(-3.18,.55,.35);rueda.rotation.y=Math.PI/2-.12;rueda.castShadow=true;
seed(8);const viruta=straw(260,2.2,1.3,.06,'#e0b878');viruta.position.set(-1.9,.02,-.9);
const pisoS=new T.Mesh(new T.PlaneGeometry(60,60),mSu);mSu.map.repeat.set(9,9);mSu.bumpMap.repeat.set(9,9);pisoS.rotation.x=-Math.PI/2;pisoS.receiveShadow=true;
export const joseT=fig({...J,staff:false}),ninoT=fig({h:.86,c1:'#e0d2b4',c2:'#f0e6cf'}),mariaT=fig(MA),tablaT=box(1.5,.07,.34,mMa,0,0,0);
export const cuarto=setOf(pisoS,...pared,...ven,...banco,...tablas,rueda,viruta,vela,dorm,brillo,hazS,chS,luzS,joseT,ninoT,mariaT,tablaT);
// ---------- pueblo (Nazaret de día; Belén de noche) ----------
export const thP=(x,z)=>(fb(x*.2+3,z*.2)-.5)*.6*sm(3,8,H(x,z))+5.2*sm(-7,-34,z)*(.7+.6*fb(x*.05,z*.03))+(fb(x*.04,z*.04+3)-.45)*8*sm(16,50,H(x,z))+7.5*sm(-31,-46,z);
const colP=(k,sl,y,x,z)=>mixc(mixc([.42,.32,.21],[.60,.47,.32],k).map(v=>v*(.7+.3*sl)),[.24,.27,.11],sm(.40,.62,fb(x*.1+2,z*.1))*.85*sm(4,9,H(x,z)));
const cs=[];const pc=(q,x,z,r,dy=-.05)=>{q.position.set(x,thP(x,z)+dy,z);q.rotation.y=r;cs.push(q);return q};
seed(19);export const casaJ=pc(house(3.6,2.9,3.2,{door:true,doorX:-.6}),2.1,-3.6,-.18);pc(house(2.9,2.4,2.8,{light:true}),-3.7,-5.2,.35);pc(house(3.2,3.2,3,{}),6.4,-6.4,-.4);for(let i=0;i<20;i++){const x=(rnd()-.5)*30,z=-10-rnd()*20;pc(house(2+rnd()*1.6,1.9+rnd()*1.4,2.4,{door:rnd()<.5,light:rnd()<.8}),x,z,(rnd()-.5)*.8,-.3)}
seed(23);pc(oak(1.15),-6.2,-1.6,1);pc(oak(.95),7.2,-1.2,2);pc(palm(1.05),-1.5,-8.6,1);pc(jar(1.0),3.7,-1.75,.4);pc(jar(.8,'#9a6440'),4.2,-1.55,1);
export const joseP=fig(J),mariaP=fig(MA),ninoP=baby(.9),ninoG=fig({h:.86,c1:'#e0d2b4',c2:'#f0e6cf'});
export const teas=[];for(let i=0;i<16;i++){const g=glow(1.5,[1,.42,.12],0),d=glow(.34,[6,3,1],0);teas.push([g,d])}
export const hazP=beam(1.7,.6,46,[1,.82,.5],0),brP=glow(3.2,[1,.68,.32],0);
export const pueblo=setOf(terrain(thP,colP,{n:230,size:46,cz:-6}),terrain((x,z)=>thP(x,z)-1.2*(1-sm(20,23,Math.max(Math.abs(x),Math.abs(z+6)))),colP,{n:170,size:360,cz:-50,shadow:false}),...cs,joseP,mariaP,ninoP,ninoG,...teas.flat(),hazP,brP);
// ---------- desierto y huellas ----------
export const thD=(x,z)=>(fb(x*.10+1,z*.10)-.5)*1.7*sm(1.0,5,Math.abs(x-ruta(z)))+(fb(x*.03,z*.03)-.45)*9*sm(14,48,H(x,z))+15*Math.pow(fb(x*.018+4,z*.018),1.5)*sm(50,110,H(x,z));
export function ruta(z){return .9*Math.sin(z*.13)+.35*Math.sin(z*.31+1)}
const are=(k,sl)=>mixc([.42,.31,.20],[.66,.51,.35],k).map(v=>v*(.68+.32*sl));
const mH=new T.MeshStandardMaterial({color:'#3b2818',roughness:1,transparent:true,opacity:.62,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});export const NH=150;
const hu=(f,w,l,n)=>{const g=new T.CircleGeometry(1,14);g.rotateX(-Math.PI/2);const m=new T.InstancedMesh(g,mH,n),q=new T.Object3D();for(let i=0;i<n;i++){const[x,z,r]=f(i);q.position.set(x,thD(x,z)+.022,z);q.rotation.set(0,r,0);q.scale.set(w,1,l);q.updateMatrix();m.setMatrixAt(i,q.matrix)}m.frustumCulled=false;m.renderOrder=1;S.add(m);return m};
export const zH=i=>9-i*.36;export const huJ=hu(i=>{const z=zH(i);return[ruta(z)+.40+(i%2?.12:-.12),z,.06*(i%2?1:-1)]},.085,.17,NH),huM=hu(i=>{const z=zH(i)+.15;return[ruta(z)-.42+(i%2?.10:-.10),z,.06*(i%2?1:-1)]},.07,.14,NH),huC=hu(i=>{const z=9-(i>>1)*.30-(i%2)*.12;return[ruta(z)+1.45+(i%4<2?-.22:.22),z,0]},.05,.05,220);
export const joseD=fig(J),mariaD=fig(MA),ninoD=baby(.9);seed(3);const du=[palm(1.1),palm(.9)].map((p,i)=>{const x=[-6.5,-8][i],z=[-9,-10.5][i];p.position.set(x,thD(x,z),z);p.rotation.y=i*2;return p});
export const desierto=setOf(terrain(thD,are,{n:240,size:48,cz:-8}),terrain((x,z)=>thD(x,z)-1.2*(1-sm(21,24,Math.max(Math.abs(x),Math.abs(z+8)))),are,{n:170,size:420,cz:-70,shadow:false}),huJ,huM,huC,joseD,mariaD,ninoD,...du);
// ---------- Egipto ----------
const mPi=M({...stone(26,1024,1024,[214,176,118],.30)},6);mPi.map.repeat.set(4,1);mPi.bumpMap.repeat.set(4,1);
export const thE=(x,z)=>(fb(x*.18+7,z*.18)-.5)*.55*sm(3.5,8,H(x,z))-2.2*sm(-8.5,-11.5,z)*sm(-26,-20,z)+(z<-20?1.6*sm(-22,-34,z):0)+(fb(x*.03+3,z*.03)-.5)*5*sm(34,80,H(x,z));
const pir=(x,z,w,h)=>{const p=new T.Mesh(new T.ConeGeometry(w*.707,h,4,1),mPi);p.rotation.y=Math.PI/4+.12;p.position.set(x,h/2+.4,z);p.castShadow=p.receiveShadow=true;return p};
seed(31);const pe=[];for(const[x,z,s]of[[-4.8,-4.2,1.1],[-6.2,-6.6,1.25],[5.6,-6.9,1.2],[7.6,-5.0,1.0],[-9,-3,1.1],[2.8,-7.8,.9],[-2.2,-7.6,1],[-12,-24,1.4],[14,-23,1.5],[4,-23,1.2]]){const p=palm(s);p.position.set(x,thE(x,z),z);p.rotation.y=rnd()*6;pe.push(p)}
export const joseE=fig(J),mariaE=fig(MA),ninoE=fig({h:.80,c1:'#e0d2b4',c2:'#f0e6cf'}),casaE=house(3.2,2.5,2.8,{door:true,doorX:-.5});casaE.position.set(3.0,thE(3,-3.4)-.05,-3.4);casaE.rotation.y=-.3;export const hazE=beam(1.5,.5,46,[1,.82,.5],0),brE=glow(2.8,[1,.68,.32],0);hazE.position.set(2.9,thE(3,-3.4)+2.4,-3.5);brE.position.set(2.9,3.6,-3.6);
const agua=new T.Mesh(new T.PlaneGeometry(160,17),new T.MeshStandardMaterial({color:'#2f6f86',roughness:.12,metalness:.55,emissive:'#7a4a34',emissiveIntensity:.35}));agua.rotation.x=-Math.PI/2;agua.position.set(0,-.95,-15.5);agua.receiveShadow=true;
export const egipto=setOf(terrain(thE,(k,sl,y,x,z)=>mixc(mixc([.46,.34,.20],[.68,.52,.33],k).map(v=>v*(.7+.3*sl)),[.16,.25,.08],sm(-5.5,-8.5,z)*sm(-27,-22,z)*.85),{n:220,size:52,cz:-10}),terrain((x,z)=>thE(x,z)-1.4*(1-sm(23,26,Math.max(Math.abs(x),Math.abs(z+10)))),(k,sl)=>mixc([.48,.35,.21],[.68,.52,.34],k),{n:150,size:460,cz:-90,shadow:false}),pir(-17,-78,46,30),pir(23,-100,52,34),pir(1,-62,17,11),...pe,agua,casaE,joseE,mariaE,ninoE,hazE,brE);
