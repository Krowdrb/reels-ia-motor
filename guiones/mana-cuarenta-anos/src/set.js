// DECORADOS: el campamento de Israel en el desierto, el maná, la tienda de noche y la marcha (Éxodo 16)
import {T,V3,S,sm,mix,rnd,seed,M,nb,fb,terrain,mixc,TIERRA,fig,kneel,tent,cloth,jar,basket,torch,glow,beam,motes,mist,grains,copies,setOf,palm} from './kit3d.js';
seed(1445);const put=(g,x,y,z,r=0)=>{g.position.set(x,y,z);g.rotation.y=r;return g},H=Math.hypot;
const arena=(k,sl,y)=>mixc([.43,.32,.22],[.64,.50,.35],k).map(v=>v*(.70+.30*sl)),risco=(k,sl,y)=>mixc(arena(k,sl),mixc([.25,.17,.13],[.43,.30,.22],k),sm(4,11,y));
// ---------- campamento ----------
export const th=(x,z)=>{const r=H(x,z),rg=1-Math.abs(2*fb(x*.012+3,z*.012+8)-1);return(fb(x*.14,z*.14)-.5)*1.5*sm(3.5,11,r)+(fb(x*.6,z*.6)-.5)*.09+sm(-6,-60,z)*3.2+27*Math.pow(rg,2.4)*sm(80,150,r)*(1-.65*Math.exp(-((x-z*-.32)**2)/900))};
const suelo=[terrain(th,arena,{n:240,size:44,cz:-3}),terrain((x,z)=>th(x,z)-1.1*(1-sm(19,22,Math.max(Math.abs(x),Math.abs(z+3)))),risco,{n:200,size:420,cz:-70,shadow:false})];
const T1=[],T2=[],T3=[];seed(88);for(let f=0;f<13;f++){const z=-9-f*5.2,n=5+f*2;for(let i=0;i<n;i++){const x=(i-(n-1)/2)*6.6+(rnd()-.5)*2.4+(f%2)*2,Z=z+(rnd()-.5)*1.8;if(Math.abs(x)<1.6&&f<4)continue;(rnd()<.45?T1:rnd()<.6?T2:T3).push([x,th(x,Z)-.05,Z,(rnd()-.5)*.8,.8+rnd()*.35])}}
const mt=(a,b)=>({map:cloth(a,b)});
const tiendas=[copies(tent(4.8,3.4,2.4),T1),copies(tent(4.4,3.2,2.3,mt([150,116,78],[92,60,38])),T2),copies(tent(5.0,3.4,2.5,mt([112,60,42],[206,166,110])),T3)];
export const luces=[];[...T1,...T2].filter(a=>a[2]>-34).forEach(([x,y,z],i)=>{if(i%2)return;const g=glow(1.5,[1,.55,.2],0);g.position.set(x,y+.9,z+.4);luces.push(g)});
// maná: granos ordenados desde el centro para que se extienda
{seed(16)}const pts=[];for(let i=0;i<26000;i++){const a=rnd()*6.283,r=15*Math.pow(rnd(),.62);pts.push([r*Math.cos(a),r*Math.sin(a)-1,r+rnd()*1.6])}pts.sort((a,b)=>a[2]-b[2]);
export const mana=grains(pts.length,i=>{const[x,z]=pts[i];return[x,th(x,z)+.016,z]},.029,'#fff6e2',.25,0),NM=pts.length;
export const niebla=[mist(120,[24,.9,15],[.78,.83,.94])];niebla[0].position.set(0,0,-3);
export const cesto=basket(1.25),lleno=grains(420,i=>{const a=rnd()*6.283,r=.40*Math.sqrt(rnd());return[r*Math.cos(a),.13*(1-(r/.40)**2)+rnd()*.03,r*Math.sin(a)]},.045);
export const cesto2=basket(1.25),lleno2=grains(420,i=>{const a=rnd()*6.283,r=.40*Math.sqrt(rnd());return[r*Math.cos(a),.13*(1-(r/.40)**2)+rnd()*.03,r*Math.sin(a)]},.045);
export const pon=(c,l,x,z,k=1)=>{c.position.set(x,th(x,z)-.01,z);l.position.set(x,th(x,z)+.10+.33*k,z);l.scale.setScalar(.55+.45*k);l.visible=k>.02;c.visible=true};
export const pieza=grains(7,i=>[(i%3-1)*.05,.03*(i%2),(i/3|0)*.05-.05],.055,'#fffaf0',.5);
export const gente=[fig({h:1.5,c1:'#7a5230',c2:'#c7a878'}),fig({h:1.4,c1:'#6a3f35',c2:'#d9c3a0'}),fig({h:1.45,c1:'#4f5b52',c2:'#b89a6c'}),fig({h:1.0,c1:'#8a5a36',c2:'#e0c89c'}),fig({h:1.42,c1:'#5b4a62',c2:'#cdb58c'})];
export const agach=[kneel({h:1.42,c1:'#7a5230',c2:'#c7a878',lean:.5}),kneel({h:1.34,c1:'#6a3f35',c2:'#d9c3a0',lean:.42}),kneel({h:1.4,c1:'#4f5b52',c2:'#b89a6c',lean:.5})];
export const cestos=[0,1,2,3,4].map(i=>basket(.8));
seed(61);const F1=[],F2=[],K1=[];for(let i=0;i<64;i++){const x=(rnd()-.5)*34,z=-5.5-rnd()*26;if(H(x,z)<6)continue;(i%3==0?K1:i%2?F1:F2).push([x,th(x,z)-.03,z,rnd()*6.28,.92+rnd()*.15])}
export const multitud=setOf(copies(fig({h:1.45,c1:'#74512f',c2:'#cbb083'}),F1),copies(fig({h:1.4,c1:'#5a4650',c2:'#d8c6a2'}),F2),copies(kneel({h:1.4,c1:'#6b5a3c',c2:'#c9a873',lean:.5}),K1));
export const vacios=[jar(1.2),jar(1.0,'#9a6440'),jar(.9,'#c08a5c')];
export const polvo=motes(500,[26,7,18],.10,[1,.72,.42]);polvo.position.set(0,0,-3);
export const campo=setOf(suelo,...tiendas,...luces,mana,...niebla,cesto,lleno,cesto2,lleno2,pieza,...gente,...agach,...cestos,multitud,...vacios,polvo);
// ---------- tienda por dentro, de noche ----------
const tg=(x,z)=>(fb(x*.5,z*.5)-.5)*.05+(fb(x*.06,z*.06)-.5)*3*sm(9,30,H(x,z));
export const cant=jar(1.35),tapa=new T.Mesh(new T.CylinderGeometry(.27,.25,.07,24),M({color:'#8a5534'})),viejo=grains(240,i=>{const a=rnd()*6.283,r=.17*Math.sqrt(rnd());return[r*Math.cos(a),.05*(1-(r/.17)**2)+rnd()*.02,r*Math.sin(a)]},.034,'#7d6a35',.03);
tapa.castShadow=tapa.receiveShadow=true;const mGu=M({color:'#d9b98c',roughness:.45});export const gusanos=[0,1,2,3,4].map(i=>{const g=new T.Group();for(let k=0;k<9;k++){const s=new T.Mesh(new T.SphereGeometry(.034-.0022*Math.abs(k-4),10,8),mGu);s.castShadow=true;g.add(s)}return g});
const casaT=tent(7.4,4.6,3.3),est=new T.Mesh(new T.PlaneGeometry(6.4,3.6),M({map:cloth([120,44,32],[214,168,96])}));est.rotation.x=-Math.PI/2;est.position.set(0,.045,.2);est.receiveShadow=true;
export const lampT=new T.PointLight('#ff9d45',7,10,1.6),llama=glow(.45,[1,.6,.22],1.5),lamT=new T.Group();{const p=new T.Mesh(new T.LatheGeometry([[0,0],[.13,.01],[.17,.06],[.12,.11],[.03,.12]].map(a=>new T.Vector2(...a)),18),M({color:'#a5673e'})),f=new T.Mesh(new T.SphereGeometry(.035,10,8),new T.MeshBasicMaterial({color:new T.Color(12,6,1.6)}));f.scale.y=1.9;f.position.set(.13,.16,0);lamT.add(p,f);lampT.position.set(.13,.42,.1);llama.position.set(.13,.18,0);lamT.add(lampT,llama)}
put(lamT,-1.05,.42,-.55);const ban=new T.Mesh(new T.CylinderGeometry(.24,.28,.42,10),M({color:'#6b4527'}));ban.position.set(-1.05,.21,-.55);ban.castShadow=true;
const cojin=[[2.3,-1.0,.4],[1.7,-1.4,-.2],[-2.6,-1.1,.2]].map(([x,z,r],i)=>{const c=new T.Mesh(new T.CapsuleGeometry(.22,.7,6,12),M({map:cloth([[70,84,96],[150,96,52],[96,52,60]][i],[220,190,140])}));c.rotation.set(0,r,Math.PI/2);c.scale.set(.75,1,1.1);c.position.set(x,.2,z);c.castShadow=true;return c});
export const duerme=[put(kneel({h:1.3,c1:'#6a3f35',c2:'#d9c3a0',lean:.7}),2.55,0,.1,-1.2)];put(cant,0,.04,.35);viejo.position.set(0,.04+.93,.35);
export const tienda=setOf(terrain(tg,arena,{n:150,size:70}),casaT,est,cant,tapa,viejo,...gusanos,lamT,ban,...cojin,...duerme,put(jar(.95,'#9a6440'),-2.55,0,.3),put(basket(.9),1.5,.04,-.7),copies(tent(4.8,3.4,2.4),[[-11,0,-9,.4,1],[10,0,-12,-.5,1.1],[2,0,-19,.1,1],[-6,0,-22,.2,1]]));
// ---------- la marcha ----------
export const tm=(x,z)=>2.6*Math.sin(x*.075+1.2+.4*Math.sin(z*.05))*Math.cos(z*.06)+(fb(x*.03,z*.03)-.5)*5+26*sm(70,150,H(x,z+30))*Math.pow(fb(x*.02+5,z*.02),1.4)*1.6-2;
export const ruta=u=>{const x=mix(15,-9,u)+2*Math.sin(u*9),z=mix(-4,-46,u);return[x,z]};
export const marcha=[0,1,2].map(j=>{const n=70,o=fig({h:[1.5,1.38,1.1][j],c1:['#6d4a2c','#5a4650','#7d5a38'][j],c2:['#cbb083','#e0d0ae','#b89a6c'][j],staff:j==0,beard:false});return copies(o,Array.from({length:n},()=>[0,0,0,0,1]))});
export const nube=beam(3.6,6.5,70,[1,.80,.52],0),nubeB=glow(17,[1,.66,.32],0),roca=new T.Mesh(new T.IcosahedronGeometry(1.7,4),M({color:'#8a5c3c'},4));{const p=roca.geometry.attributes.position,v=new V3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=1+.34*(fb(v.x*1.1+v.y*.7+9,v.z*1.1-v.y*.6)-.5);const an=v.y<0?1-v.y*1.1:1;p.setXYZ(i,v.x*k*1.2*an+(v.y<-1.3?v.x*4:0),v.y<0?v.y*3.2:Math.min(v.y*k*.8,.85),v.z*k*an+(v.y<-1.3?v.z*4:0))}roca.geometry.computeVertexNormals();roca.castShadow=roca.receiveShadow=true}
export const desierto=setOf(terrain(tm,arena,{n:260,size:130,cz:-30}),terrain((x,z)=>tm(x,z)-1.6*(1-sm(58,64,Math.max(Math.abs(x),Math.abs(z+30)))),risco,{n:170,size:620,cz:-60,shadow:false}),...marcha,nube,nubeB,roca);
