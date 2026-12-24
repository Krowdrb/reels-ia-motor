// LOS PLANOS: Caná, seis tinajas (Juan 2:1–11). Los tiempos cuelgan de las frases (L).
import {T,W,H,V3,cam,cl,sm,mix,U,sea,dove,boltG,setC,cLight,TL,nz,lk,io,light,mood,key,title,finish,hold,alza,walk} from './kit3d.js';
import * as D from './set.js';
dove.visible=boltG.visible=false;sea.visible=false;
const L=TL.L,E=i=>L[i].at+L[i].dur,F=(i,f)=>L[i].at+L[i].dur*f,P=Math.PI;export const DUR=TL.DUR;
const C=[0,E('l1')+.2,E('l2')+.22,E('l3')+.42,E('l4')+.22,E('l5')+.25,E('l6')+.45,F('l7',.285),E('l7')+.32,E('l8')+.3,DUR],N=C.length-1;
export const OY=[250,190,190,190,185,190,190,150,190,250];
const c0=[-1.1,2.35,8.1],l0=[-.05,1.72,.55];
/* brazo q (0 o 1) de una figura señala: k 0..1 */
const senala=(g,q,k,al=1.18)=>{const[b,s]=g.userData.br[q];b.position.set(s*mix(.27,.34,k),mix(.98,al,k),mix(.06,.14,k));b.rotation.set(mix(-.35,-.3,k),0,mix(s*.22,s*1.45,k))};
export function shots(t){let n=0;while(n<N-1&&t>=C[n+1])n++;const s=t-C[n],k=cl(s/(C[n+1]-C[n])),e=io(k),bk=((t+1.4)%2.9)<.12?.12:1;
 sea.visible=false;U.ship.value=U.lampI.value=0;cLight.intensity=0;U.t.value=t+4;U.ct.value=t*1.2+22;cam.up.set(0,1,0);cam.setViewOffset(W,H,0,OY[n],W,H);let ex=1,ray=0;
 for(const g of[D.jesus,D.maria,D.halo,D.enc,D.novio,D.novia,...D.sir,...D.can,D.jarra,D.copa,D.gota,D.pie,...D.corro,...D.chorro,D.haz,D.chis])g.visible=false;
 for(const g of[D.jesus,D.maria,D.enc,D.novio,D.novia,...D.sir,...D.corro]){g.rotation.set(0,0,0);hold(g,0)}D.tor.forEach(g=>g.userData.tick(t));D.polvo.userData.tick(t,.6,.12);
 {const a=13,c=key.shadow.camera;if(c.right!=a||c.top!=a){Object.assign(c,{left:-a,right:a,top:a,bottom:-a});c.updateProjectionMatrix()}}
 const luz=(x,y,z,i)=>{cLight.position.set(x,y,z);cLight.intensity=i},at=(x,z,o)=>setC({p:new V3(x,o.dy||0,z),blink:bk,...o}),pon=(g,x,z,r=0,y=0)=>{g.visible=true;g.position.set(x,y,z);g.rotation.set(0,r,0);return g};
 const cielo=(d=.9,g=1)=>{mood('atardecer',{sun:[-.42,.075,-.90]});U.day.value=Math.min(1,d*1.1);light('#8fa0e0','#5a4448',1.25*d,'#ffc090',2.0*d,new V3(-9,12,9),'#b9b4e0',.8*d,new V3(8,7,14));D.mFo.color.setRGB(5*g,2.5*g,.75*g);D.luzG.forEach((l,i)=>l.intensity=5.5*g*(1+.04*nz(t*2,i)));D.luzA.intensity=15*(.4+.6*g)};
 const jars=(niv,w,l=()=>0,a=.35)=>D.liq.forEach((o,i)=>{D.nivel(i,niv(i));const u=o.material.uniforms;u.w.value=w(i);u.l.value=l(i);u.a.value=typeof a=='function'?a(i):a;D.brT[i].material.uniforms.k.value=.30*l(i)});
 const baile=(v,cx=-1.0,cz=-7.6,R=1.95)=>D.corro.forEach((g,i)=>{const a=i/8*6.283+v*.75,x=cx+Math.cos(a)*R,z=cz+Math.sin(a)*R;pon(g,x,z,-a-P/2);g.position.y=.10*Math.abs(Math.sin(v*5+i*1.57));alza(g,.55);g.rotation.z=.06*Math.sin(v*5+i)});
 const pareja=()=>{pon(D.novio,-.45,-11.3,.12);pon(D.novia,.65,-11.3,-.12);hold(D.novia,.6)};
 const jes=(x,z,r,i=.36)=>{pon(D.jesus,x,z,r);D.halo.visible=true;const q=new V3(x,1.75,z).sub(cam.position).normalize();D.halo.position.set(x+q.x*.7,1.75,z+q.z*.7);D.halo.material.uniforms.k.value=i};
 if(n==0||n==9){const fin=n==9,tt=fin?t-DUR:t;cielo(.95,fin?mix(1,.7,sm(.7,1,k)):mix(.7,1,sm(.2,.9,k)));jars(()=>1,()=>fin?1:0,()=>fin?.45*(1-sm(.75,1,k)):0,.35);baile(tt);pareja();D.chis.visible=true;D.chis.position.set(.8,.3,-2.6);D.chis.userData.tick(tt+40,.45,.15);
  at(-.62,1.62,{ry:.62+.10*Math.sin(tt*1.5),rx:.05+.04*Math.sin(tt*1.9),s:.98,aL:.25,aR:.75+.3*Math.sin(tt*2.6),dy:0});luz(-1.2,2.6,4.6,4.2);
  const c1=[-1.9,3.3,10.8],l1=[.15,1.75,-3.2];if(!fin){const g=io(cl((s-.7)/(C[1]-.7)));cam.fov=mix(42,50,g);cam.position.copy(lk(c0,c1,g));cam.lookAt(...lk(l0,l1,g))}else{const g=io(cl(s/(DUR-C[9]-.1)));cam.fov=mix(48,42,g);cam.position.copy(lk([-.6,3.6,9.6],c0,g));cam.lookAt(...lk([.3,1.5,-2.2],l0,g))}ex=1.0}
 else if(n==1){cielo(.95,1);jars(()=>.02,()=>0);baile(t,-.9,-6.6);pareja();jes(.95,-1.35,P-.10,.40);D.jesus.rotation.z=.012*Math.sin(t*1.4);pon(D.maria,1.95,-1.6,P+.25);D.maria.rotation.z=.012*Math.sin(t*1.7+1);
  at(-1.05,.6,{ry:mix(P-.5,.55,sm(.42,.56,k)),s:.98,aL:.5+.5*Math.sin(t*8),aR:.5+.5*Math.sin(t*8+2),dy:.14*Math.abs(Math.sin(t*6.3)),rz:.05*Math.sin(t*6.3)});luz(-.6,2.6,4.6,4.4);
  cam.fov=48;cam.position.copy(lk([1.9,4.4,11.8],[-1.3,2.4,10.2],e));cam.lookAt(mix(-.2,.15,e),mix(1.5,1.75,e),-3.4);jesH();ex=1.0}
 else if(n==2){const a=sm(F('l3',.45),F('l3',.80),t);cielo(mix(.95,.55,a),mix(1,.22,a));jars(()=>.02,()=>0);baile(Math.min(t,F('l3',.62))+.0,-1.2,-7.6);pareja();
  const g=pon(D.sir[0],.20,.75,-.55);hold(g,1);const j=D.can[0],q=mix(.2,1,sm(0,.42,k));j.visible=true;j.position.set(-.05,1.67,1.32);j.rotation.set(0,-.55,0);j.rotateX(1.95*q);j.position.y=1.60+.28*q;j.scale.setScalar(.92);
  const m=new V3(0,.77,0).multiplyScalar(.92).applyQuaternion(j.quaternion).add(j.position);D.gota.visible=true;const u=cl((t-F('l3',.52))/.55);D.gota.position.copy(m);D.gota.position.y-=.05+1.45*u*u;D.gota.scale.set(1,1+.5*u,1);D.gota.visible=u<.98&&t>F('l3',.36);
  D.copa.visible=true;D.copa.rotation.set(0,0,0);D.copa.position.set(m.x,.62,m.z);D.copa.scale.setScalar(1.7);at(-1.28,1.0,{ry:.85-.25*a,s:.98,aL:.2,aR:.2+.2*a,rx:mix(-.16,.10,a),blink:a>.7?.55:bk});luz(-.4,2.6,4.8,mix(4.4,5.6,a));D.pie.visible=true;D.pie.position.set(m.x,.30,m.z);
  cam.fov=44;cam.position.copy(lk([1.2,2.4,11.2],[.35,2.2,9.6],e));cam.lookAt(mix(-.15,-.25,e),mix(1.6,1.45,e),0);ex=mix(1,1.12,a)}
 else if(n==3){cielo(.72,.55);jars(()=>.02,()=>0);const a=sm(F('l4',.52),F('l4',.68),t);pareja();baile(F('l3',.62),-1.2,-7.8);
  pon(D.maria,-.12,-.15,mix(1.05,1.05,a));senala(D.maria,1,a);pon(D.sir[0],1.55,.0,-1.35);pon(D.sir[1],1.95,-1.25,-1.15);D.sir.slice(0,2).forEach((g,i)=>{hold(g,.7);g.rotation.z=.012*Math.sin(t*1.6+i*2);g.rotation.y-=.45*a});
  at(-.92,1.25,{ry:mix(.75,P-.75,sm(.62,.76,k)),s:.98,aL:.2+.3*a,aR:.2});luz(-.3,2.5,4.7,4.8);
  cam.fov=mix(44,47,e);cam.position.copy(lk([1.3,2.2,9.4],[.9,2.5,10.4],e));cam.lookAt(mix(.25,-.15,e),1.65,-1.2);jes(-1.35,-3.9,.55-.35*a+P*.0+P,.30+.35*a);D.haz.visible=true;D.haz.position.set(-1.35,0,-4.1);D.haz.material.uniforms.k.value=.05*a;ex=1.05}
 else if(n==4){cielo(.86,.85);const T0=F('l5',.12),T1=F('l5',.96),lv=i=>sm(T0+(T1-T0)*(i*.115),T0+(T1-T0)*(i*.115+.42),t);jars(lv,()=>0,i=>.25*sm(.9,1,lv(i)),i=>lv(i)>0&&lv(i)<1?1:.35);
  [0,2,4].forEach((j,i)=>{const seg=lv(j)<.985||j==4?j:j+1,mv=sm(.985,1,lv(j)),J=mix(j,j+1,j<5?mv:0),[x0,z0]=D.PT[j],[x1,z1]=D.PT[j+1],x=mix(x0,x1,mv),z=mix(z0,z1,mv),g=pon(D.sir[i],x+1.02,z-.02,-P/2);hold(g,1);const c=D.can[i];c.visible=true;c.scale.setScalar(.92);const viv=(lv(j)>.001&&lv(j)<.97)||(mv>=1&&lv(j+1)<.97),q=viv?1:.35;c.position.set(x+.86,2.02,z);c.rotation.set(0,0,1.75*q);const h=D.chorro[i];h.visible=viv;h.position.set(x,1.12,z)});
  jes(-2.1,-5.2,.35,.42);const cz=mix(1.55,-2.0,io(cl((k-.08)/.8)));at(-.95+.41*(1.35-cz)/1.28*.9,cz,{ry:mix(.9,.75,k)+.0,s:.98,walk:t*12,st:.45*sm(.05,.15,k)*(1-sm(.86,.92,k)),aL:.4,aR:.6+.3*Math.sin(t*5),dy:.05*Math.abs(Math.sin(t*9))});luz(-.4,2.8,cz+3.6,4.6);
  cam.fov=44;cam.position.copy(lk([-1.5,3.3,6.6],[-1.15,4.6,5.4],e));cam.lookAt(...lk([.08,.85,.6],[1.0,.9,-2.3],e));jes(-2.1,-5.2,.35,.36);ex=1.0}
 else if(n==5){cielo(.80,.7);jars(()=>1,()=>1,()=>.12);const w=io(cl(k/.9))*.45+cl(k/.9)*.55,x=mix(.25,-.25,w),z=mix(.6,-6.4,w),g=pon(D.sir[0],x,z,P+.08);if(w<1){walk(g,t*1.2,x,z,0);g.rotation.y=P+.08}hold(g,1);D.jarra.visible=true;D.jarra.position.set(x+.03,g.position.y+1.30,z-.52);D.jarra.rotation.set(0,0,0);
  pon(D.enc,.35,-8.6,-.05);hold(D.enc,.4);pareja();[[-2.4,-7.4,.9],[-2.9,-8.7,1.1],[2.2,-7.6,-.9],[2.7,-8.9,-1.1]].forEach(([X,Z,r],i)=>{const c=pon(D.corro[i],X,Z,r);c.rotation.z=.012*Math.sin(t*1.5+i)});pon(D.sir[1],1.75,.1,-1.9);
  at(mix(-1.15,-1.35,w),mix(1.7,-4.6,w),{ry:P-.12-.0,s:.98,walk:t*14,st:.55*(1-sm(.88,.95,k)),aL:.35,aR:.35,dy:.05*Math.abs(Math.sin(t*9))});luz(-.4,2.7,mix(5.4,-1.0,w),4.8);
  cam.fov=mix(47,44,e);cam.position.copy(lk([-.2,3.0,10.6],[-.35,2.5,3.6],w));cam.lookAt(-.15,mix(1.6,1.75,w),mix(-3,-8.4,w));ex=1.0}
 else if(n==6){cielo(.80,.8);jars(()=>1,()=>1);pareja();const a=sm(.05,.55,k),g=pon(D.enc,.45,-8.3,-.35);{const[b,q]=g.userData.br[0];b.position.set(q*mix(.24,.16,a),mix(1.0,1.17,a),.24);b.rotation.set(mix(-1.3,-2.3,a),0,-q*.35)}
  D.copa.visible=true;D.copa.scale.setScalar(1.15);D.copa.position.set(.36,mix(1.62,2.02,a),-7.72+.03);D.copa.rotation.set(-.75*a,0,0);pon(D.sir[0],1.75,-7.5,-1.5);hold(D.sir[0],1);D.jarra.visible=true;D.jarra.position.set(1.20,1.30,-7.45);[[-2.6,-9.6,.7],[2.7,-9.6,-.7]].forEach(([X,Z,r],i)=>pon(D.corro[i],X,Z,r));
  at(-1.02,-6.7,{ry:.55,s:.98,aL:.2,aR:.4,rx:-.05});luz(-.2,2.7,-3.6,5.2);cam.fov=43;cam.position.copy(lk([-.5,2.2,1.6],[-.2,2.2,.6],e));cam.lookAt(-.02,1.65,-8);ex=1.02}
 else if(n==7){cielo(.80,.8);const q=i=>sm(.02+i*.11,.16+i*.11,k);jars(()=>1,()=>1,i=>.45*q(i),.5);D.chis.visible=true;D.chis.position.set(1.4,.9,-1.8);D.chis.userData.tick(t,1.5*sm(.2,.7,k),.7);
  const z=mix(2.55,2.0,k);at(-.42,.05,{ry:.25,rx:.10-.2*sm(.35,.6,k),s:.98,aL:.3+.9*sm(.3,.55,k),aR:.3+.9*sm(.3,.55,k),dy:.12*Math.abs(Math.sin(t*7))*sm(.4,.5,k)});luz(-.6,3.2,4.4,4.0);
  pon(D.sir[1],2.35,.6,-1.5);pon(D.sir[2],2.75,-1.2,-1.4);hold(D.sir[1],.4);cam.fov=mix(46,50,e);cam.position.copy(lk([-.5,3.7,4.5],[-1.5,5.4,6.2],e));cam.lookAt(...lk([.12,.95,.75],[.85,.9,-1.5],e));ex=1.02;ray=0}
 else{cielo(.86,1);const a=sm(F('l8',.62),F('l8',.80),t);jars(()=>1,()=>1,i=>.35+.45*a,.3);pareja();const g=pon(D.enc,-.9,-9.6,2.7);senala(g,1,.8);[2,3,4,5].forEach((j,i)=>{const p=[[-2.9,-8.2,1],[-2.3,-10.2,.6],[1.8,-9.6,-.8],[-3.6,-9.4,1]][i],c=pon(D.corro[j],p[0],p[1],p[2]);c.rotation.z=.012*Math.sin(t*1.5+i)});
  pon(D.sir[0],1.62,.95,-.95-.9*a);pon(D.sir[1],2.05,-.35,-.6+.2*a);pon(D.sir[2],2.75,-1.7,-1.0);hold(D.sir[0],mix(.2,.8,a));alza(D.sir[1],.55*a);D.sir[1].rotation.z=.03*Math.sin(t*6)*a;
  at(-1.05,1.35,{ry:mix(P-.6,.95,sm(F('l8',.54),F('l8',.68),t)),s:.98,aL:.2+.5*a,aR:.2+.6*a,dy:.12*Math.abs(Math.sin(t*6.5))*a});luz(-.3,2.7,4.9,4.8);
  cam.fov=46;cam.position.copy(lk([-.9,3.0,8.8],[.7,2.5,10.0],e));cam.lookAt(mix(-.35,.25,e),mix(1.6,1.55,e),-2.4);jes(-1.9,-4.2,P+.35,.30+.25*a);ex=1.0}
 function jesH(){jes(.95,-1.35,P-.10,.40)}
 finish(t,{ex,ray});title(t,'LA BODA DE CANÁ','Juan 2:1–11',Math.min(3,C[1]*.6));
}
