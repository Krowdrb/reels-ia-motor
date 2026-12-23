// LOS PLANOS: Naamán, siete veces en el Jordán (2 Reyes 5:1–14). Los tiempos cuelgan de las frases (L).
import {T,W,H,V3,cam,cl,sm,mix,U,sea,dove,boltG,setC,cLight,TL,nz,lk,io,light,mood,key,title,finish,hold,alza,walk,ripples as _r} from './kit3d.js';
import * as D from './set.js';
dove.visible=boltG.visible=false;
const L=TL.L,E=i=>L[i].at+L[i].dur,F=(i,f)=>L[i].at+L[i].dur*f,P=Math.PI;export const DUR=TL.DUR;
const C=[0,E('l1')+.2,E('l2')+.25,E('l3')+.25,E('l4')+.25,E('l5')+.3,E('l6')+.25,E('l7')+.40,E('l8')+.45,E('l9')+.35,DUR],N=C.length-1;
export const OY=[195,185,190,185,190,190,185,205,205,195];
const donde=['rio','patio','patio','aldea','aldea','aldea','aldea','rio','rio','rio'];
const c0=[1.5,2.3,10.4],l0=[-.02,1.15,0];
const sumerge=(q)=>1.85*Math.pow(Math.sin(P*cl(q)),.8);  // 0 = de pie con el agua a la cintura
export function shots(t){let n=0;while(n<N-1&&t>=C[n+1])n++;const s=t-C[n],k=cl(s/(C[n+1]-C[n])),e=io(k),bk=((t+1.4)%2.9)<.12?.12:1,sitio=donde[n];
 D.rio.visible=sitio=='rio';D.patio.visible=sitio=='patio';D.aldea.visible=sitio=='aldea';sea.visible=sitio=='rio';U.A.value=.030;U.wl.value=0;U.ship.value=0;U.lampI.value=0;
 cLight.intensity=0;U.t.value=t+4;U.ct.value=t*1.4+15;cam.up.set(0,1,0);cam.setViewOffset(W,H,0,OY[n],W,H);let ex=1,ray=0;
 for(const g of[D.nam,D.nina,D.senora,D.mens,D.carro,...D.cab,D.esc,...D.cofres,...D.siervos,D.polvo,D.hazR,D.haloR,D.brillo,...D.ondas,D.tropa,D.velo,D.llP,...D.tP])g.visible=false;D.luzP.intensity=0;D.luzC.intensity=0;hold(D.nam,0);D.nam.rotation.set(0,0,0);D.haloR.scale.setScalar(1);
 {const a=15,c=key.shadow.camera;if(c.right!=a){Object.assign(c,{left:-a,right:a,top:a,bottom:-a});c.updateProjectionMatrix()}}
 const luz=(x,y,z,i)=>{cLight.position.set(x,y,z);cLight.intensity=i},f=sitio=='rio'?D.tr:sitio=='aldea'?D.te:()=>0,at=(x,z,o)=>setC({p:new V3(x,f(x,z)+(o.dy||0),z),blink:bk,...o}),pon=(g,x,z,r=0,dy=0)=>{g.visible=true;D.put(f,g,x,z,r,dy);return g};
 const agua=(x,z,r,q,b=0)=>{D.naR.visible=true;D.naR.position.set(x,-.72-sumerge(q)+.015*Math.sin(t*2.1)+b,z);D.naR.rotation.set(0,r,.012*Math.sin(t*1.7))},onda=(i,x,z,q,a=1)=>{const o=D.ondas[i];o.visible=q>0&&q<1;o.position.set(x,.075,z);o.userData.tick(q,a)};
 const capa=v=>{D.capa.rotation.x=.10+v*(.35+.10*Math.sin(t*9))};capa(0);
 const roca=1.15+.0;const enRoca=o=>setC({p:new V3(-1.08,D.roc.position.y+1.47+(o.dy||0),.78),blink:bk,...o});
 if(n==0||n==9){const fin=n==9,tt=fin?t-DUR:t;mood('amanecer',{sun:[-.40,.14,-.90]});light('#b6c2e4','#74684c',1.25,'#ffca94',3.8,new V3(-14,13,-15),'#ffe2c4',1.35,new V3(9,8,16));D.siervosR.visible=true;
  const T0=.55,q=fin?0:cl((s-T0)/1.05);agua(.95,-1.25,-.55+P*.0,q);if(!fin){alza(D.naR,0);onda(0,.95,-1.25,cl((s-T0-.05)/1.8));onda(1,.95,-1.25,cl((s-T0-.72)/1.9))}else{alza(D.naR,0);onda(0,.95,-1.25,((t*.35)%1)*.98+.01,.5*sm(0,.2,k)*(1-sm(.75,.95,k)))}hold(D.naR,.25);
  enRoca({ry:.42+.06*Math.sin(tt*1.6),s:.98,aL:.2,aR:.7+.3*Math.sin(tt*2.6),rz:.015*Math.sin(tt*1.8)});luz(.2,3.0,4.9,4.6);D.brillo.visible=true;D.brillo.position.set(.6,.05,-2);D.brillo.userData.tick(tt+40,.55,.2);
  if(!fin){const g=io(cl((s-.9)/(C[1]-.9)));cam.fov=mix(42,50,g);cam.position.copy(lk(c0,[-2.4,4.6,16.4],g));cam.lookAt(...lk(l0,[.3,1.9,-6],g))}else{const g=io(cl(s/(DUR-C[9]-.1)));cam.fov=mix(47,42,g);cam.position.copy(lk([-1.6,3.0,13.0],c0,g));cam.lookAt(...lk([.3,1.5,-2.5],l0,g))}ex=.86;ray=.7}
 else if(n==1){const a=sm(F('l2',.60),F('l2',.80),t);mood('atardecer',{sun:[.10,.11,-.98]});U.day.value=mix(1,.55,a);light('#b2b0cc','#7a5444',mix(1.25,.75,a),'#ffb878',mix(3.8,1.4,a),new V3(4,12,-16),'#ffd0a0',mix(1.3,.5,a),new V3(-7,8,16));D.tropa.visible=true;D.velo.visible=true;D.velo.userData.tick(t,.6*(1-a),.15);
  const w=sm(0,.60,k)*.0+cl(k/.62),z=mix(2.0,-.6,io(w)*.5+w*.5);pon(D.nam,.15,z,P);if(w<1)walk(D.nam,t*1.1,.15,z,0);D.nam.rotation.y=P;capa(.5*(1-w));D.nam.rotation.x=-.0-.10*a*-1*-1;hold(D.nam,.8*a);
  at(-1.12,z+1.25,{ry:mix(P-.35,.35,sm(.62,.74,k)),s:.98,walk:t*13,st:.5*(1-sm(.52,.62,k)),aL:.3,aR:.3+.3*sm(.7,.8,k),blink:a>.8?.6:bk});luz(-.6,2.4,z+5,mix(3.4,4.4,a));
  cam.fov=mix(50,42,e);cam.position.copy(lk([1.6,2.5,12.6],[-.5,2.2,9.4],e));cam.lookAt(mix(.05,-.2,e),mix(2.5,1.5,e),-2);ex=mix(.90,1.05,a);ray=.7*(1-a)}
 else if(n==2){mood('noche',{sun:[.12,.42,-.90]});light('#6076b0','#3a2a26',.75,'#aebff0',1.35,new V3(5,13,-14),'#8fa2d4',.4,new V3(-8,6,14));D.tP.forEach(g=>{g.visible=true;g.userData.tick(t)});D.velo.visible=true;D.velo.userData.tick(t,.4,.1);
  const a=sm(F('l3',.42),F('l3',.60),t);pon(D.nina,.10,-.55,mix(.95,.2,a*.0));alza(D.nina,.0);{const[b,q]=D.nina.userData.br[1];b.position.set(q*mix(.27,.34,a),mix(.98,1.18,a),mix(.06,.12,a));b.rotation.set(mix(-.35,-.2,a),0,mix(q*.22,q*1.45,a))}
  pon(D.senora,1.38,-.70,-1.15);hold(D.senora,.6);D.senora.rotation.z=.012*Math.sin(t*1.5);pon(D.nam,.62,-3.3,mix(P-.2,-.2,sm(F('l3',.55),F('l3',.80),t)));
  at(-1.0,.85,{ry:.72-.25*sm(.7,.8,k),s:.98,aL:.2+.4*a,aR:.2+.3*a});luz(-.2,2.3,4.6,5.2);D.luzP.position.set(.6,2.6,1.4);D.luzP.intensity=4.5*(1+.07*nz(t*3,1));
  cam.fov=44;cam.position.copy(lk([1.4,1.9,10.2],[-.9,1.9,9.0],e));cam.lookAt(mix(.15,.1,e),mix(1.6,1.45,e),-1);ex=1.4}
 else if(n==3){mood('dia',{sun:[-.55,.42,.62]});light('#b4c8e8','#96764e',1.15,'#ffe2b8',3.8,new V3(-15,18,13),'#ffe0bc',.45,new V3(11,8,8));const z=mix(-7.5,.4,k),v=t*7,x=.95,r=.12;
  pon(D.carro,x,z,r);D.carro.userData.roll(-z*2.0);D.carro.position.y+=.02*Math.sin(t*17);D.cab.forEach((h,i)=>{const q=i?.5:-.5,d=2.7;const X=x+Math.sin(r)*d+Math.cos(r)*q,Z=z+Math.cos(r)*d-Math.sin(r)*q;pon(h,X,Z,r);h.position.y+=.04*Math.abs(Math.sin(v+i));h.userData.go(v+i*1.1,1)});
  D.nam.visible=true;D.nam.position.set(x-.02,D.carro.position.y+.62,z-.08);D.nam.rotation.set(0,r,.015*Math.sin(t*9));hold(D.nam,1);capa(1);
  D.esc.visible=true;D.esc.position.set(x,D.te(x,z),z);D.esc.rotation.y=r;D.esc.position.y+=.03*Math.abs(Math.sin(t*7));D.cofres.forEach((g,i)=>{const X=-1.75+i*.1,Z=z-1.2-i*1.35;pon(D.siervos[i],X,Z,r);walk(D.siervos[i],t+i*.4,X,Z,D.te(X,Z));D.siervos[i].rotation.y=r;hold(D.siervos[i],1);g.visible=true;g.position.set(X+.05,D.siervos[i].position.y+.93*1.4,Z+.52);g.rotation.set(0,r,0)});
  D.polvo.visible=true;D.polvo.position.set(x,0,z-2.5);D.polvo.userData.tick(t,.38,.9);const cz=mix(1.0,4.2,k);at(-1.35,cz,{ry:mix(.2,.75,sm(.6,.8,k)),s:.95,walk:t*14,st:.55,aL:.4+.2*Math.sin(t*9),aR:.4+.2*Math.sin(t*9+1),dy:.05*Math.abs(Math.sin(t*9))});luz(-.4,2.5,cz+4,2.4);
  cam.fov=48;cam.position.copy(lk([-1.6,2.0,11.2],[1.3,2.9,15.4],e));cam.lookAt(mix(.35,.1,e),mix(1.7,1.6,e),mix(-3,0,e));ex=.80}
 else if(n==4||n==5){const at5=n==5,a=at5?1:sm(F('l5',.30),F('l5',.48),t);mood('atardecer',{sun:[.62,.13,-.78]});light('#aab0d0','#7a5a46',1.2,'#ffbc80',3.5,new V3(13,11,-10),'#ffd8b0',1.35,new V3(-8,8,16));D.luzC.intensity=6*(1+.05*nz(t*3,2));
  if(!at5){const w=sm(.30,.46,k);pon(D.mens,mix(-1.75,-.40,w),mix(-3.2,-1.2,w),mix(.4,.95,w));if(w>0&&w<1)D.mens.position.y+=.04*Math.abs(Math.sin(t*8));D.mens.visible=w>.02;const p=sm(F('l5',.55),F('l5',.68),t);{hold(D.mens,0);const[b,q]=D.mens.userData.br[0];b.position.set(q*mix(.27,.34,p),mix(.98,1.18,p),mix(.06,.12,p));b.rotation.set(mix(-.35,-.2,p),0,mix(q*.22,q*1.45,p))}
   pon(D.nam,1.20,-.75,-1.05-.35*(1-a));hold(D.nam,.3);capa(.15);D.cab.forEach((h,i)=>{pon(h,3.7+i*.9,-4.0-i*.5,-2.2);h.userData.go(0,0)});at(-1.12,1.05,{ry:mix(P-.75,.75,sm(.34,.46,k)),s:.98,aL:.2,aR:.25+.4*p});luz(-.3,2.3,4.8,3.4);
   cam.fov=mix(50,43,e);cam.position.copy(lk([1.5,2.5,12.6],[-.4,2.0,9.6],e));cam.lookAt(mix(-.35,.12,e),mix(1.9,1.5,e),-1.8);ex=.90;ray=.4}
  else{const w=cl((t-F('l6',.05))/(L.l6.dur*.80)),g=sm(F('l6',.45),F('l6',.62),t);U.ct.value=t*5;pon(D.mens,-1.35,-1.9,.9);hold(D.mens,.2);const x=mix(1.05,1.0,w),z=mix(-1.6,1.1,w);pon(D.nam,x,z,mix(-.8,.35,sm(0,.18,w)));if(w<1){walk(D.nam,t*1.5,x,z,D.te(x,z));D.nam.rotation.y=mix(-.8,.30,sm(0,.18,w))}capa(1.0*(1-g*.5));alza(D.nam,.85*g*(1-sm(.82,.95,k)));
   D.polvo.visible=true;D.polvo.position.set(0,0,-1);D.polvo.userData.tick(t,.40,.6);at(-1.0,1.6,{ry:mix(.95,.55,w),s:.98,aL:.15,aR:.15,rx:-.05*g,dy:.10*Math.sin(P*cl((t-F('l6',.44))/.35)),blink:g>.1&&g<.6?1.15:bk});luz(-.2,2.3,5.2,3.2);
   cam.fov=43;cam.position.copy(lk([-1.3,1.9,9.8],[.5,1.8,11.4],e)).add(new V3(.03*nz(t*3,1),.03*nz(t*3,5),0));cam.lookAt(mix(.05,.10,e),mix(1.4,1.5,e),-.8);ex=.92;ray=.4}}
 else if(n==6){mood('atardecer',{sun:[-.30,.055,-.95]});U.day.value=.78;light('#9aa2cc','#6a4a42',1.05,'#ffac70',2.7,new V3(-12,9,-15),'#e8bcae',1.05,new V3(8,8,15));D.luzC.intensity=4;const a=sm(F('l7',.45),F('l7',.75),t);
  pon(D.nam,.35,-.75,P-.35-1.9*sm(.60,.82,k));D.nam.rotation.x=0;hold(D.nam,.8-.6*a);capa(.08);[[1.55,-.15,-1.75],[-.95,-1.55,.95],[1.35,-1.95,-.55]].forEach(([x,z,r],i)=>{const g=pon(D.siervos[i],x,z,r);hold(g,i==0?mix(.2,1,a):.5);g.rotation.z=.012*Math.sin(t*1.6+i*2)});
  pon(D.carro,3.2,-4.6,-2.1);D.carro.userData.roll(0);D.cab.forEach((h,i)=>{pon(h,-3.6-i*1.1,-5.0-i*.4,.9);h.userData.go(0,0)});at(-1.10,1.15,{ry:.70-.2*a,s:.98,aL:.2+.2*a,aR:.2+.3*a});luz(-.2,2.3,4.9,4.4);
  cam.fov=44;cam.position.copy(lk([1.5,2.1,10.6],[-.5,1.8,8.8],e));cam.lookAt(mix(.15,.18,e),mix(1.55,1.4,e),-1);ex=1.05;ray=.3}
 else if(n==7){const T1=F('l8',.36),T2=C[8]-.06,dt=(T2-T1)/7,u=(t-T1)/dt,i=Math.min(6,Math.floor(Math.max(0,u))),q=u<0?0:u-i,d7=cl(u/7);mood('amanecer',{sun:[mix(-.62,-.10,d7),mix(.05,.14,d7),-.93]});U.day.value=mix(.72,1,d7);light('#b0bce0','#6c6048',mix(1.0,1.3,d7),'#ffc48c',mix(2.6,3.9,d7),new V3(mix(-15,-6,d7),mix(8,14,d7),-16),'#ffdcbc',mix(1.0,1.4,d7),new V3(9,8,16));D.siervosR.visible=true;
  const w=sm(C[7],T1-.05,t);agua(mix(-.05,.45,w),mix(-.2,-1.35,w),P-.25,0,mix(.55,0,w));if(u>=0){agua(.45,-1.35,P-.25,cl(q*1.08));onda(i%2,.45,-1.35,cl(q*.62+.02));if(i>0)onda((i+1)%2,.45,-1.35,cl(.62+q*.4))}hold(D.naR,.3);
  enRoca({ry:mix(1.05,.55,w)+.0,s:.98,aL:.2+(u>=0?.9*Math.pow(Math.sin(P*cl(q)),2):0),aR:.2+(u>=0?.9*Math.pow(Math.sin(P*cl(q)),2):0),dy:u>=0?.10*Math.pow(Math.sin(P*cl(q)),2):0});luz(.0,3.0,4.6,4.4);
  cam.fov=mix(47,41,e);cam.position.copy(lk([1.9,2.6,11.4],[-.2,2.5,9.8],e));cam.lookAt(mix(-.1,-.15,e),mix(1.1,1.0,e),-1.2);ex=.92;ray=.5}
 else{const a=sm(F('l9',.0),F('l9',.45),t),r=io(cl((t-F('l9',.02))/(L.l9.dur*.42)));mood('amanecer',{sun:[-.03,.13,-.99]});light('#bcc6e6','#7a6c4e',1.35,'#ffcf98',4.3,new V3(-3,13,-18),'#ffe6ca',1.5,new V3(8,8,16));D.siervosR.visible=true;agua(.35,-1.5,P,0,mix(-1.7,.16,r));alza(D.naR,sm(.35,.75,k));onda(0,.35,-1.5,cl(k*1.1+.02));onda(1,.35,-1.5,cl((k-.3)*1.3));
  D.hazR.visible=true;D.hazR.position.set(.35,-.05,-1.7);D.hazR.material.uniforms.k.value=.15*a;D.haloR.visible=true;D.haloR.position.set(.35,1.5,-2.6);D.haloR.scale.setScalar(1+.3*a);D.haloR.material.uniforms.k.value=.42*a;D.brillo.visible=true;D.brillo.position.set(.35,.05,-1.6);D.brillo.userData.tick(t,1.3*a,.8);
  enRoca({ry:mix(1.2,.45,sm(.5,.62,k)),s:.98,aL:.3+.9*a,aR:.3+.9*a,rx:-.04*a,dy:.14*Math.abs(Math.sin(t*7))*sm(.45,.55,k)*(1-sm(.8,.9,k))});luz(.0,3.0,4.8,4.0);
  cam.fov=mix(41,50,e);cam.position.copy(lk([-.5,1.9,9.4],[.8,3.4,14.0],e));cam.lookAt(mix(-.15,.05,e),mix(1.2,2.3,e),-1.8);ex=.84;ray=1}
 finish(t,{ex,ray});title(t,'NAAMÁN','2 Reyes 5:1–14',Math.min(3,C[1]*.6));
}
