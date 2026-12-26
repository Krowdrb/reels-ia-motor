// LOS PLANOS: el Bautismo de Jesús (Mateo 3:13–17). Los tiempos cuelgan de las frases (L).
import {T,W,H,V3,cam,cl,sm,mix,U,sea,dove,wing,boltG,setC,cLight,TL,nz,lk,io,light,mood,key,title,finish,hold,alza,walk} from './kit3d.js';
import * as D from './set.js';
boltG.visible=false;
const L=TL.L,E=i=>L[i].at+L[i].dur,F=(i,f)=>L[i].at+L[i].dur*f,P=Math.PI,th=D.th;export const DUR=TL.DUR;
const C=[0,E('l1')+.2,E('l2')+.2,E('l3')+.25,E('l4')+.25,E('l5')+.25,E('l6')+.25,E('l7')+.62,E('l8')+.3,E('l9')+.3,E('l10')+.4,DUR],N=C.length-1;
export const OY=[185,190,200,200,190,190,185,120,150,215,185];
const c0=[.18,2.05,8.5],l0=[-.10,1.15,-3];
const brazo=(g,q,k,alto=1.30,ab=1.2)=>{const[b,s]=g.userData.br[q];b.position.set(s*mix(.27,.30,k),mix(.98,alto,k),mix(.06,.20,k));b.rotation.set(mix(-.35,-1.15,k),0,mix(s*.22,s*ab*.35,k))};
export function shots(t){let n=0;while(n<N-1&&t>=C[n+1])n++;const s=t-C[n],k=cl(s/(C[n+1]-C[n])),e=io(k),bk=((t+1.4)%2.9)<.12?.12:1;
 sea.visible=true;U.A.value=.028;U.wl.value=0;U.ship.value=U.lampI.value=0;cLight.intensity=0;U.t.value=t+4;U.ct.value=t*1.3+11;cam.up.set(0,1,0);cam.setViewOffset(W,H,0,OY[n],W,H);let ex=1,ray=0;
 for(const g of[D.gente,D.fila,D.oyen,...D.siete,D.juan,D.jesus,D.halo,...D.ondas,D.haz,D.haz2,D.chis,D.polen,D.gotas,D.cielo,dove])g.visible=false;D.roc.visible=n!=2;[0,3].forEach(i=>D.pied[i].visible=n!=2);[1,2,4].forEach(i=>D.pied[i].visible=n!=3);D.mantoJ.visible=n!=4&&n!=5;D.cielo.material.uniforms.t.value=t;
 for(const g of[D.juan,D.jesus,...D.siete]){hold(g,0);g.rotation.set(0,0,0)}D.halo.scale.setScalar(1);D.mantoJ.rotation.x=0;
 {const a=n==9?20:14,c=key.shadow.camera;if(c.right!=a||c.top!=a){Object.assign(c,{left:-a,right:a,top:a,bottom:-a});c.updateProjectionMatrix()}}
 const luz=(x,y,z,i)=>{cLight.position.set(x,y,z);cLight.intensity=i},at=(x,z,o)=>setC({p:new V3(x,(o.y??th(x,z))+(o.dy||0),z),blink:bk,...o}),pon=(g,x,z,r=0,dy=0)=>{g.visible=true;return D.put(g,x,z,r,dy)};
 const enRoca=o=>at(-.98,.80,{y:D.RY,s:.86,...o});
 /* de pie en el agua hasta la cintura; q = cuánto baja */
 const ag=(g,x,z,r,q=0,f=0)=>{g.visible=true;g.position.set(x,-.74-q+.015*Math.sin(t*2.1+f),z);g.rotation.set(0,r,.010*Math.sin(t*1.7+f))},onda=(i,x,z,q,a=1)=>{const o=D.ondas[i];o.visible=q>0&&q<1;o.position.set(x,.07,z);o.userData.tick(cl(q,.001,.999),a)};
 const cie=(x,y,a)=>{D.cielo.visible=a>.01;D.cielo.position.copy(cam.position).add(new V3(x,y,-1).normalize().multiplyScalar(430));D.cielo.lookAt(cam.position);D.cielo.material.uniforms.a.value=a;U.sun.value.set(x,y,-1).normalize()};
 const manana=()=>{mood('amanecer',{sun:[.10,.15,-.98]});light('#b6c2e4','#74684c',1.25,'#ffca94',3.7,new V3(5,13,-17),'#ffe2c4',1.45,new V3(-8,8,16))};
 const nube=(q=1)=>{mood('nublado',{sun:[.05,.45,-.9]});U.gray.value=.85;U.day.value=.92*q;light('#a9b8d0','#5c5a48',1.25*q,'#ffe6c4',2.0*q,new V3(7,16,-10),'#d6def0',1.0*q,new V3(-8,9,14))};
 if(n==0||n==10){const fin=n==10,tt=fin?t-DUR:t;manana();D.gente.visible=true;D.polen.visible=true;D.polen.position.set(0,.2,-3);D.polen.userData.tick(tt+40,.6,.2);                          // Jesús entra en el río
  const z=fin?-1.15:mix(-.55,-1.15,sm(.2,1.7,s));ag(D.jesus,.92,z,P-.12);D.halo.visible=true;D.halo.position.set(.92,.95,z-.9);D.halo.material.uniforms.k.value=.24;ag(D.juan,.10,-4.6,.15,0,1);onda(0,.92,z,fin?((t*.35)%1)*.96+.02:cl((s+.25)/2.4),fin?.5*sm(0,.2,k)*(1-sm(.75,.95,k)):.8);
  enRoca({ry:.42+.06*Math.sin(tt*1.6),aL:.2,aR:.7+.3*Math.sin(tt*2.6),rz:.015*Math.sin(tt*1.8)});luz(.1,2.9,5.2,4.4);
  if(!fin){const g=io(cl((s-.6)/(C[1]-.6)));cam.fov=mix(42,51,g);cam.position.copy(lk(c0,[-.6,4.4,13.0],g));cam.lookAt(...lk(l0,[.2,1.0,-7],g))}else{const g=io(cl(s/(DUR-C[10]-.1)));cam.fov=mix(47,42,g);cam.position.copy(lk([-.5,3.0,11.4],c0,g));cam.lookAt(...lk([.15,1.2,-5],l0,g))}ex=.86;ray=.8}
 else if(n==1){mood('dia',{sun:[-.55,.45,.62]});light('#b4cae8','#8a7a50',1.2,'#ffe4ba',3.9,new V3(-14,18,12),'#ffe0bc',.5,new V3(10,8,8));D.gente.visible=D.fila.visible=true;                      // la gente llega, uno por uno
  const T0=F('l2',.62),q=Math.pow(Math.sin(P*cl((t-T0)/1.1)),.8);ag(D.siete[0],.55,-2.3,-.9,1.7*q,2);onda(0,.55,-2.3,cl((t-T0-.05)/1.7));onda(1,.55,-2.3,cl((t-T0-.62)/1.7));ag(D.juan,-.55,-2.5,1.25,0,1);brazo(D.juan,0,.9);brazo(D.juan,1,.8);
  [1,2].forEach(i=>{const u=cl(k*.55+(i-1)*-.25+.25),x=mix(-4.2,-1.6,u),z=-4.6-i*.5;const g=D.siete[i];g.visible=true;walk(g,t+i,x,z,Math.max(-.72,th(x,z)));g.rotation.y=1.2});
  enRoca({ry:mix(P-.7,.55,sm(.55,.68,k)),aL:.2,aR:.25+.3*sm(.6,.7,k)});luz(-.3,2.8,5.0,2.0);cam.fov=mix(50,43,e);cam.position.copy(lk([1.7,3.4,10.6],[.6,2.2,8.6],e));cam.lookAt(...lk([-.4,1.0,-4],[-.1,.95,-2.5],e));ex=.80}
 else if(n==2){mood('atardecer',{sun:[-.30,.16,-.94]});light('#b4b8d8','#7a6446',1.2,'#ffbf86',3.5,new V3(-9,12,-14),'#ffd8b4',1.3,new V3(8,8,15));D.oyen.visible=true;const a=sm(F('l3',.45),F('l3',.70),t);          // detrás de mí viene uno
  pon(D.juan,-4.9,-8.6,.15,.35);alza(D.juan,0);{const[b,q]=D.juan.userData.br[1];b.position.set(q*mix(.27,.30,a),mix(.98,1.36,a),.10);b.rotation.set(mix(-.35,.2,a),0,mix(q*.22,q*2.3,a))}D.polen.visible=true;D.polen.position.set(-5,1,-4);D.polen.userData.tick(t,.6,.2);
  at(-5.65,-.15,{ry:mix(P-.35,.40,sm(.50,.64,k)),s:.96,aL:.2+.3*a,aR:.2+.3*a});luz(-5.2,3.2,4.0,4.2);cam.fov=mix(49,43,e);cam.position.copy(lk([-3.6,3.9,9.6],[-4.7,3.4,7.9],e));cam.lookAt(...lk([-4.9,2.2,-5],[-4.95,2.1,-5],e));ex=.92;ray=.5}
 else if(n==3){manana();U.sun.value.set(.22,.16,-.96).normalize();D.gente.visible=true;D.gente.position.set(0,0,-2.5);const w=cl(k/.92),x=mix(4.9,2.7,w),z=mix(2.6,-1.9,w);                                       // llega desde Galilea
  D.jesus.visible=true;walk(D.jesus,t*.9,x,z,Math.max(-.74,th(x,z)));D.jesus.rotation.y=P+.46;D.halo.visible=true;D.halo.position.set(x-.4,D.jesus.position.y+1.5,z-.9);D.halo.material.uniforms.k.value=.30;ag(D.juan,.15,-5.4,.55,0,1);D.polen.visible=true;D.polen.position.set(3,.4,-1);D.polen.userData.tick(t,.6,.2);
  const X=mix(3.75,2.5,w),Z=mix(4.1,.9,w);at(X-mix(.50,.75,e),Z,{ry:mix(P+.3,.55,sm(.60,.76,k)),s:.96,walk:t*13,st:.5*(1-sm(.55,.66,k)),y:Math.max(-.20,th(X-.75,Z)),aL:.25,aR:.3+.4*sm(.65,.8,k)});luz(X-.2,2.8,Z+4,4.0);
  cam.fov=mix(47,45,e);cam.position.copy(lk([4.9,2.9,11.2],[2.9,2.5,8.4],e));cam.lookAt(...lk([3.3,1.5,-2],[1.9,1.25,-3],e));ex=.88;ray=.7}
 else if(n==4||n==5){const r5=n==5;nube(.98);D.gente.visible=true;const a=r5?1:sm(F('l5',.24),F('l5',.42),t),b=r5?sm(F('l6',.66),F('l6',.88),t):0;                                                                  // «yo necesito que tú me bautices»
  ag(D.jesus,.98,-1.75,r5?-1.95:-2.05,0,2);ag(D.juan,-.32,-2.35,r5?1.05:1.15,0,1);if(!r5){hold(D.juan,.95*a);D.juan.rotation.x=-.08*a}else{hold(D.juan,.95*(1-b));D.juan.rotation.x=mix(-.08,.26,b);brazo(D.jesus,1,.75*sm(F('l6',.28),F('l6',.45),t)*(1-.6*b),1.12,.4)}
  D.halo.visible=true;D.halo.position.set(1.25,1.0,-3.0);D.halo.material.uniforms.k.value=r5?.30:.20;onda(0,.98,-1.75,((t*.30)%1)*.96+.02,.35);
  enRoca({ry:r5?mix(1.0,.55,sm(.5,.7,k)):mix(P-.8,.65,sm(.45,.60,k)),aL:.15+.2*b,aR:.15+.2*b,dy:.10*Math.sin(P*cl((t-F('l5',.26))/.35))*(r5?0:1)});luz(0,2.9,5.2,4.4);
  cam.fov=r5?mix(43,38,e):mix(45,42,e);cam.position.copy(r5?lk([1.0,1.95,9.4],[.25,1.75,8.9],e):lk([-1.2,2.2,9.6],[.5,1.9,8.8],e));cam.lookAt(...(r5?lk([-.1,1.05,-2],[-.12,1.0,-2],e):lk([-.1,1.15,-2],[-.02,1.05,-2],e)));ex=.98;ray=.2}
 else if(n==6){nube(.90);D.gente.visible=true;const q=sm(F('l7',.45),F('l7',1.15),t);                                                                                                                       // entra en el agua
  ag(D.jesus,.62,-1.70,P-.05,1.62*q,2);D.jesus.rotation.x=0;ag(D.juan,-.50,-2.15,1.35,0,1);D.juan.rotation.x=.20*q;brazo(D.juan,0,.25);brazo(D.juan,1,.95);D.halo.visible=true;D.halo.position.set(.62,.7,-2.7);D.halo.material.uniforms.k.value=.26*(1-.6*q);
  onda(0,.62,-1.70,cl((t-F('l7',.65))/2.2));onda(1,.62,-1.70,cl((t-F('l7',1.0))/2.2));enRoca({ry:.95,aL:.15,aR:.15});luz(0,2.8,5.2,4.0);cam.fov=mix(42,37,e);cam.position.copy(lk([.6,1.75,9.4],[-.02,1.45,9.0],e));cam.lookAt(...lk([-.15,.95,-2],[-.18,.80,-2],e));ex=.95}
 else if(n<=9){const a=n==7?sm(F('l8',.38),F('l8',.95),t):1,r=n==7?io(cl((t-F('l8',.0))/(L.l8.dur*.36))):1;nube(mix(.92,1.05,a));light('#b8c2dc','#766a4a',mix(1.2,1.35,a),'#ffdca6',mix(1.8,4.4,a),new V3(1.5,17,-10),'#ffe8cc',mix(1,1.55,a),new V3(-8,9,15));D.gente.visible=true;
  ag(D.jesus,.62,-1.70,P-.05,1.62*(1-r),2);ag(D.juan,-.95,-2.75,1.05+.6*a,0,1);D.juan.rotation.x=-.16*a;U.day.value=.70;
  D.haz.visible=true;D.haz.position.set(.62,-.05,-2.3);D.haz.material.uniforms.k.value=.09*a;D.halo.visible=true;D.halo.position.set(.62,1.0,-2.8);D.halo.scale.setScalar(1+.35*a);D.halo.material.uniforms.k.value=.28*a;D.chis.visible=true;D.chis.position.set(.62,.05,-2);D.chis.userData.tick(t,1.0*a,n==9?.5:-.35);
  if(n==7){onda(0,.62,-1.70,cl((t-F('l8',.02))/2.4));onda(1,.62,-1.70,cl((t-F('l8',.2))/2.4));D.gotas.visible=r>.05;D.gotas.position.set(.62,mix(0,.35,r),-1.65);D.gotas.userData.tick(t,.9*(1-sm(.35,.6,k)),-1.4);   // el cielo se abre
   enRoca({ry:mix(.95,2.5,sm(.40,.55,k)),aL:.2+1.0*a,aR:.2+1.0*a,rx:-.10*a});luz(0,2.8,5.0,4.0);cam.fov=mix(42,56,e);cam.position.copy(lk([.35,1.5,8.2],[.15,1.7,10.4],e));cam.lookAt(...lk([.0,1.0,-3],[.05,4.1,-7],e));cie(.02,.52,a);ex=.95;ray=.75*a}
  else if(n==8){const q=cl(s/(C[9]-C[8]-.35)),qe=1-Math.pow(1-q,1.6),pp=x=>new V3(.62+1.35*(1-x)*Math.cos(x*5.2+.6),mix(5.2,2.42,x),-1.75-.9*(1-x)*Math.sin(x*5.2)-.25);const p=pp(qe),d=pp(Math.min(1,qe+.02)).sub(pp(Math.max(0,qe-.02)));dove.visible=true;dove.scale.setScalar(1.25);dove.position.copy(p);dove.rotation.set(0,Math.atan2(-d.z,d.x)*(1-sm(.8,1,q))+.5*sm(.8,1,q),0);dove.rotateZ(-.18*(1-q)+.12);wing(t,mix(1,.55,sm(.75,1,q)),2.6);   // como una paloma
   enRoca({ry:mix(2.3,.75,sm(.70,.85,k)),aL:.4,aR:.4,rx:-.10*(1-sm(.7,.85,k))});luz(0,2.8,5.0,4.2);cam.fov=mix(50,41,e);cam.position.copy(lk([-.4,1.5,9.9],[.3,1.9,9.2],e));cam.lookAt(...lk([.15,2.7,-3],[.05,1.45,-2.5],e));cie(.02,.52,1);ex=.95;ray=.6}
  else{const g=sm(F('l10',.36),F('l10',.75),t);dove.visible=true;dove.scale.setScalar(1.25);dove.position.set(.62,2.42+.05*Math.sin(t*2),-2.0);dove.rotation.set(0,.5,.12);wing(t,.55,2.2);D.haz2.visible=true;D.haz2.position.set(.62,-.05,-3.2);D.haz2.material.uniforms.k.value=.04*g;D.haz.material.uniforms.k.value=.09+.04*g;   // una voz del cielo
   enRoca({ry:mix(2.2,.45,sm(.12,.28,k)),aL:.3+.7*g,aR:.3+.7*g,dy:.07*Math.abs(Math.sin(t*6))*g*(1-sm(.85,.95,k))});luz(0,2.9,5.2,4.2);light('#c0c8de','#7e7050',1.4,'#ffdca6',4.4+.9*g,new V3(1.5,17,-10),'#ffe8cc',1.6,new V3(-8,9,15));cam.fov=mix(43,58,e);cam.position.copy(lk([.35,2.2,8.6],[-.1,4.0,13.2],e));cam.lookAt(...lk([.05,1.6,-3],[.1,3.5,-9],e));cie(.02,mix(.50,.40,e),1+.18*g);ex=.95;ray=.9}}
 if(n!=3)D.gente.position.set(0,0,0);
 finish(t,{ex,ray});title(t,'EL BAUTISMO','Mateo 3:13–17',Math.min(3,C[1]*.6));
}
