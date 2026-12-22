// DECORADOS: el refugio con el pesebre, el camino a Belén, el mesón y el campo de los pastores (Lucas 2)
import {T,V3,S,sm,mix,rnd,seed,wood,stone,M,nb,fb,terrain,mixc,TIERRA,fig,sheep,palm,torch,house,kneel,manger,baby,straw,glow,beam,motes,setOf} from './kit3d.js';
seed(2024);const put=(g,x,y,z,r=0)=>{g.position.set(x,y,z);g.rotation.y=r;return g};
const box=(w,h,d,m,x,y,z)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o};
const mSt=M({...stone(7,1024,768,[176,148,116],.3)},6),mRf=M(wood(9,1024,512,[112,78,48],true),5),mBm=M({color:'#4e3120'}),mDr=M(wood(5,512,1024,[120,74,42]),5);mDr.map.rotation=mDr.bumpMap.rotation=Math.PI/2;
const noche=(k,sl)=>mixc([.20,.19,.13],[.34,.31,.20],k).map(v=>v*(.7+.3*sl)),polvo=(k,sl)=>mixc([.34,.25,.16],[.50,.38,.25],k).map(v=>v*(.75+.25*sl));
/* pueblo escalonado de n casas alrededor de (x,y,z) */
function town(n,x,y,z,sd,sp=1,th){seed(sd);const a=[];for(let i=0;i<n;i++){const u=(i+.5)/n*2-1,q=house(2.2+rnd()*1.8,1.8+rnd()*1.8,2.4,{door:rnd()<.45,light:rnd()<.8});const r=(rnd()-.5)*3.5;const X=x+u*11*sp+rnd()*1.4,Z=z-(i%3)*3+r*.4;a.push(put(q,X,th?th(X,Z)-.45+(i%3)*.55:y+(1-u*u)*2.6-1.2+(i%3)*.9,Z,(rnd()-.5)*.5));q.children[0].scale.y=1.6;q.children[0].position.y*=.55}return a}
// ---------- 1 refugio ----------
export const thA=(x,z)=>(fb(x*.35,z*.35)-.5)*.35*sm(3,8,Math.hypot(x,z))+7.5*sm(20,46,Math.hypot(x*.7-9,z*.6))*sm(-6,-24,z)+(fb(x*.05,z*.05)-.4)*5*sm(12,40,Math.hypot(x,z));
export const farol=new T.Group();{const c=new T.Mesh(new T.CylinderGeometry(.075,.09,.2,8,1,true),M({color:'#2a1c12'})),f=new T.Mesh(new T.SphereGeometry(.05,10,8),new T.MeshBasicMaterial({color:new T.Color(14,7,2)})),w=box(.012,.5,.012,mBm,0,.34,0);f.scale.y=1.5;c.scale.set(.5,.12,.5);c.position.y=.12;const b=c.clone();b.position.y=-.10;farol.add(c,b,f,w)}
export const lamp=new T.PointLight('#ffa04a',5,11,1.6);lamp.position.y=-.1;farol.add(lamp);farol.position.set(.42,2.02,-1.0);
export const pes=manger(1),nino=baby(.92),luzN=new T.PointLight('#ffcf86',0,9,1.5),brillo=glow(1.15,[1,.66,.28],0);luzN.position.set(0,1.35,.25);brillo.position.set(0,.98,.05);
const techo=box(6.4,.14,4.3,mRf,0,2.72,-.15);techo.rotation.x=.16;techo.material.map.repeat.set(2,1);techo.material.bumpMap.repeat.set(2,1);
const vigas=[];for(const x of[-2.7,0,2.7]){const v=box(.16,.16,4.4,mBm,x,2.60,-.15);v.rotation.x=.16;vigas.push(v)}
seed(5);const paja=put(straw(1500,5.6,3.2,.10),0,.0,-.1),paja2=put(straw(600,1.7,1.1,.42),-1.95,0,-1.05);
export const maria=kneel({h:1.32,c1:'#3d6187',c2:'#e4e6ea',lean:.30}),jose=fig({h:1.42,c1:'#6d4a30',c2:'#a98a62',staff:true,beard:false});put(maria,-.98,0,-.42,1.15);put(jose,1.35,0,-1.05,-.75);
export const ado=[kneel({h:1.4,c1:'#6b5138',c2:'#c4a77c',lean:.38}),kneel({h:1.3,c1:'#59483c',c2:'#a2876a',lean:.30}),fig({h:1.4,c1:'#75553a',c2:'#d0b68e'})];put(ado[0],-1.25,0,2.35,Math.PI-.35);put(ado[1],1.5,0,2.5,Math.PI+.4);put(ado[2],2.45,0,1.5,Math.PI+.75);
const ovA=[put(sheep(1.05),-2.35,0,1.75,.5)];
const suA=[terrain(thA,(k,sl)=>polvo(k*.8,sl),{n:190,size:34}),terrain((x,z)=>thA(x,z)-.25*sm(15,17,Math.max(Math.abs(x),Math.abs(z)))-.6*(1-sm(14,17,Math.max(Math.abs(x),Math.abs(z)))),noche,{n:150,size:260,shadow:false})];
export const refugio=setOf(suA,box(5.9,2.5,.34,mSt,0,1.2,-2.05),box(.34,2.35,2.5,mSt,-2.85,1.15,-.95),box(.17,2.75,.17,mBm,2.75,1.36,1.55),box(.17,2.75,.17,mBm,-2.75,1.36,1.55),box(6.1,.18,.18,mBm,0,2.52,1.55),techo,...vigas,paja,paja2,pes,nino,luzN,brillo,farol,maria,jose,...ado,...ovA,...town(13,17,6.3,-44,31,1,thA));
export const testigos={ado,ovA};
// ---------- 2 camino ----------
export const thB=(x,z)=>(fb(x*.22+3,z*.22)-.5)*.7*sm(1.1,4,Math.abs(x+.9*Math.sin(z*.16)))+7.4*sm(-9,-40,z)*(.75+.25*sm(26,4,Math.abs(x-3)))+(fb(x*.05+7,z*.05)-.35)*9*sm(10,34,Math.abs(x));
const senda=(k,sl,y,x,z)=>{const p=sm(1.7,.7,Math.abs(x+.9*Math.sin(z*.16)));return mixc(TIERRA.pradera(k,sl).map((v,i)=>v*[1.15,1,.8][i]),[.56,.43,.29],p*.85)};
export const mB=fig({h:1.33,c1:'#3d6187',c2:'#e4e6ea'}),jB=fig({h:1.46,c1:'#6d4a30',c2:'#a98a62',staff:true,beard:false});
seed(77);const palB=[[-4.6,-5,1.1],[5.0,-9,1.0],[-6.8,-13,1.2],[4.4,1.0,.9]].map(([x,z,s],i)=>put(palm(s),x,thB(x,z),z,i*1.3));
export const camino=setOf(terrain(thB,senda,{n:230,size:56,cz:-14}),terrain((x,z)=>thB(x,z)-1.2*(1-sm(26,29,Math.max(Math.abs(x),Math.abs(z+14)))),senda,{n:130,size:300,shadow:false}),mB,jB,...palB,...town(17,2.5,6.9,-36,12,.95,thB));
// ---------- 3 mesón ----------
const thC=(x,z)=>(fb(x*.4,z*.4)-.5)*.10+(fb(x*.05,z*.05)-.4)*6*sm(16,50,Math.hypot(x,z));
const mPa=M({...stone(9,1024,1024,[202,172,132],.22)},5),dw=1.9,dh=2.55,fw=7.4,fh=4.7,zc=-1;
export const hojas=[1,-1].map(s=>{const g=new T.Group(),q=box(dw/2-.02,dh,.10,mDr,-s*dw/4,dh/2,0);g.add(q);for(const y of[.5,2.0]){g.add(box(dw/2-.06,.12,.05,mBm,-s*dw/4,y,.07))}const r=new T.Mesh(new T.TorusGeometry(.08,.02,8,16),M({color:'#2b2320',metalness:.6,roughness:.4}));r.position.set(-s*(dw/2-.16),1.2,.09);g.add(r);g.position.set(s*dw/2,0,zc+.02);return g});
export const mV=new T.MeshBasicMaterial({color:new T.Color(2.2,.95,.28)}),mR=new T.MeshBasicMaterial({color:new T.Color(2.6,1.2,.4)});
const ven=(x,y)=>{const p=new T.Mesh(new T.PlaneGeometry(.75,.85),mV);p.position.set(x,y,zc+.215);return[p,box(1.0,.12,.22,mBm,x,y+.49,zc+.24),box(1.0,.10,.26,mBm,x,y-.48,zc+.25),box(.05,.85,.06,mBm,x,y,zc+.24),box(.75,.05,.06,mBm,x,y,zc+.24)]};
const rend=box(dw,.05,.03,mR,0,.03,zc-.02),rend2=box(.03,dh,.03,mR,0,dh/2,zc-.02);export const rendijas=[rend,rend2];
export const pC=manger(1.0),nC=baby(.92),lC=new T.PointLight('#ffc070',0,12,1.4),gC=glow(1.3,[1,.66,.28],0);put(pC,0,0,-3.6);put(nC,0,.94,-3.6);lC.position.set(0,1.7,-3.1);gC.position.set(0,1.0,-3.5);
export const lS=new T.SpotLight('#ffbe6a',0,18,.62,.7,1.1);lS.position.set(0,1.9,-3.8);lS.target.position.set(0,0,3);
const mInt=M({...stone(6,512,512,[168,132,92],.3)},5);seed(9);const pajC=put(straw(900,3.4,2.6,.10),0,0,-3.4);
export const tC=[put(torch(5),-1.75,1.05,zc+.42),put(torch(5),1.75,1.05,zc+.42)];
export const mC2=fig({h:1.33,c1:'#3d6187',c2:'#e4e6ea'}),jC=fig({h:1.46,c1:'#6d4a30',c2:'#a98a62',staff:true,beard:false});put(mC2,-.95,0,1.05,Math.PI-.15);put(jC,-.05,0,.55,Math.PI+.05);
export const meson=setOf(terrain(thC,polvo,{n:180,size:70}),box((fw-dw)/2,fh,.4,mPa,-(fw+dw)/4,fh/2,zc),box((fw-dw)/2,fh,.4,mPa,(fw+dw)/4,fh/2,zc),box(dw,fh-dh,.4,mPa,0,dh+(fh-dh)/2,zc),box(dw+.5,.24,.55,mBm,0,dh+.12,zc+.03),box(.2,dh,.5,mBm,-dw/2-.1,dh/2,zc),box(.2,dh,.5,mBm,dw/2+.1,dh/2,zc),box(fw+.3,.22,.7,mBm,0,fh+.05,zc),
 box(.3,3.4,5,mInt,-2.6,1.7,-3.6),box(.3,3.4,5,mInt,2.6,1.7,-3.6),box(5.4,3.4,.3,mInt,0,1.7,-5.6),box(5.6,.2,5,mInt,0,3.4,-3.6),...ven(-2.45,2.75),...ven(2.45,2.75),...hojas,rend,rend2,pC,nC,lC,gC,lS,lS.target,pajC,...tC,mC2,jC,
 put(house(4.2,3.4,4,{light:true}),-6.6,0,-1.4,.35),put(house(4.0,2.9,4,{light:true}),6.5,0,-1.2,-.4),put(palm(1.15),-4.6,0,.3,1),...town(9,0,5.5,-20,5));
// ---------- 4 campo ----------
export const thD=(x,z)=>(fb(x*.16+1,z*.16)-.5)*1.5+(fb(x*.035+2,z*.035)-.42)*17*sm(14,55,Math.hypot(x,z));
export const pas=[fig({h:1.45,c1:'#6b5138',c2:'#c4a77c',staff:true,beard:false}),fig({h:1.38,c1:'#59483c',c2:'#a2876a'}),kneel({h:1.36,c1:'#75553a',c2:'#d0b68e',lean:.05}),fig({h:1.3,c1:'#75553a',c2:'#d0b68e'})];
export const ov=[];seed(41);for(const[x,z]of[[-3.6,1.2],[-4.5,-.6],[3.9,.9],[4.9,-1.0],[3.2,-2.7],[-2.9,-3.2],[-6.2,-2.4],[6.6,-3.0],[1.7,-4.3]])ov.push(put(sheep(1+rnd()*.25),x,thD(x,z)-.02,z,rnd()*6.28));
export const haz=beam(2.5,.7,46,[1,.80,.46],0),haz2=beam(1.1,.3,46,[1,.92,.74],0),halo=glow(7,[1,.72,.36],0),luzD=new T.PointLight('#ffdc9a',0,40,1.1),coro=motes(2600,[70,46,40],.42,[1,.82,.5]),anillo=new T.Mesh(new T.RingGeometry(.2,6.2,60),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{k:{value:0}},vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 p;uniform float k;void main(){float r=length(p)/6.2;gl_FragColor=vec4(vec3(1.,.72,.34)*k*pow(max(1.-r,0.),1.6),1.);}`}));
for(const o of[haz,haz2])o.position.set(0,thD(0,-3.4)-.3,-3.4);halo.position.set(0,3.4,-3.6);luzD.position.set(0,4.2,-2.6);coro.position.set(0,5,-26);anillo.rotation.x=-Math.PI/2;anillo.position.set(0,thD(0,-3.4)+.45,-3.4);
export const lejos=glow(2.6,[1,.62,.24],1.4);lejos.position.set(-9,thD(-9,-34)+1.4,-34);const casita=put(house(3,2.2,2.6,{light:true,door:true}),-9,thD(-9,-34),-35,.2);
export const campo=setOf(terrain(thD,(k,sl)=>TIERRA.pradera(k,sl).map((v,i)=>v*[1.1,1.25,1.3][i]),{n:230,size:52,cz:-4}),terrain((x,z)=>thD(x,z)-1.4*(1-sm(23,27,Math.max(Math.abs(x),Math.abs(z+4)))),(k,sl)=>TIERRA.pradera(k,sl).map(v=>v*1.1),{n:130,size:300,shadow:false}),...pas,...ov,haz,haz2,halo,luzD,coro,anillo,lejos,casita,...town(9,-15,thD(-15,-44)+1.5,-46,8,.8,thD));
