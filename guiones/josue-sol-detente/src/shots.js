// LOS PLANOS: Josué y el sol que se detuvo (Josué 10:6–14). Los tiempos cuelgan de las frases (L).
import {T,W,H,V3,cam,cl,sm,mix,U,sea,dove,boltG,setC,cLight,TL,nz,lk,io,light,mood,key,title,finish,hold,alza,walk} from './kit3d.js';
import * as D from './set.js';
dove.visible=boltG.visible=sea.visible=false;
const L=TL.L,E=i=>L[i].at+L[i].dur,F=(i,f)=>L[i].at+L[i].dur*f,P=Math.PI,{th,thG,PY}=D;export const DUR=TL.DUR;
const C=[0,E('l1')+.2,E('l2')+.25,E('l3')+.3,E('l4')+.25,E('l5')+.4,E('l6')+.5,E('l7')+.35,E('l8')+.3,DUR],N=C.length-1;
export const OY=[205,215,200,215,220,205,245,225,205];
const c0=[-.25,1.75,7.4],l0=[.15,2.55,-5];
/* un brazo hacia el cielo (el otro, abajo) */
const manda=(g,q,k)=>{const[b,s]=g.userData.br[q];b.position.set(s*mix(.27,.29,k),mix(.98,1.42,k),mix(.06,.13,k));b.rotation.set(mix(-.35,.42,k),0,mix(s*.22,-s*.30,k))};
export function shots(t){let n=0;while(n<N-1&&t>=C[n+1])n++;const s=t-C[n],k=cl(s/(C[n+1]-C[n])),e=io(k),bk=((t+1.4)%2.9)<.12?.12:1,g1=n==1;
 D.gabaon.visible=g1;D.pena.visible=n!=3;D.valle.visible=!g1;U.ship.value=U.lampI.value=0;cLight.intensity=0;U.t.value=t+4;U.ct.value=t*1.2+7;cam.up.set(0,1,0);cam.setViewOffset(W,H,0,OY[n],W,H);let ex=1,ray=0;
 for(const g of[D.josue,D.josK,D.tropa,...D.solos,...D.teas,...D.lejos,...D.est,...D.reyes,D.sol,D.aura,D.aura2,D.luna,D.lunaA,D.haz,D.polvo,D.nube,D.chis,...D.tol])g.visible=false;
 for(const g of[D.josue,...D.solos]){hold(g,0);g.rotation.set(0,0,0)}D.josK.rotation.set(0,0,0);D.josK.userData.up.rotation.x=.1;D.tropa.position.set(0,0,0);
 {const a=n==1?20:n==4||n==7?18:13,c=key.shadow.camera;if(c.right!=a||c.top!=a){Object.assign(c,{left:-a,right:a,top:a,bottom:-a});c.updateProjectionMatrix()}}
 const luz=(x,y,z,i)=>{cLight.position.set(x,y,z);cLight.intensity=i},Y=g1?thG:th,at=(x,z,o)=>setC({p:new V3(x,(o.y??Y(x,z))+(o.dy||0),z),blink:bk,...o}),pon=D.put;
 // astro a D0 de la cámara en la dirección (x,y,-1); así no depende de dónde esté la cámara
 const astro=(o,x,y,k=1,D0=420)=>{o.visible=k>0;o.position.copy(cam.position).add(new V3(x,y,-1).normalize().multiplyScalar(D0));if(o.geometry.type=='CircleGeometry')o.quaternion.copy(cam.quaternion)};
 const solEn=(x,y,q=1)=>{cam.updateMatrixWorld();astro(D.sol,x,y);astro(D.aura,x,y,1,410);astro(D.aura2,x,y,1,415);D.sol.scale.setScalar(q);D.aura.material.uniforms.k.value=.55;D.aura2.material.uniforms.k.value=.8;U.sun.value.set(x,y,-1).normalize()};
 const lunaEn=(x,y,a=1)=>{cam.updateMatrixWorld();astro(D.luna,x,y);astro(D.lunaA,x,y,1,415);D.luna.material.opacity=a;D.lunaA.material.uniforms.k.value=.30*a};
 const oro=(d=1,sx=-.1)=>{mood('atardecer',{sun:[sx,.3,-.95]});U.day.value=.92*d;light('#aab6de','#7a5a40',1.2*d,'#ffc58c',3.7*d,new V3(sx*30,15,-20),'#cdd2f0',1.25*d,new V3(8,8,16))};
 const noche=(q=1)=>{mood('noche',{sun:[-.5,.6,-.6]});light('#7088c8','#2a2a34',.9*q,'#b9caff',1.8*q,new V3(-9,13,-9),'#93a6dc',.6*q,new V3(8,7,14))};
 const jos=(x=.95,z=-1.5,r=P-.10)=>{const g=D.josue;g.visible=true;g.position.set(x,PY,z);g.rotation.set(0,r,0);return g};
 if(n==0||n==8){const fin=n==8,tt=fin?t-DUR:t;oro(.98,-.14);D.tropa.visible=true;const g=jos();manda(g,1,1);g.rotation.z=.012*Math.sin(tt*1.3);          // el brazo hacia el sol
  D.chis.visible=true;D.chis.position.set(.3,0,-2);D.chis.userData.tick(tt+40,.6,.25);at(-.62,.30,{ry:.34+.09*Math.sin(tt*1.5),s:1.0,aL:.25,aR:.75+.3*Math.sin(tt*2.5),rz:.015*Math.sin(tt*1.8)});luz(-.3,2.4,4.8,3.4);
  if(!fin){const q=io(cl((s-.4)/(C[1]-.4)));cam.fov=mix(44,50,q);cam.position.copy(lk(c0,[-1.2,3.4,11.6],q));cam.lookAt(...lk(l0,[.2,2.5,-7],q))}else{const q=io(cl(s/(DUR-C[8]-.1)));cam.fov=mix(47,44,q);cam.position.copy(lk([-.8,2.4,9.8],c0,q));cam.lookAt(...lk([.2,2.5,-6],l0,q))}solEn(-.09,.33);D.aura.material.uniforms.k.value=.42;ex=.95;ray=.9}
 else if(n==1){noche(.9);light('#7a86b8','#3a2a24',.85,'#b9c6f4',1.6,new V3(-10,16,8),'#ffb27a',.5,new V3(9,5,14));D.fuG.forEach((g,i)=>g.material.uniforms.k.value=.8*(1+.18*nz(t*4,i)));D.luG.forEach((l,i)=>l.intensity=15*(1+.12*nz(t*4,i+3))); // Gabaón, rodeada por cinco campamentos
  const q=sm(F('l2',.50),F('l2',.64),t);at(-.55,5.0,{ry:mix(P-.4,.32,q),s:.98,aL:.2+.6*q,aR:.2+.6*q,dy:.10*Math.sin(P*cl((t-F('l2',.55))/.35))});luz(-.2,4.3,9.2,5.2);cam.fov=mix(58,50,e);cam.position.copy(lk([1.2,17.5,22.5],[-.5,7.6,17.2],e));cam.lookAt(...lk([0,1.0,-9],[.1,3.0,-13],e));D.polvo.visible=true;D.polvo.position.set(0,0,-6);D.polvo.userData.tick(t,.35,.2);ex=1.45}
 else if(n==2){const a=sm(F('l3',.05),F('l3',.60),t);noche(.75);D.tol.forEach((g,i)=>{g.visible=true;const x=i?3.1:-2.9,z=-5.2-i*.8;g.position.set(x,th(x,z)-.05,z);g.rotation.y=i?-.35:.35});                                 // no tengas miedo
  const g=pon(D.josK,.42,-.35,P-.35);g.userData.up.rotation.x=mix(.55,-.10,a);D.haz.visible=true;D.haz.position.set(.42,th(.42,-.35)-.2,-2.2);D.haz.material.uniforms.k.value=.085*a;D.chis.visible=true;D.chis.position.set(.4,0,-.4);D.chis.userData.tick(t+20,.9*a,.35);pon(D.teas[0],-2.0,-3.0).userData.tick(t);
  key.color.lerp(new T.Color('#ffd9a0'),.8*a);at(-.78,.80,{ry:mix(P-.7,.42,sm(.55,.72,k)),s:.96,aL:.2+.35*a,aR:.2+.35*a});luz(-.2,2.4,4.4,4.2+1.5*a);cam.fov=mix(47,41,e);cam.position.copy(lk([-1.3,2.7,9.8],[.45,2.0,8.0],e));cam.lookAt(...lk([.05,1.6,-2],[.02,1.45,-1.5],e));ex=1.45}
 else if(n==3){noche(.95);const v=1.7,rut=z=>3.6*sm(1,-9,z)-6.5*sm(-9,-26,z);                                                                                       // la marcha, cuesta arriba toda la noche
  D.solos.forEach((g,i)=>{const f=(i>>1),z=-.9-f*1.75-s*v*.55,x=(i%2?.95:.10)+.12*Math.sin(i*2.3)+rut(z);g.visible=true;walk(g,t*1.35+i*.8,x,z,th(x,z));g.rotation.y=P});const j=D.josue;j.visible=true;walk(j,t*1.35,.55,1.2-s*v*.55,th(.55,1.2));j.rotation.y=P;
  D.teas.forEach((g,i)=>{const z=-1.4-i*2.1-s*v*.55,x=(i%2?1.6:-.45)+rut(z);pon(g,x,z,0,.75);g.userData.tick(t)});D.lejos.forEach((g,i)=>{const u=i/34,z=-12-u*34-s*.8,x=rut(z)+3.2*Math.sin(u*6)*sm(.3,.6,u)+(i%2)*.6;g.visible=true;g.position.set(x,th(x,z)+1.7,z);g.material.uniforms.k.value=.9*(1+.2*nz(t*4,i))});
  at(-.95,2.3-s*v*.42,{ry:P+.25-(P-.35)*sm(.55,.72,k),s:.96,walk:t*13,st:.55*(1-.6*sm(.5,.6,k)),aL:.25,aR:.3});luz(-.5,2.6,5.4,5.0);cam.fov=50;cam.position.copy(lk([-1.5,1.9,8.6],[-.4,5.6,9.6],e));cam.lookAt(...lk([.4,1.7,-5],[.6,-.2,-9],e));lunaEn(mix(-.17,-.15,e),mix(.27,.17,e));ex=1.5}
 else if(n==4){mood('amanecer',{sun:[.45,.10,-.89]});light('#a8b4dc','#7a583e',1.2,'#ffc08a',3.5,new V3(16,10,-14),'#d0d4f0',1.1,new V3(-8,8,16));const T0=F('l5',.30),h=Math.max(0,t-T0);        // los cinco ejércitos huyen
  D.reyes.forEach((g,i)=>{g.visible=true;const X=(i-2)*4.6,d=h*(3.6+.5*(i%3)),z=-23-(i%2)*2.6-d,x=X*(1+d*.02);g.position.set(x,th(x,z-2)+.05*Math.abs(Math.sin(t*9+i)),z);g.rotation.y=.10*Math.sin(i*2)+(i-2)*-.05;const f=D.est[i];f.visible=true;const c=sm(.15+i*.10,.75+i*.10,h);f.position.set(X+.8,th(X,-21),-20.5-(i%2)*2.6);f.rotation.set(0,.1*Math.sin(t*2+i),(i%2?1.45:-1.45)*c)});
  D.nube.visible=true;D.nube.position.set(0,-6.4,-27-h*2);D.nube.userData.tick(t,.40*sm(0,.6,h),.8);[[-1.9,-2.6,P-.1],[2.7,-2.7,P+.1],[-2.9,-3.3,P],[-1.1,-3.5,P+.05]].forEach(([x,z,r],i)=>{pon(D.solos[i],x,z,r).position.y+=.05*Math.abs(Math.sin(t*7+i))});const j=jos(.95,-1.5,P-.05);manda(j,1,.75*sm(.05,.2,k));
  at(-.72,-.15,{ry:mix(P-.3,.35,sm(.62,.78,k)),s:1.0,aL:.3+.6*sm(0,.4,h),aR:.3+.6*sm(0,.4,h),dy:.12*Math.sin(P*cl(h/.35))});luz(-.3,2.4,4.9,3.4);cam.fov=mix(48,44,e);cam.position.copy(lk([1.6,6.6,10.6],[-.4,7.4,9.8],e));cam.lookAt(...lk([.1,-1.6,-13],[.05,-2.0,-14],e));ex=.92;ray=.6}
 else if(n==5){const a=sm(F('l6',.58),F('l6',.74),t);oro(.82,.20);D.tropa.visible=true;const g=jos(.55,-1.5,P-.05);manda(g,1,a);g.rotation.x=-.05*a;                                                    // habla con Dios delante de todos
  [[-1.75,-2.6,1.1],[2.45,-2.3,-1.0],[-2.35,-.9,1.4]].forEach(([x,z,r],i)=>pon(D.solos[i],x,z,r));D.polvo.visible=true;D.polvo.position.set(0,0,-4);D.polvo.userData.tick(t,.4,.2);at(-.74,-.55,{ry:mix(P-.5,P-.3,k),s:.90,aL:.15+.3*a,aR:.15+.3*a,rx:-.10*a});luz(-.3,2.4,4.6,3.2);
  cam.fov=mix(47,42,e);cam.position.copy(lk([1.1,3.0,9.2],[-.45,1.15,7.6],e));cam.lookAt(...lk([.1,1.8,-3],[.15,3.0,-4],e));solEn(mix(.10,.13,e),mix(.19,.24,e),.9);ex=.92;ray=mix(.4,.9,a)}
 else if(n==6){const a=sm(0,.45,k);oro(1.06,0);U.ct.value=t*1.2+7+9*io(k);D.tropa.visible=true;const g=jos(.10,-1.5,P);manda(g,1,1);D.chis.visible=true;D.chis.position.set(0,0,-2);D.chis.userData.tick(20,1.1*a,0);D.polvo.visible=true;D.polvo.position.set(0,0,-6);D.polvo.userData.tick(20,.7,0);   // el sol no se mueve; las nubes corren
  D.haz.visible=false;at(mix(-.66,-1.02,e),mix(.10,1.05,e),{ry:mix(P-.5,.30,sm(.58,.74,k)),s:.98,aL:.3+.6*a,aR:.3+.6*a});luz(-.4,2.5,5.0,3.6);cam.fov=mix(44,60,e);cam.position.copy(lk([.15,1.5,7.4],[.0,2.6,11.4],e));cam.lookAt(...lk([.05,3.0,-5],[.0,4.6,-8],e));solEn(0,.40,mix(1.0,1.55,a));lunaEn(-.27,.50,.55*a);D.aura.material.uniforms.k.value=mix(.55,.95,a);ex=.92;ray=1.3}
 else{oro(1.0,-.05);D.tropa.visible=true;const g=jos(.55,-1.5,P-.05),a=sm(F('l8',.52),F('l8',.80),t);manda(g,1,1-.75*a);hold(g,0);if(a<.99)manda(g,1,1-a);D.chis.visible=true;D.chis.position.set(.3,0,-2);D.chis.userData.tick(t,1.0,.3);                                           // la voz de un hombre
  D.haz.visible=true;D.haz.position.set(.55,PY-.2,-3.0);D.haz.material.uniforms.k.value=.08*a;[[-2.1,-2.5,2.2],[2.7,-2.4,-2.2]].forEach(([x,z,r],i)=>pon(D.solos[i],x,z,r));
  at(-.78,.45,{ry:mix(P-.55,.35,sm(.40,.54,k)),s:.98,aL:.2+.5*a,aR:.2+.5*a});luz(-.3,2.4,4.8,3.4);cam.fov=mix(52,41,e);cam.position.copy(lk([1.5,7.4,14.2],[-.2,2.3,8.6],e));cam.lookAt(...lk([.1,1.2,-7],[.12,2.2,-3],e));solEn(-.02,.215,1.05);ex=.93;ray=1.0}
 finish(t,{ex,ray});title(t,'SOL, DETENTE','Josué 10:6–14',Math.min(3,C[1]*.6));
}
