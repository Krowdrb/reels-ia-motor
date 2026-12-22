// DECORADOS: el campamento de Abraham y Sara junto a las encinas (Génesis 17, 18 y 21)
import {T,V3,S,sm,mix,rnd,seed,M,nb,fb,terrain,mixc,TIERRA,fig,kneel,sheep,tent,cloth,jar,basket,cradle,baby,oak,glow,beam,motes,copies,setOf,straw,hold} from './kit3d.js';
seed(1721);const H=Math.hypot;export const put=(g,x,z,r=0,dy=0)=>{g.position.set(x,th(x,z)+dy,z);g.rotation.y=r;return g};
export const th=(x,z)=>{const r=H(x,z),rg=1-Math.abs(2*fb(x*.011+6,z*.011+1)-1);return(fb(x*.16+4,z*.16)-.5)*1.3*sm(4,11,r)+(fb(x*.6,z*.6)-.5)*.07+(fb(x*.03,z*.03)-.45)*7*sm(14,45,r)+24*Math.pow(rg,2.3)*sm(75,150,r)*(1-.6*Math.exp(-((x-z*.18)**2)/900))};
const col=(k,sl,y,x,z)=>mixc(mixc([.42,.32,.21],[.62,.49,.33],k).map(v=>v*(.7+.3*sl)),[.27,.27,.12],sm(.44,.66,fb(x*.11+2,z*.11))*.75*sm(3,8,H(x,z)));
const suelo=[terrain(th,col,{n:240,size:46,cz:-3}),terrain((x,z)=>th(x,z)-1.1*(1-sm(20,23,Math.max(Math.abs(x),Math.abs(z+3)))),col,{n:190,size:420,cz:-70,shadow:false})];
export const casa=tent(7.0,4.6,3.9);put(casa,1.2,-3.4,-.12);
export const lampara=new T.PointLight('#ffa352',0,9,1.6),luzT=glow(1.7,[1,.56,.22],0);lampara.position.set(1.9,th(1.4,-3)+2.2,-3.0);luzT.position.set(1.4,th(1.4,-3)+1.6,-4.2);
const alf=new T.Mesh(new T.PlaneGeometry(3.4,2.0),M({map:cloth([112,40,34],[216,172,102])}));alf.rotation.x=-Math.PI/2;alf.position.set(1.1,th(1.1,-1)+.05,-2.7);alf.receiveShadow=true;
seed(33);const arb=[put(oak(1.5),-4.6,-5.4,.6),put(oak(1.25),7.4,-8.5,2),put(oak(1.35),-9.5,-15,3),put(oak(1.1),13,-19,1)];
const otras=copies(tent(4.4,3.2,2.3,{map:cloth([140,108,74],[88,58,38])}),[[-7.5,th(-7.5,-12),-12,.5,1],[7.8,th(7.8,-14),-14,-.4,1.05],[-1.5,th(-1.5,-20),-20,.1,1],[14,th(14,-26),-26,-.3,1.1]]);
seed(52);const O=[];for(let i=0;i<20;i++){const x=(rnd()-.5)*26,z=-8-rnd()*16;O.push([x,th(x,z)-.02,z,rnd()*6.28,1+rnd()*.25])}const reb=copies(sheep(1),O);
export const ovejas=[put(sheep(1.15),-3.3,-1.7,.5),put(sheep(1.05),4.9,-1.6,2.5)];
export const cuna=cradle(1.2),nene=baby(1.0);export const sara=fig({h:1.42,c1:'#7f3f3c',c2:'#eadfc6'}),abr=fig({h:1.5,c1:'#56606e',c2:'#d9ccb2',staff:true,beard:false}),saraK=kneel({h:1.36,c1:'#7f3f3c',c2:'#eadfc6',lean:.3}),abrK=kneel({h:1.44,c1:'#56606e',c2:'#d9ccb2',lean:0});
export const gente=[['#7a5230','#c7a878'],['#4f5b52','#d9c3a0'],['#6a4a62','#cdb58c'],['#8a5a36','#e0c89c'],['#4a5a74','#d6cdb8'],['#6b5138','#c4a77c'],['#7a4636','#e4d2ae']].map(([c1,c2],i)=>fig({h:i==3?1.02:1.36+.04*(i%4),c1,c2}));
export const haz=beam(2.6,1.1,60,[1,.80,.48],0),hazN=beam(1.5,.5,60,[1,.86,.6],0),halo=glow(5,[1,.70,.36],0);
export const polvo=motes(420,[24,6,16],.09,[1,.80,.55]),chispas=motes(320,[7,4.2,5],.075,[1,.78,.42]);polvo.position.set(0,0,-3);
export const cant=[put(jar(1.05),4.3,-1.2,.4),put(jar(.85,'#9a6440'),4.95,-1.0,1)],fuego=new T.Group();{seed(4);for(let i=0;i<7;i++){const p=new T.Mesh(new T.IcosahedronGeometry(.13,1),M({color:'#5a4c42'}));p.position.set(Math.cos(i*.9)*.36,.05,Math.sin(i*.9)*.36);p.castShadow=true;fuego.add(p)}}export const llamas=[0,1,2].map(i=>{const f=new T.Mesh(new T.ConeGeometry(.13-.03*i,.5-.09*i,8),new T.MeshBasicMaterial({color:new T.Color(4+i*3,1.7+i*1.4,.35+i*.3)}));f.position.set((i-1)*.09,.27,.03*i);fuego.add(f);return f});export const luzF=new T.PointLight('#ff8f3a',0,9,1.7);luzF.position.y=.7;fuego.add(luzF);
export const mundo=setOf(suelo,casa,lampara,luzT,alf,...arb,otras,reb,...ovejas,cuna,nene,sara,abr,saraK,abrK,...gente,haz,hazN,halo,polvo,chispas,...cant,fuego);
/* el niño en brazos de una figura de pie */
export const brazos=(g,b)=>{const h=g.scale.x,a=g.rotation.y;b.visible=true;hold(g,1);b.position.set(g.position.x+Math.sin(a)*.30*h,g.position.y+1.02*h,g.position.z+Math.cos(a)*.30*h);b.rotation.set(0,a,.16,'XYZ')};
