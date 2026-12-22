// LOS PLANOS: Sara, madre a los noventa (Génesis 17:17; 18:12; 21:1–7). Los tiempos cuelgan de las frases (L).
import {T,W,H,V3,cam,cl,sm,mix,U,sea,dove,boltG,setC,cLight,TL,nz,lk,io,light,mood,hemi,key,title,finish,hold} from './kit3d.js';
import * as D from './set.js';
sea.visible=dove.visible=boltG.visible=false;
const L=TL.L,E=i=>L[i].at+L[i].dur,F=(i,f)=>L[i].at+L[i].dur*f,P=Math.PI,Y=D.th;export const DUR=TL.DUR;
const C=[0,E('l1')+.2,E('l2')+.25,E('l3')+.25,E('l4')+.5,E('l5')+.3,E('l6')+.25,E('l7')+.25,E('l8')+.4,DUR];
export const OY=[200,170,200,190,150,200,200,195,200];
const tarde=()=>{mood('atardecer',{sun:[-.34,.10,-.93]});light('#a9b2dc','#80604c',1.3,'#ffbd80',4.0,new V3(-15,12,-22),'#ffdcb8',1.35,new V3(9,8,16))};
const c0=[1.6,1.9,9.9],l0=[.12,1.35,0];
export function shots(t){let n=0;while(n<8&&t>=C[n+1])n++;const s=t-C[n],k=cl(s/(C[n+1]-C[n])),e=io(k),bk=((t+1.5)%2.9)<.12?.12:1;
 cLight.intensity=0;U.t.value=t+4;U.ct.value=t*1.4+11;U.ship.value=0;cam.up.set(0,1,0);cam.setViewOffset(W,H,0,OY[n],W,H);for(const o of[D.haz,D.hazN])o.scale.set(1,1,1);let ex=1,ray=0;
 for(const g of[D.nene,D.sara,D.abr,D.saraK,D.abrK,D.haz,D.hazN,D.halo,D.polvo,D.chispas,D.fuego,...D.gente])g.visible=false;hold(D.sara,0);for(const g of[D.saraK,D.abrK])g.userData.up.position.y=.40;D.cuna.visible=true;D.lampara.intensity=0;D.luzT.material.uniforms.k.value=0;D.luzF.intensity=0;
 const at=(x,z,o)=>setC({p:new V3(x,Y(x,z)+(o.dy||0),z),blink:bk,...o}),luz=(x,y,z,i)=>{cLight.position.set(x,y,z);cLight.intensity=i},pon=(g,x,z,r=0,dy=0)=>{g.visible=true;g.rotation.set(0,0,0);D.put(g,x,z,r,dy);return g};
 const cuna=(x,z,r,a)=>{pon(D.cuna,x,z,r);D.cuna.rotation.set(a,r,0,'YXZ');D.cuna.position.y+=.012+.05*Math.abs(a)};
 const rie=(g,a)=>{g.position.y+=.025*a*Math.abs(Math.sin(t*15));g.rotation.x=(g.rotation.x||0)-.05*a+.03*a*Math.sin(t*15)};
 const lamp=k=>{D.lampara.intensity=7*k*(1+.07*nz(t*3,1));D.luzT.material.uniforms.k.value=.55*k};const fuego=(x,z,k)=>{pon(D.fuego,x,z);D.luzF.intensity=7*k*(1+.14*nz(t*4,2));D.llamas.forEach((f,i)=>{f.scale.set(1,1+.22*nz(t*5,i*2),1);f.rotation.z=.12*nz(t*3,i)})};
 if(n==0||n==8){tarde();lamp(.9);const fin=n==8,w=2*P/2.4,tt=fin?t-DUR:t,mv=1;cuna(.92,1.05,-.18,.13*Math.sin(tt*w));
  pon(D.sara,1.22,-1.5,-.5);D.sara.rotation.z=.012*Math.sin(tt*1.5);
  at(-.62,1.45,{ry:.42+.05*Math.sin(tt*w),s:1.08,aL:.2,aR:.55+.30*Math.sin(tt*w),rz:.02*Math.sin(tt*w),blink:bk});luz(.9,2.3,4.8,5.2);
  if(!fin){const q=io(cl((s-.25)/(C[1]-.25)));cam.fov=mix(42,49,q);cam.position.copy(lk(c0,[-3.4,3.6,16.5],q));cam.lookAt(...lk(l0,[.35,2.3,-3],q))}
  else{const q=io(cl(s/(DUR-C[8]-.1)));D.brazos(D.sara,D.nene);pon(D.abr,2.65,-2.0,-.7);cam.fov=mix(46,42,q);cam.position.copy(lk([-2.2,2.0,12.4],c0,q));cam.lookAt(...lk([.5,1.7,-1],l0,q))}
  ex=.88;ray=.8}
 else if(n==1){mood('noche',{sun:[.45,.60,-.7]});light('#6076b4','#2c2430',.80,'#b4c4f4',1.5,new V3(9,16,-10),'#8fa2d4',.5,new V3(-8,6,14));D.cuna.visible=false;const a=sm(0,.30,k);
  D.haz.visible=D.hazN.visible=D.halo.visible=true;for(const o of[D.haz,D.hazN]){o.position.set(-.55,Y(-.55,.1)-.2,.05);o.scale.set(.5,1,.5)};D.halo.position.set(-.55,3.0,-.2);D.haz.material.uniforms.k.value=.085*a;D.hazN.material.uniforms.k.value=.16*a;D.halo.material.uniforms.k.value=.22*a;
  pon(D.abrK,-.55,.1,P-.35+.9);const pos=io(cl((t-F('l2',.52))/(L.l2.dur*.22))),r=sm(F('l2',.78),F('l2',.84),t);D.abrK.userData.up.rotation.x=mix(-.12,1.32,pos)+.05*r*Math.sin(t*16);D.abrK.userData.up.position.y=.40-.10*pos;
  at(1.2,1.2,{ry:mix(-.75,-.2,sm(.6,.75,k)),s:1.02,aL:.2+.8*sm(.80,.87,k),aR:.2+.4*sm(.80,.87,k),rx:-.05*a,blink:bk});luz(2.0,2.2,4.4,4);luz(1.6,2.4,4.4,5);lamp(.35);
  cam.fov=48;cam.position.copy(lk([-1.3,1.6,10.4],[1.2,2.0,11.6],e));cam.lookAt(mix(.1,.15,e),mix(2.0,2.5,e),-1.5);ex=1.35}
 else if(n==2){mood('dia',{sun:[.62,.45,.64]});light('#a9bce0','#8a6648',.95,'#ffe0b0',3.4,new V3(16,20,12),'#ffd9b0',.35,new V3(-9,7,12));lamp(1.5);D.cuna.visible=false;const r=sm(F('l3',.55),F('l3',.62),t)*(1-sm(.93,1,k)*.5);
  pon(D.saraK,1.15,-2.3,.4,.05);D.saraK.rotation.set(0,mix(-1.25,-.45,sm(.40,.55,k)),0);D.saraK.userData.up.rotation.x=.12-.10*r+.04*r*Math.sin(t*15);D.saraK.userData.up.position.y=.40+.02*r*Math.abs(Math.sin(t*15));at(-.62,-.35,{ry:mix(P-.9,.25,sm(.55,.72,k)),s:.95,aL:.25+.6*r,aR:.25+.6*r,dy:.05*r*Math.abs(Math.sin(t*12)),blink:bk});luz(.2,2.0,3.2,4.5);
  cam.fov=42;cam.position.copy(lk([-1.5,1.75,8.2],[.6,1.7,7.0],e));cam.lookAt(mix(.1,.25,e),mix(1.35,1.2,e),-1.2);ex=1.0}
 else if(n==3){mood('nublado',{sun:[-.42,.16,-.88]});U.gray.value=.55;U.ct.value=t*7;const g=mix(1,.62,k);U.day.value=g;light('#b7bccb','#6c5a4c',1.05*g,'#ffd3a4',2.0*g,new V3(-14,9,-18),'#cbb8a8',.7*g,new V3(9,7,14));D.polvo.visible=true;D.polvo.userData.tick(t,.45,.3);D.polvo.position.x=-5+((t*2.0)%8);
  cuna(-1.15,1.7,.5,.05*Math.sin(t*1.8)*(1-k));pon(D.abr,2.1,-1.0,P+.25);pon(D.sara,1.35,-1.15,P-.2);D.sara.rotation.x=.05;at(.42,1.95,{ry:-.85+.35*sm(.4,.6,k),s:.98,aL:.15,aR:.1,rx:.10*sm(.45,.7,k),blink:k>.6?.5:bk});luz(1.2,2.0,4.8,3.2);
  cam.fov=46;cam.position.copy(lk([-.6,1.6,9.4],[.6,2.7,13.2],e));cam.lookAt(mix(.1,.35,e),mix(1.35,2.1,e),-1.5);ex=1.0}
 else if(n==4){const a=sm(F('l5',.0)-.15,F('l5',.62),t);mood('amanecer',{sun:[-.16,mix(.02,.16,a),-.97]});U.day.value=mix(.34,1.05,a);light('#a9b4dc','#7c5a46',mix(.55,1.35,a),'#ffbf82',mix(.6,4.2,a),new V3(-7,mix(7,14,a),-26),'#ffd9b0',mix(.4,1.35,a),new V3(8,8,16));
  D.haz.visible=D.hazN.visible=D.halo.visible=true;for(const o of[D.haz,D.hazN])o.position.set(1.2,Y(1.2,-9)-.3,-9);D.halo.position.set(1.2,4.2,-9);const b=a*(1+.05*nz(t,3));D.haz.material.uniforms.k.value=.20*b;D.hazN.material.uniforms.k.value=.24*b;D.halo.material.uniforms.k.value=.45*b;D.chispas.visible=true;D.chispas.position.set(1.0,.2,-2.6);D.chispas.scale.setScalar(1.35);D.chispas.userData.tick(t,1.2*sm(.35,.8,k),.9);lamp(.8);
  cuna(-1.5,1.2,.4,0);at(.75,2.0,{ry:P+.05*Math.sin(t),s:1.08,aL:.25+1.0*sm(.35,.6,k),aR:.25+1.0*sm(.35,.6,k),rx:-.06*a,blink:bk});luz(1.6,2.2,5.4,3.2);
  cam.fov=50;cam.position.copy(lk([-.7,1.5,9.6],[.3,2.6,14.2],e));cam.lookAt(mix(.3,.45,e),mix(2.4,3.6,e),-4);ex=mix(1.1,.84,a);ray=a}
 else if(n==5){mood('amanecer',{sun:[.30,.13,-.94]});light('#b4c0e4','#84644e',1.3,'#ffc890',4.2,new V3(13,12,-22),'#ffe2c4',1.3,new V3(-8,8,16));lamp(.7);D.cuna.visible=false;pon(D.sara,.35,-.35,mix(-1.0,-.75,e));D.brazos(D.sara,D.nene);D.nene.position.y+=.02*Math.sin(t*2.4);D.nene.rotation.z=.16+.05*Math.sin(t*2.4);D.sara.rotation.z=.02*Math.sin(t*2.4);pon(D.abr,1.45,-.95,-.75);
  D.halo.visible=true;D.halo.position.set(.35,1.9,-1.2);D.halo.scale.setScalar(.62);D.halo.material.uniforms.k.value=.30;at(-1.12,1.0,{ry:.75-.25*sm(.5,.8,k),s:.98,aL:.3+.5*sm(.3,.5,k),aR:.3+.6*sm(.3,.5,k)*(1+.15*Math.sin(t*8)),dy:.07*Math.abs(Math.sin(t*7))*sm(.3,.4,k)*(1-sm(.7,.8,k)),blink:bk});luz(-.4,2.2,4.4,4.6);
  cam.fov=43;cam.position.copy(lk([-2.8,1.95,9.8],[1.0,1.9,9.4],e));cam.lookAt(mix(-.15,-.1,e),mix(1.45,1.45,e),-.3);ex=.90;ray=.8}
 else if(n==6){mood('dia',{sun:[-.55,.42,.66]});light('#b4cbe8','#a07c58',1.15,'#ffe6c0',3.8,new V3(-14,18,14),'#ffe0bc',.45,new V3(12,8,6));const a=.17*Math.sin(t*2.6);cuna(.55,.55,-.22,a);D.nene.visible=true;const q=sm(F('l7',.62),F('l7',.72),t);D.nene.position.set(.55,Y(.55,.55)+.66+.02*q*Math.abs(Math.sin(t*13)),.55);D.nene.rotation.set(a,-.22,.03*q*Math.sin(t*13),'YXZ');
  pon(D.saraK,1.75,-.35,-1.05);D.saraK.userData.up.rotation.x=.30+.03*Math.sin(t*1.8);pon(D.abr,.15,-1.5,.9);at(-.98,1.1,{ry:.62-.3*q,s:1.0,aL:.2+.5*q,aR:.6+.3*Math.sin(t*2.6),rx:.06*(1-q),dy:.06*q*Math.abs(Math.sin(t*9)),blink:bk});luz(-.2,2.2,4.6,2.5);D.chispas.visible=true;D.chispas.position.set(.55,.2,.2);D.chispas.scale.setScalar(.8);D.chispas.userData.tick(t,.9*q,.8);
  cam.fov=42;cam.position.copy(lk([1.8,3.1,10.0],[-.4,2.6,9.2],e));cam.lookAt(mix(.05,.12,e),mix(1.0,1.05,e),0);ex=.78}
 else{mood('dia',{sun:[.50,.46,.66]});light('#b4cbe8','#a07c58',1.15,'#ffe2b4',4.0,new V3(15,19,14),'#ffe0bc',.45,new V3(-12,8,6));D.cuna.visible=false;const a=sm(F('l8',.40),F('l8',.62),t),r=sm(F('l8',.60),F('l8',.70),t);
  pon(D.sara,.1,-.75,-.75);rie(D.sara,r*.7);D.brazos(D.sara,D.nene);D.nene.position.y+=.95*a;D.nene.position.z+=.05*a;D.nene.rotation.z=.16*(1-a)+.08*Math.sin(t*5)*a;pon(D.abr,1.25,-1.35,-.35);
  [[-2.5,.2,1.2],[2.7,.1,-1.2],[-1.55,-2.2,.45],[-2.05,1.25,1.7],[2.5,-2.4,-.7],[-3.3,-1.8,.95],[3.7,-1.3,-1.1]].forEach(([x,z,ry],i)=>{const g=pon(D.gente[i],x,z,ry);g.rotation.x=0;rie(g,r*(.6+.4*((i*3)%5)/4));g.rotation.z=.03*r*Math.sin(t*7+i*2)});
  at(1.05,1.75,{ry:-.12+.12*Math.sin(t*3),s:1.0,aL:.3+1.0*r*(1+.15*Math.sin(t*11)),aR:.3+1.0*r*(1+.15*Math.sin(t*11+1)),dy:.22*r*Math.abs(Math.sin(t*8)),blink:bk});luz(1.6,2.4,5,2.5);D.halo.visible=true;D.halo.scale.setScalar(.5);D.halo.position.set(.1,2.9,-.9);D.halo.material.uniforms.k.value=.35*a;D.chispas.visible=true;D.chispas.position.set(0,.3,-.4);D.chispas.scale.setScalar(1.2);D.chispas.userData.tick(t,1.2*r,.9);
  cam.fov=47;cam.position.copy(lk([-1.7,1.8,10.4],[.9,2.7,12.6],e));cam.lookAt(mix(.1,.15,e),mix(1.6,2.0,e),-1);ex=.78}
 if(n!=5&&n!=7&&!(n==4||n==1))D.halo.scale.setScalar(1);if(n==1||n==4)D.halo.scale.setScalar(1);
 finish(t,{ex,ray});title(t,'SARA','Génesis 17 y 21',Math.min(3,C[1]*.6));
}
