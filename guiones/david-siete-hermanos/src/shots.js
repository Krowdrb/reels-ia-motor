// LOS PLANOS: David, el que nadie llamó (1 Samuel 16:1–13). Los tiempos cuelgan de las frases (L).
import {T,W,H,V3,cam,cl,sm,mix,U,sea,dove,boltG,setC,cLight,TL,nz,lk,io,light,mood,key,title,finish,hold,alza,walk} from './kit3d.js';
import * as D from './set.js';
dove.visible=boltG.visible=false;sea.visible=false;
const L=TL.L,E=i=>L[i].at+L[i].dur,F=(i,f)=>L[i].at+L[i].dur*f,P=Math.PI,{th,put,HX,HZ}=D;export const DUR=TL.DUR;
const C=[0,E('l1')+.2,E('l2')+.22,E('l3')+.22,E('l4')+.3,E('l5')+.42,E('l6')+.25,E('l7')+.30,E('l8')+.32,DUR],N=C.length-1;
export const OY=[215,190,235,268,190,235,195,200,215];
const c0=[-1.5,1.55,8.7],l0=[.02,1.75,0];
const FILA=[...Array(7)].map((_,i)=>[1.62-.50*i,-.30-i*1.25]);   // fila que se aleja
const senala=(g,q,k,al=1.18)=>{const[b,s]=g.userData.br[q];b.position.set(s*mix(.27,.34,k),mix(.98,al,k),mix(.06,.14,k));b.rotation.set(mix(-.35,-.3,k),0,mix(s*.22,s*1.45,k))};
export function shots(t){let n=0;while(n<N-1&&t>=C[n+1])n++;const s=t-C[n],k=cl(s/(C[n+1]-C[n])),e=io(k),bk=((t+1.4)%2.9)<.12?.12:1;
 sea.visible=false;U.ship.value=U.lampI.value=0;cLight.intensity=0;D.luzD.intensity=0;U.t.value=t+4;U.ct.value=t*1.6+31;cam.up.set(0,1,0);cam.setViewOffset(W,H,0,OY[n],W,H);let ex=1,ray=0;
 for(const g of[D.cue,D.samuel,D.isai,D.david,D.davidK,D.cay,...D.herm,D.aceite,D.haz,D.haz2,D.hazL,D.halo,D.haloC,D.chis])g.visible=false;
 for(const g of[D.samuel,D.isai,D.david,...D.herm]){g.rotation.set(0,0,0);hold(g,0)}D.herm.forEach((g,i)=>g.scale.setScalar(1.68-.045*i));D.david.scale.setScalar(1.12);D.polen.userData.tick(t,.55,.14);
 const sombra=a=>{const c=key.shadow.camera;if(c.right!=a||c.top!=a){Object.assign(c,{left:-a,right:a,top:a,bottom:-a});c.updateProjectionMatrix()}};sombra(14);key.target.position.set(0,0,0);
 const luz=(x,y,z,i)=>{cLight.position.set(x,y,z);cLight.intensity=i},at=(x,z,o)=>setC({p:new V3(x,th(x,z)+(o.dy||0),z),blink:bk,...o}),pon=(g,x,z,r=0,dy=0)=>{g.visible=true;return put(g,x,z,r,dy)},quieto=(g,i)=>{g.rotation.z=.012*Math.sin(t*1.5+i*1.7)};
 const lleva=(k=0)=>{const g=D.samuel,a=g.rotation.y,h=1.52;D.cue.visible=true;const X=mix(-.40,-.24,k),Y=mix(.86,1.30,k),Z=mix(.24,.44,k);D.cue.position.set(g.position.x+(Math.cos(a)*X+Math.sin(a)*Z)*h,g.position.y+Y*h,g.position.z+(-Math.sin(a)*X+Math.cos(a)*Z)*h);D.cue.rotation.set(0,a+P,0)};
 const dia=(d=1)=>{mood('dia',{sun:[-.80,.42,.35]});U.day.value=d;U.blue.value=.52;light('#b4cdf0','#6a6a3a',1.25*d,'#ffe6b8',4.0*d,new V3(-12,15,-9),'#ffe8c8',1.15*d,new V3(7,8,14))},tarde=(d=1)=>{mood('atardecer',{sun:[-.10,.10,-.99]});U.day.value=d;light('#b2b6d8','#6e6038',1.25*d,'#ffc27c',3.8*d,new V3(-4,11,-16),'#ffd9b0',1.35*d,new V3(7,8,14))};
 if(n==0||n==8){const fin=n==8,tt=fin?t-DUR:t;dia();const T0=F('l1',.10),T1=F('l1',.62);
  D.herm.forEach((g,i)=>{const[x,z]=FILA[i];pon(g,x,z,-.35);quieto(g,i);if(!fin){const q=sm(T0+(T1-T0)*i/7,T0+(T1-T0)*i/7+.34,t);g.rotation.y=mix(-.35,-.35-2.5,q);g.rotation.x=0}});
  pon(D.samuel,-1.50,-.9,1.15);D.samuel.rotation.z=.012*Math.sin(t);lleva(0);
  const lx=mix(-.72,-.72,0);at(lx,1.9,{ry:.38+.10*Math.sin(tt*1.5),s:.98,aL:.25,aR:.5+.3*Math.sin(tt*2.4),rx:0});luz(-1.2,2.4,5.6,3.4);
  if(fin){const a=sm(F('l9',.50),F('l9',.72),t)*(1-sm(.88,1,k)*.0);pon(D.david,.42,1.35,-.35);D.haz.visible=D.halo.visible=true;D.haz.position.set(.55,-.1,1.2);D.haz.material.uniforms.k.value=.07*a;D.halo.position.set(.42,1.1,.7);D.halo.scale.setScalar(.6);D.halo.material.uniforms.k.value=.16*a;D.chis.visible=true;D.chis.position.set(.5,.1,.6);D.chis.userData.tick(t,.7*a,.5)}
  const c1=[-2.3,3.6,12.2],l1=[.35,2.1,-5];if(!fin){const g=io(cl((s-.8)/(C[1]-.8)));cam.fov=mix(44,48,g);cam.position.copy(lk(c0,c1,g));cam.lookAt(...lk(l0,l1,g))}else{const g=io(cl(s/(DUR-C[8]-.1)));cam.fov=mix(47,44,g);cam.position.copy(lk([.6,2.6,11.0],c0,g));cam.lookAt(...lk([.2,1.7,-2],l0,g))}ex=.84;ray=.25}
 else if(n==1){dia();const w=k,z=mix(4.4,-.6,w);pon(D.samuel,.45,z,P);walk(D.samuel,t*1.1,.45,z,th(.45,z));D.samuel.rotation.y=P;lleva(.0);pon(D.isai,1.75,-4.6,-.25);hold(D.isai,.5);
  at(-.68,z+.75,{ry:mix(P-.3,P-.9,sm(.6,.9,k)),s:.98,walk:t*13,st:.5,aL:.35,aR:.35+.4*sm(.7,.85,k),dy:.05*Math.abs(Math.sin(t*9))});luz(-.6,2.6,z+4.6,3.2);
  cam.fov=48;cam.position.copy(lk([1.7,2.5,13.2],[-.6,3.3,10.4],e));cam.lookAt(mix(-.25,.2,e),2.0,-5);ex=.84;ray=.25}
 else if(n==2){dia(.96);const g=pon(D.herm[0],.62,-.45,-.55);g.scale.setScalar(1.95);quieto(g,1);const a=sm(F('l3',.62),F('l3',.85),t);pon(D.samuel,-1.35,-1.55,1.05);D.samuel.rotation.x=-.05*a;lleva(a);
  at(-.55,1.5,{ry:.55,rx:-.26*sm(.1,.35,k),s:.92,aL:.2+.3*a,aR:.2+.3*a});luz(-.4,1.9,5.0,3.6);
  cam.fov=mix(50,46,e);cam.position.copy(lk([-1.0,.95,8.4],[-.3,.80,7.8],e));cam.lookAt(mix(-.1,.05,e),mix(1.75,2.05,e),-.4);ex=.86;ray=.55}
 else if(n==3){const a=sm(F('l4',.02),F('l4',.22),t),b=sm(F('l4',.60),F('l4',.78),t);dia(mix(.9,.50,a));U.gray.value=.55*a;U.blue.value=mix(.52,.30,a);pon(D.herm[0],2.05,-.75,-1.35);quieto(D.herm[0],1);D.herm[0].scale.setScalar(1.72);
  pon(D.samuel,.0,-.9,mix(1.2,-.95-1.45,sm(F('l4',.50),F('l4',.72),t)));lleva(mix(.9,.1,a));D.haz.visible=D.haz2.visible=true;D.haz.position.set(.0,-.1,-1.2);D.haz2.position.set(.0,-.1,-1.2);D.haz.material.uniforms.k.value=.20*a*(1-b);D.haz2.material.uniforms.k.value=.16*a*(1-b);
  D.hazL.visible=true;D.hazL.material.uniforms.k.value=.42*b;D.halo.visible=true;D.halo.position.set(HX,th(HX,HZ)+1.6,HZ);D.halo.scale.setScalar(2.0);D.halo.material.uniforms.k.value=.55*b;D.chis.visible=true;D.chis.position.set(0,.1,-1);D.chis.userData.tick(t,.9*a*(1-.6*b),.5);
  at(.55,1.55,{ry:mix(-.15,P+.75,sm(.60,.74,k)),s:.98,aL:.2+.5*b,aR:.2+.3*b,rx:0});luz(2.4,2.6,5.0,4.6);
  cam.fov=mix(46,43,e);cam.position.copy(lk([5.2,2.6,8.8],[4.4,3.0,9.6],e));cam.lookAt(...lk([-.3,1.7,-1.5],[-4.9,2.5,-5.4],io(sm(.3,.95,k))));ex=mix(.9,1.12,a)}
 else if(n==4){dia(mix(.98,.86,k));pon(D.samuel,-.85,.35,P+.55);lleva(.3);const q=cl((t-C[4])/((E('l5')+.1)-C[4]));D.herm.forEach((g,i)=>{const u=(q*1.12-i*.128)/.36,x=mix(4.6,-5.4,u);if(u<0||u>1)return;const z=-1.9+.25*Math.sin(i*2);g.visible=true;walk(g,t*1.7+i,x,z,th(x,z));g.rotation.y=-P/2+.12});
  const b=sm(F('l5',.80),F('l5',.98),t);D.samuel.rotation.x=.05*b;at(.62,1.35,{ry:mix(P-.55,.05,b)+.35*Math.sin(t*3.2)*(1-b),s:.98,aL:.2,aR:.2,blink:b>.7?.6:bk});luz(.2,2.5,5.2,3.6);
  cam.fov=46;cam.position.copy(lk([1.4,2.3,9.2],[-.4,2.1,10.2],e));cam.lookAt(mix(.0,-.05,e),1.8,-1.6);ex=.86;ray=.2}
 else if(n==5){const v=io(sm(F('l6',.40),F('l6',.92),t)),a=sm(F('l6',.26),F('l6',.38),t);tarde(1);sombra(24);key.target.position.set(-7,0,-7);key.position.add(new V3(-7,0,-7));
  pon(D.isai,.35,-.9,-2.35);senala(D.isai,0,a,1.22);D.isai.rotation.y=-2.55;pon(D.samuel,1.75,-.35,mix(-1.2,-2.2,a));lleva(.2);
  pon(D.david,HX+.15,HZ+1.4,2.9);D.david.scale.setScalar(1.2);quieto(D.david,1);D.cay.visible=true;D.cay.position.set(HX-.32,th(HX,HZ+1.4)-.05,HZ+1.35);D.cay.rotation.set(0,2.6,.05);D.cay.scale.setScalar(1.15);D.halo.visible=true;D.halo.position.set(HX-1.1,th(HX,HZ)+2.1,HZ-1.4);D.halo.scale.setScalar(1.1);D.halo.material.uniforms.k.value=.30*v;
  if(v<.5)at(-.75,.55,{ry:mix(.7,P+.55,sm(.14,.26,k)),s:.98,aL:.2+.4*a,aR:.2});else at(HX+1.35,HZ+1.9,{ry:.25,s:.92,aL:.3,aR:.9+.35*Math.sin(t*7)});
  const p0=[2.9,2.5,9.2],pm=[-1.5,6.4,1.5],p1=[HX+3.9,th(HX,HZ)+1.7,HZ+10.6],B=(a,b,c,q)=>a.map((_,i)=>(1-q)*(1-q)*a[i]+2*q*(1-q)*b[i]+q*q*c[i]);const pc=B(p0,pm,p1,v);cam.fov=mix(47,45,v);cam.position.set(...pc);cam.lookAt(...lk([-.1,1.75,-1.5],[HX+.55,th(HX,HZ)+1.35,HZ+.4],io(cl(v*1.25))));
  const cp=cam.position;luz(cp.x-.5,cp.y+.4,cp.z-4.6,3.4);ex=.90;ray=.45}
 else if(n==6){tarde(1);const w=cl((t-C[6])/(F('l7',.52)-C[6])),z=mix(-9.4,-.9,w),b=sm(F('l7',.50),F('l7',.74),t);const LP=[[-2.05,-1.6,1.1],[2.1,-1.2,-1.1],[-2.5,-3.4,1.0],[2.6,-3.1,-1.0],[-2.35,-5.4,.8],[2.9,-5.2,-.8],[-3.2,-7.2,.7]];D.herm.forEach((g,i)=>{const[x,Z,r]=LP[i];pon(g,x,Z,r);quieto(g,i)});
  pon(D.david,.12,z,0);if(w<1){const y=th(.12,z)+.10*Math.abs(Math.sin(t*9));D.david.position.y=y;D.david.rotation.set(.12,0,.05*Math.sin(t*9))}D.haz.visible=D.haz2.visible=D.halo.visible=true;D.haz.position.set(.12,-.1,-1.1);D.haz2.position.set(.12,-.1,-1.1);D.haz.material.uniforms.k.value=.17*b;D.haz2.material.uniforms.k.value=.16*b;D.halo.position.set(.12,1.3,-1.9);D.halo.scale.setScalar(1);D.halo.material.uniforms.k.value=.42*b;D.chis.visible=true;D.chis.position.set(.1,.1,-1.2);D.chis.userData.tick(t,1.2*b,.7);
  pon(D.samuel,1.55,.9,P+.75);lleva(.4+.4*b);at(-.95,1.55,{ry:mix(P-.45,.45,sm(.72,.86,k)),s:.98,aL:.2+.8*b,aR:.2+.8*b,dy:.13*Math.abs(Math.sin(t*7))*b});luz(-.4,2.6,5.3,3.8);
  cam.fov=mix(44,47,e);cam.position.copy(lk([-.5,2.0,9.4],[.6,2.7,11.2],e));cam.lookAt(.02,mix(1.5,1.9,e),-2);ex=.90;ray=.55}
 else{tarde(.95);const a=sm(F('l8',.05),F('l8',.30),t),ab=sm(F('l8',.22),F('l8',.42),t),fi=1-sm(.90,1,k)*.25;const LP=[[-2.3,-1.9,.9],[2.35,-2.0,-.9],[-1.5,-3.0,.5],[1.55,-3.1,-.5],[-.55,-3.7,.2],[.6,-3.75,-.2],[-3.0,-3.4,.8]];D.herm.forEach((g,i)=>{const[x,Z,r]=LP[i];pon(g,x,Z,r);quieto(g,i)});pon(D.isai,3.1,-3.3,-.8);
  pon(D.davidK,.0,-.35,.0);D.davidK.userData.up.rotation.x=.22+.10*a;const S0=D.samuel;pon(S0,.98,-.62,-1.42);{const[b,q]=S0.userData.br[1];b.position.set(q*mix(.27,.12,a),mix(.98,1.24,a),mix(.06,.30,a));b.rotation.set(mix(-.35,-1.75,a),0,mix(q*.22,q*.3,a))}
  const hy=th(0,-.35);D.cue.visible=true;const X=.14,Y=mix(1.95,2.02,a);D.cue.position.set(X,hy+Y,-.35);D.cue.rotation.set(0,0,mix(-.35,.55,a));D.aceite.visible=ab>0;D.aceite.position.set(X-.05,hy+Y-.03,-.35);D.aceite.material.uniforms.f.value=ab;D.aceite.material.uniforms.k.value=fi;
  D.haz.visible=D.haz2.visible=D.halo.visible=D.haloC.visible=true;D.haz.position.set(0,-.1,-.7);D.haz2.position.set(0,-.1,-.7);D.haz.material.uniforms.k.value=.20*a;D.haz2.material.uniforms.k.value=.17*a;D.halo.position.set(0,1.5,-1.7);D.halo.scale.setScalar(1+.25*a);D.halo.material.uniforms.k.value=.45*a;D.haloC.position.set(0,hy+1.25,.15);D.haloC.material.uniforms.k.value=.55*ab;D.luzD.position.set(0,2.6,.7);D.luzD.intensity=5*ab;D.chis.visible=true;D.chis.position.set(0,.1,-.8);D.chis.userData.tick(t,1.7*a,.8);
  at(-1.18,1.15,{ry:.62,s:.98,aL:.25+.6*ab,aR:.25+.6*ab,rx:0,dy:0});luz(-.6,2.5,5.0,3.8);cam.fov=mix(42,49,e);cam.position.copy(lk([-.9,2.0,8.2],[.9,3.3,11.4],e));cam.lookAt(mix(-.05,.05,e),mix(1.45,1.95,e),-1.2);ex=.92;ray=.8}
 finish(t,{ex,ray});title(t,'LA CASA DE ISAÍ','1 Samuel 16:1–13',Math.min(3,C[1]*.6));
}
