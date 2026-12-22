// LOS PLANOS: el nacimiento de Jesús (Lucas 2:1–20). Los tiempos cuelgan de las frases (L); nunca de segundos fijos.
import {T,W,H,V3,cam,cl,sm,mix,hgt,U,sea,dove,boltG,setC,cLight,walk,TL,nz,lk,io,light,mood,hemi,key,fill,title,finish,clawd} from './kit3d.js';
import * as D from './set.js';
sea.visible=dove.visible=boltG.visible=false;
const L=TL.L,E=i=>L[i].at+L[i].dur,F=(i,f)=>L[i].at+L[i].dur*f;export const OY=[190,250,190,190,170,175,200,200,235,190];export const DUR=TL.DUR;
const C=[0,E('l1')+.2,E('l2')+.2,E('l3')+.45,F('l4',.315),E('l4')+.3,E('l5')+.2,E('l6')+.4,F('l7',.40),E('l7')+.3,DUR];
const P=Math.PI,sets=[D.refugio,D.camino,D.meson,D.refugio,D.refugio,D.campo,D.campo,D.campo,D.refugio,D.meson];
const run=(g,t,x,z,ry,f=9,th=D.thD)=>{g.position.set(x,th(x,z)+.10*Math.abs(Math.sin(t*f)),z);g.rotation.set(.16,ry,.06*Math.sin(t*f),'YXZ')};
export function shots(t){let n=0;while(n<9&&t>=C[n+1])n++;const s=t-C[n],k=cl(s/(C[n+1]-C[n])),bk=((t+1.3)%2.9)<.12?.12:1;
 const cur=sets[n];for(const g of[D.refugio,D.camino,D.meson,D.campo])g.visible=g===cur;clawd.visible=true;cLight.intensity=0;U.t.value=t+4;U.ct.value=t*1.5+8;U.ship.value=0;cam.up.set(0,1,0);cam.setViewOffset(W,H,0,OY[n],W,H);let ex=1.6,ray=0;const fk=1+.08*nz(t*3,2);
 mood(n==1?'atardecer':'noche',n==1?{sun:[.42,.10,-.9]}:{sun:[-.25,.52,-.8]});
 D.maria.userData.up.rotation.x=.30;D.jose.rotation.z=0;D.nino.rotation.set(0,0,0);D.mC2.rotation.x=0;if(cur===D.refugio){ // pesebre, niño y luces
  const nac=n>=4,born=n==3?sm(.35,1.0,k):1;D.nino.visible=n==4||n==8;D.maria.visible=D.jose.visible=n>=3;D.testigos.ado.forEach(g=>g.visible=n==8);D.testigos.ovA.forEach(g=>g.visible=n!=4);
  D.farol.rotation.z=.07*Math.sin(t*1.7);D.lamp.intensity=(n==0?6.5:n==3?2.2:3.6)*fk;D.luzN.intensity=n==0?3.2*fk:n==3?16*born:n==4?mix(3.5,6,sm(.2,.9,k)):7.5;D.brillo.material.uniforms.k.value=n==0?.32:n==3?2.6*born:n==4?.42:.6;
  light('#5a70a8','#2a2230',n==0?.85:.62,'#a9bcf0',1.5,new V3(9,11,-9),'#7f95cc',n==0?.55:.35,new V3(-8,6,14))}
 if(n==0){const e=io(cl((s-.25)/(C[1]-.25)));setC({p:new V3(-1.12,0,.72),ry:.60-.25*sm(.45,.7,k),s:.98,aL:.25+.12*Math.sin(t*3),aR:.75+.35*Math.sin(t*4.2),blink:bk,rx:.10*sm(.05,.3,k)*(1-sm(.5,.75,k)),rz:.025*nz(t*1.4,2)});cLight.position.set(.2,1.9,2.6);cLight.intensity=4.2;
  cam.fov=mix(42,47,e);cam.position.copy(lk([.95,1.75,6.3],[2.6,2.3,10.6],e));cam.lookAt(mix(-.55,.15,e),mix(.95,1.6,e),mix(.1,-1.2,e));ex=1.75}
 else if(n==1){const z=mix(2.2,-.9,k),px=z=>-.9*Math.sin(z*.16);walk(D.jB,t,px(z)+.42,z,D.thB(px(z)+.42,z));D.jB.rotation.y=P-.12;walk(D.mB,t+.4,px(z)-.55,z+.35,D.thB(px(z)-.55,z+.35));D.mB.rotation.y=P-.08;
  const cz=z+1.75,cx=px(cz)+1.75;setC({p:new V3(cx,D.thB(cx,cz),cz),ry:mix(P-.9,.55,sm(.18,.38,k))+mix(0,P*.62,sm(.62,.82,k)),s:1.0,walk:t*13,st:.55,aL:.3,aR:.4+.5*sm(.3,.45,k)*(1-sm(.6,.7,k))*(1+.3*Math.sin(t*10)),blink:bk});cLight.position.set(cx+1.2,2.4,cz+2.4);cLight.intensity=5;
  const e=io(k);cam.fov=48;cam.position.set(mix(1.7,.6,e),mix(1.5,3.0,e),z+mix(9.6,11.2,e));cam.lookAt(mix(.7,.9,e),mix(2.3,3.1,e),z-6);ex=.95;ray=1}
 else if(cur===D.meson){const fin=n==9,op=fin?io(cl((t-F('l9',.10))/(L.l9.dur*.50))):0,ap=fin?0:sm(.60,.72,k);D.hojas[0].rotation.y=1.95*op;D.hojas[1].rotation.y=-1.95*op;
  D.mC2.visible=D.jC.visible=!fin;D.nC.visible=D.pC.visible=true;const vk=fin?.18+.82*op:1-ap*.93;D.mV.color.setRGB(2.2*vk+.02,.95*vk+.02,.28*vk+.03);D.mR.color.setRGB(2.6*vk,1.2*vk,.4*vk);D.rendijas.forEach(r=>r.visible=op<.02);
  D.lC.intensity=op*13*fk;D.gC.material.uniforms.k.value=op*1.5;D.lS.intensity=op*95;D.tC.forEach((g,i)=>{g.userData.tick(t+i);g.children.at(-1).intensity*=fin?.55+.45*op:1-.35*ap});
  light('#5a70a8','#2a2230',.70,'#a9bcf0',1.35,new V3(-9,14,12),'#7f95cc',.4,new V3(10,6,14));
  if(!fin){D.jC.rotation.z=.012*Math.sin(t*1.5);D.mC2.rotation.x=.05*sm(.6,.9,k);setC({p:new V3(1.42,0,1.5),ry:mix(P+.75,.15,sm(.50,.68,k)),s:1.12,aL:.2+.5*(1-sm(.4,.6,k)),aR:.15,blink:k>.72?.55:bk,rx:.12*sm(.68,.85,k)});cLight.position.set(2.4,2.2,4.0);cLight.intensity=4;
   const e=io(k);cam.fov=45;cam.position.copy(lk([1.9,1.6,12.6],[.9,1.8,10.6],e));cam.lookAt(mix(.25,.2,e),mix(2.35,2.05,e),-.6);ex=1.55}
  else{const q=cl((t-C[9])/(DUR-C[9])),d=io(cl((t-F('l9',.35))/(DUR-F('l9',.35))));setC({p:new V3(1.48,0,mix(1.0,.7,q)),ry:mix(.25,-.55,sm(0,.6,op))+.55*sm(.6,1,d),s:1.12,aL:.25+1.1*sm(.1,.5,op)*(1-.6*d),aR:.3+.9*sm(.1,.5,op)*(1+.12*Math.sin(t*8)),blink:bk,rz:.02*nz(t,1)});cLight.position.set(2.2,2.1,4.0);cLight.intensity=mix(5,3,op);
   cam.fov=mix(46,43,d);cam.position.copy(lk([.35,1.8,11.2],[.45,1.75,7.5],io(q)*.45+d*.55));cam.lookAt(mix(.35,.62,d),mix(2.0,1.35,d),-1.5);ex=mix(1.55,1.12,op)}}
 else if(n==3){setC({p:new V3(3.15,D.thA(3.15,4.6),4.6),ry:mix(P+.6,P+.95,k),s:1.1,aL:.2,aR:.2+.8*sm(.45,.8,k),blink:bk});cLight.position.set(5,2,5);cLight.intensity=2.2;D.nino.visible=k>.45;D.nino.position.set(0,.94,0);
  cam.fov=45;const e=io(k);cam.position.copy(lk([5.2,2.4,18.5],[4.0,2.3,14.8],e));cam.lookAt(mix(2.2,1.3,e),mix(3.1,2.2,e),-1);ex=1.6}
 else if(n==4){const q=io(cl((t-F('l4',.62))/(L.l4.dur*.22)));D.nino.position.set(mix(-.46,0,q),mix(1.12,.94,q)+.10*Math.sin(q*P),mix(-.12,0,q));D.nino.rotation.set(0,mix(-.35,0,q),mix(.12,0,q));D.maria.userData.up.rotation.x=.20+.22*Math.sin(q*P*.62);D.jose.rotation.z=.012*Math.sin(t*1.3);
  setC({p:new V3(1.08,0,1.2),ry:-.7+.25*sm(.75,1,k),s:.86,aL:.2+.5*sm(.55,.8,k),aR:.2,blink:bk,rx:.08});cLight.position.set(1.7,1.9,3.4);cLight.intensity=4.5;
  const e=io(k);cam.fov=42;cam.position.copy(lk([-.8,2.05,9.3],[.55,1.85,8.3],e));cam.lookAt(mix(.12,.24,e),mix(1.35,1.18,e),-.2);ex=1.45}
 else if(n==8){D.nino.position.set(0,.94,0);D.nino.rotation.set(0,0,0);D.maria.userData.up.rotation.x=.22;D.testigos.ado.forEach((g,i)=>{if(g.userData.up)g.userData.up.rotation.x=mix(.05,.42,sm(.1,.6,k))+.01*Math.sin(t+i)});
  setC({p:new V3(0,D.thA(0,3.4),3.55),ry:mix(P+.3,P-.25,k)+0,s:.98,aL:.3+.5*sm(.3,.6,k),aR:.3+.5*sm(.3,.6,k),blink:bk});cLight.position.set(1.4,2.2,6);cLight.intensity=3.6;
  const e=io(k);cam.fov=46;cam.position.copy(lk([-1.6,2.3,9.6],[.2,2.7,11.0],e));cam.lookAt(0,mix(1.35,1.75,e),-.5);ex=1.5}
 else{ // campo
  const gl=n==5?sm(.30,.46,k):n==6?1+.55*sm(F('l6',.62),F('l6',.95),t)*(1-.0*k):.0,g1=cl(gl);const pu=1+.05*nz(t*2,5);
  const lc=(a,b)=>'#'+new T.Color(a).lerp(new T.Color(b),g1).getHexString();light(lc('#5a70a8','#c9a878'),lc('#1c2230','#6a4a2c'),mix(.75,1.15,g1),'#a9bcf0',1.2,new V3(-9,16,10),lc('#7f95cc','#ffd9a0'),mix(.5,.9,g1),new V3(8,6,14));
  D.haz.material.uniforms.k.value=.26*gl*pu;D.haz2.material.uniforms.k.value=.42*gl*pu;D.halo.material.uniforms.k.value=.55*gl*pu;D.luzD.intensity=60*gl*pu;D.anillo.material.uniforms.k.value=.85*gl;D.haz.visible=D.haz2.visible=D.halo.visible=D.anillo.visible=gl>.001;D.haz.scale.y=D.haz2.scale.y=1;
  D.coro.visible=n==6;D.coro.userData.tick(t,1.5*sm(.12,.85,k),1.2);D.lejos.visible=n==7;
  D.pas[3].visible=n==7;D.pas[2].visible=n<7;
  if(n<7){const q=n==5?g1:1,xz=[[-1.9,.4],[1.75,.15],[-.55,1.5]];D.pas.slice(0,3).forEach((g,i)=>{const[x,z]=xz[i];g.position.set(x,D.thD(x,z)-.03,z);const r=[.7,-.8,2.2][i],b=Math.atan2(-x,-3.4-z);g.rotation.set(-.10*q*(i<2),mix(r,b<0?b+2*P*(r>1.5):b,sm(0,1,q)),.012*Math.sin(t*1.4+i),'YXZ')});
   D.ov.forEach((g,i)=>{g.rotation.z=.02*Math.sin(t*2+i)})}
  if(n==5){const cx=1.75,cz=2.7;setC({p:new V3(cx,D.thD(cx,cz),cz),ry:mix(.25,P*.80,sm(.36,.52,k)),s:1.1,aL:.25+.9*sm(.34,.42,k)*(1-.4*k),aR:.25+.9*sm(.34,.42,k)*(1-.4*k),blink:bk,rx:-.06*g1});cLight.position.set(cx+1,2.6,cz+3);cLight.intensity=4.2;
   const e=io(k);cam.fov=mix(44,50,sm(.25,.7,k));cam.position.copy(lk([.7,1.9,12.2],[1.0,1.8,14.4],e));cam.lookAt(mix(.35,.3,e),mix(1.6,3.7,e),-2);ex=mix(1.65,1.05,g1)}
  else if(n==6){const cx=1.35,cz=2.9;setC({p:new V3(cx,D.thD(cx,cz),cz),ry:P*.86+.10*Math.sin(t),s:1.1,aL:.7+.25*Math.sin(t*2.2),aR:.7+.25*Math.sin(t*2.2+1),rx:-.10,blink:bk});cLight.position.set(cx+.8,2.3,cz+3);cLight.intensity=3.2;
   const e=io(k);cam.fov=52;cam.position.copy(lk([-.9,1.7,11.4],[-.1,1.9,14.6],e));cam.lookAt(mix(.2,.1,e),mix(4.2,5.0,e),-6);ex=mix(1.05,.92,k)}
  else{const z=mix(3.2,-2.6,k),x0=mix(2.2,-1.1,k);[[0,0],[1.35,.9],[-1.2,1.1]].forEach(([a,b],i)=>run(D.pas[[0,1,3][i]],t+i*.23,x0+a,z+b,P+.52,10+i*.6));const cx=x0+.35,cz=z+2.9;setC({p:new V3(cx,D.thD(cx,cz)+.12*Math.abs(Math.sin(t*11)),cz),ry:-P/2+.5,s:1.1,walk:t*20,st:.9,aL:1.0+.4*Math.sin(t*14),aR:1.0+.4*Math.sin(t*14+2),blink:bk});cLight.position.set(cx+1.6,2.3,cz+2.6);cLight.intensity=4;
   cam.fov=48;cam.position.set(x0+2.9,D.thD(x0,z+8)+2.0,z+11.6);cam.lookAt(x0-1.2,2.2,z-6);ex=2.0;D.lejos.material.uniforms.k.value=2.2;fill.color.set('#ffb870');fill.intensity=1.1;fill.position.set(-9,3,-16)}}
 if(n!=1){ex*=.80;hemi.intensity*=1.2;key.intensity*=1.25;cLight.intensity*=1.2}
 finish(t,{ex,ray});title(t,'BELÉN','Lucas 2:1–20',Math.min(3,C[1]*.72));
}
