// LOS PLANOS: Elías y los doce cántaros (1 Reyes 18:20–39). Los tiempos cuelgan de las frases (L).
import {T,W,H,V3,cam,cl,sm,mix,U,sea,dove,boltG,setC,cLight,TL,nz,lk,io,light,mood,key,title,finish,hold,alza} from './kit3d.js';
import * as D from './set.js';
dove.visible=boltG.visible=false;sea.visible=true;
const L=TL.L,E=i=>L[i].at+L[i].dur,F=(i,f)=>L[i].at+L[i].dur*f,P=Math.PI,{AX,AZ}=D;export const DUR=TL.DUR;
const C=[0,E('l1')+.2,E('l2')+.22,E('l3')+.45,E('l4')+.25,E('l5')+.35,E('l6')+.42,E('l7')+.25,E('l8')+.3,DUR],N=C.length-1;
export const OY=[200,235,215,195,195,200,225,215,200];
const c0=[.42,2.6,8.5],l0=[.05,1.45,-3];const Y=(x,z)=>D.th(x,z);
export function shots(t){let n=0;while(n<N-1&&t>=C[n+1])n++;const s=t-C[n],k=cl(s/(C[n+1]-C[n])),e=io(k),bk=((t+1.4)%2.9)<.12?.12:1;
 U.ship.value=U.lampI.value=0;U.wl.value=-33;U.A.value=.35;cLight.intensity=0;U.t.value=t+4;U.ct.value=t*1.1+5;cam.up.set(0,1,0);cam.setViewOffset(W,H,0,OY[n],W,H);let ex=1,ray=0;
 for(const g of[...D.piedras,D.lena,D.agua,...D.chorros,D.moja,D.gotas,D.elias,D.eliP,...D.mozos,...D.cant,D.pueblo,D.puebloK,D.baal,...D.clama,D.altB,D.llama,D.llama2,D.col1,D.halo,D.haz,D.nucleo,D.chis,D.vapor,D.polvo,D.oro,D.quem,D.brasas])g.visible=false;D.luzF.intensity=0;
 D.lena.position.set(AX,0,AZ);D.mAg.uniforms.t.value=t;const agM=v=>D.piedras.forEach(g=>g.children[0].material.color.setScalar(v));agM(1);const conZ=!(n==1||n==2);D.suelo.visible=conZ;D.sueloL.visible=!conZ;for(const g of[D.elias,D.eliP,...D.mozos,...D.clama]){hold(g,0);g.rotation.set(0,0,0)}for(const g of[D.llama,D.llama2,D.col1,D.haz,D.nucleo,D.lena,D.agua])g.scale.set(1,1,1);D.brasas.material.emissiveIntensity=1.6;
 {const a=n==1||n==2?17:12,c=key.shadow.camera;if(c.right!=a||c.top!=a){Object.assign(c,{left:-a,right:a,top:a,bottom:-a});c.updateProjectionMatrix()}}
 const luz=(x,y,z,i)=>{cLight.position.set(x,y,z);cLight.intensity=i},at=(x,z,o)=>setC({p:new V3(x,(o.y??Y(x,z))+(o.dy||0),z),blink:bk,...o}),pon=D.put;
 // q[i] 0..1: caída de cada piedra; alto = escala del altar (1 entero, 0 consumido)
 const altar=(q=()=>1,alto=1)=>{D.piedras.forEach((g,i)=>{const v=q(i),[x,y,z]=g.userData.b;g.visible=v>0&&alto>.02;g.position.set(x,y*alto+.9*Math.pow(1-v,2),z);g.scale.setScalar(Math.max(.02,Math.min(1,.55+.45*v)*alto))})};
 const zanja=q=>{D.agua.visible=q>.02;D.agua.position.set(AX,mix(-.36,-.06,q)+.008*Math.sin(t*7),AZ)};
 /* Clawd a dist de la cámara y off a la derecha del eje de la mirada */
 const enc=(dist,off,o)=>{const f=new V3();cam.updateMatrixWorld();cam.getWorldDirection(f);f.y=0;f.normalize();const x=cam.position.x+f.x*dist-f.z*off,z=cam.position.z+f.z*dist+f.x*off;at(x,z,{...o,ry:o.ry+Math.atan2(-f.x,-f.z)});luz(x+.7,2.5,z+3.4,o.li??2.6)};
 const mojado=q=>{agM(1-.45*q);D.moja.visible=q>.01;D.moja.material.uniforms.t.value=t;D.moja.material.uniforms.k.value=q;D.gotas.visible=true;D.gotas.userData.tick(-t*4,.7*q,.7)};
 // los cuatro con sus cántaros; v = 0 derecho, 1 volcado
 const MZ=[[-1.22,.42],[1.22,.42],[-.80,-1.02],[.80,-1.02]],vierte=(v,ids=[0,1,2,3])=>ids.forEach(i=>{const[dx,dz]=MZ[i],x=AX+dx*1.18,z=AZ+dz*1.18,r=Math.atan2(-dx,-dz),g=D.mozos[i],h=1.42;pon(g,x,z,r);hold(g,1);alza(g,.80);g.rotation.x=.06*v;const fx=Math.sin(r),fz=Math.cos(r),j=D.cant[i];j.visible=true;j.rotation.set(0,r+P/2,0);j.rotateZ(1.95*v);j.position.set(x+fx*.42,1.72+.12*v-.34*(1-v),z+fz*.42);const c=D.chorros[i],a=sm(.55,.85,v),bx=x+fx*.90,bz=z+fz*.90,y1=1.86,y0=1.14;c.visible=a>.02;c.position.set(bx,(y0+y1)/2,bz);c.scale.set((.8+.2*Math.sin(t*23+i))*a,(y1-y0)*1.0,a)});
 const tarde=(d=.85,sx=-.30)=>{mood('atardecer',{sun:[sx,.085,-.95]});U.day.value=d;light('#a4aed6','#7a5440',1.2*d+.1,'#ffc592',3.3*d,new V3(sx*34,11,-17),'#c9cdf0',1.25*d,new V3(8,8,16))};
 const fuego=(I,h=1)=>{D.llama.visible=D.llama2.visible=I>.01;D.llama.userData.tick(t,.46*I);D.llama.scale.set(1,h,1);D.llama2.userData.tick(t+5,.36*I);D.luzF.intensity=34*I*(1+.12*nz(t*4,2));D.halo.visible=true;D.halo.material.uniforms.k.value=.32*I*(1+.08*nz(t*5,1))};
 if(n==0||n==8){const fin=n==8,tt=fin?t-DUR:t;tarde(.88);altar();D.lena.visible=true;zanja(.95);mojado(1);D.pueblo.visible=true;          // el agua sobre la leña
  vierte(.93+.07*Math.sin(tt*2),[0,2,3]);pon(D.elias,1.42,.30,-2.25+.06*Math.sin(tt*.8));D.elias.rotation.z=.012*Math.sin(tt*1.4);
  at(-.62,1.25,{ry:.36+.09*Math.sin(tt*1.5),s:1.0,aL:.25,aR:.75+.3*Math.sin(tt*2.5),rz:.015*Math.sin(tt*1.8)});luz(-.2,2.4,5.6,2.8);
  if(!fin){const g=io(cl((s-.4)/(C[1]-.4)));cam.fov=mix(44,40,g);cam.position.copy(lk(c0,[-1.3,3.5,8.3],g));cam.lookAt(...lk(l0,[.05,.95,-2.4],g))}else{const g=io(cl(s/(DUR-C[8]-.1)));cam.fov=mix(47,44,g);cam.position.copy(lk([-.9,3.4,9.9],c0,g));cam.lookAt(...lk([.1,1.6,-3],l0,g))}ex=.96;ray=.7}
 else if(n==1){mood('dia',{sun:[-.45,.34,-.80]});U.blue.value=.45;light('#b4c8ea','#8a7048',1.15,'#ffe6c0',3.7,new V3(12,17,15),'#ffe0bc',.45,new V3(-10,8,8));D.baal.visible=true;D.polvo.visible=true;D.polvo.position.set(0,0,-6);D.polvo.userData.tick(t,.45,.15); // uno contra 450
  pon(D.elias,.58,.2,P-.05);D.elias.rotation.z=.01*Math.sin(t*1.5);at(mix(-.40,-.72,e),mix(.75,1.1,e),{ry:mix(P-.35,.35,sm(F('l2',.62),F('l2',.76),t)),s:.98,aL:.2+.5*sm(.3,.45,k),aR:.2+.5*sm(.3,.45,k),dy:.10*Math.sin(P*cl((t-F('l2',.42))/.35))});luz(.2,2.4,5.4,1.6);
  cam.fov=mix(42,54,e);cam.position.copy(lk([.9,1.75,7.0],[-.5,6.4,12.6],e));cam.lookAt(...lk([.05,1.75,-6],[0,1.0,-8],e));ex=.84}
 else if(n==2){const u=cl((t-C[2])/(F('l3',.60)-C[2])),q=sm(F('l3',.64),F('l3',.74),t),sx=mix(.85,-.75,u),sy=.16+.34*Math.sin(P*mix(.1,.86,u));mood('dia',{sun:[sx,sy,-.62]});U.blue.value=mix(.55,.12,sm(.4,1,u));U.ct.value=5+u*16+t*.6;   // de la mañana a la tarde
  light('#b0c0e4','#8a6a48',1.15,mix(0,1,u)>.6?'#ffcf98':'#ffe4bc',3.4,new V3(sx*18,6+sy*16,-11),'#ffdcb8',1.1,new V3(-6,8,16));D.altB.visible=true;D.altB.position.set(.1,D.th(0,-4.2),-4.2);D.altB.rotation.y=.12;
  D.clama.forEach((g,i)=>{const a=i/14*6.283+.35,R=2.6+.55*(i%2),x=.1+Math.cos(a)*R*1.02,z=-4.2+Math.sin(a)*R*.95;if(z>-2.2&&Math.abs(x-.1)<1.15){g.visible=false;return}const f=t*(3.2+.4*(i%3))+i*1.7,act=1-q;pon(g,x,z,Math.atan2(.1-x,-4.2-z)+.35*Math.sin(f*.5)*act,.07*Math.abs(Math.sin(f))*act);alza(g,(.72+.28*Math.sin(f))*act+.02);g.rotation.x=.10*Math.sin(f)*act+.10*q});
  D.polvo.visible=true;D.polvo.position.set(0,0,-4);D.polvo.userData.tick(t,.4+.3*(1-q),.2);at(-.10,1.05,{ry:mix(P-.3,.22,sm(F('l3',.70),F('l3',.82),t)),s:1.0,aL:.45*(1-q)+.08,aR:.45*(1-q)+.08,rx:.05*q});luz(.4,2.4,5.2,1.8);
  cam.fov=mix(50,44,e);cam.position.copy(lk([-1.7,3.6,10.8],[.7,2.5,9.6],e));cam.lookAt(...lk([0,1.7,-5],[0,1.5,-4.5],e));ex=.88;ray=.4}
 else if(n==3){tarde(.95,.34);D.pueblo.visible=true;const T0=F('l4',.10),d=L.l4.dur*.047;altar(i=>{const v=cl((t-T0-i*d)/.26);return v*v*(3-2*v)});D.lena.visible=t>T0+12*d+.15;D.lena.position.y=.6*Math.pow(1-cl((t-T0-12*d-.15)/.3),2);     // doce piedras, una por una
  const g=pon(D.eliP,1.42,-1.35,-1.95);hold(g,.85);g.rotation.x=.10+.10*Math.abs(Math.sin((t-T0)/d*P/2))*(t<T0+12*d?1:0);D.polvo.visible=true;D.polvo.position.set(0,0,-2);D.polvo.userData.tick(t,.5,.4);
  const z=sm(F('l4',.68),F('l4',.8),t);
  cam.fov=44;const a=mix(-.35,.32,e);cam.position.set(AX+Math.sin(a)*9.9,mix(2.6,4.6,e),AZ+Math.cos(a)*9.9);cam.lookAt(.05,mix(1.15,.75,e),AZ);enc(mix(6.4,6.9,e),-.78,{ry:mix(P-.45,.30,z),s:.92,walk:t*9,st:.25,aL:.2+.25*Math.abs(Math.sin((t-T0)/d*P/2))*(1-z),aR:.2+.6*z});ex=.92;ray=.4}
 else if(n==4){tarde(.80,-.30);D.pueblo.visible=true;altar();D.lena.visible=true;const G=[.02,.33,.52].map(f=>F('l5',f)),du=[.27,.17,.20].map(f=>f*L.l5.dur);let v=0,j=0;G.forEach((g,i)=>{const u=cl((t-g)/du[i]);v=Math.max(v,sm(0,.35,u)*(1-sm(.72,1,u)));if(t>=g)j=i});vierte(v); // tres veces cuatro
  const ll=.28*sm(G[0]+.2,G[0]+du[0],t)+.30*sm(G[1]+.1,G[1]+du[1],t)+.37*sm(G[2]+.1,F('l5',.92),t);zanja(ll);mojado(sm(G[0],G[0]+.3,t));pon(D.elias,2.55,-.1,-2.0);
  
  const w=t<F('l5',.68)?j:3,V=[[-1.6,2.5,8.3,42],[2.1,3.2,8.0,42],[-.3,5.2,7.6,43],[.2,5.6,8.4,42]][w],u=w==3?cl((t-F('l5',.68))/(C[5]-F('l5',.68))):cl((t-G[j])/du[j]);cam.fov=V[3]-2*io(u);cam.position.set(V[0]+(w%2?-.35:.35)*u,V[1]+(w==3?.5*u:0),V[2]-.35*u);cam.lookAt(.02,w==3?.35:1.05,AZ+(w==3?.5:0));enc(w==3?7.2:6.4,w==1?.62:-.72,{ry:w==3?.3:P+(w==1?.4:-.4),s:.88,aL:.2+.5*v,aR:.2+.5*v,dy:.10*v});ex=1.0;ray=.4}
 else if(n==5){const a=sm(F('l6',.05),F('l6',.45),t);tarde(.52,-.20);light('#8f9cd0','#4a3a38',.85,'#ff9f68',1.7,new V3(-8,8,-16),'#a8b0dc',.75,new V3(8,8,15));altar();D.lena.visible=true;zanja(.95);mojado(.5);D.pueblo.visible=true;  // la oración
  const g=pon(D.eliP,.52,.95,P-.12);alza(g,a);g.rotation.x=-.05*a;D.oro.visible=true;D.oro.position.set(AX,-.2,AZ-2.5);D.oro.material.uniforms.k.value=.05*a;at(-.80,1.2,{ry:P-.4,s:.98,aL:.15,aR:.15,rx:-.05*a});luz(-.1,2.5,5.4,4.6);
  cam.fov=mix(44,41,e);cam.position.copy(lk([-1.0,1.5,9.7],[-.2,1.3,8.9],e));cam.lookAt(...lk([.05,1.8,-3],[.05,2.15,-3],e));ex=1.05}
 else if(n==6){const T0=F('l7',.02),I=cl((t-T0)/.16),f=t<T0?0:Math.exp(-(t-T0)*3.2),con=sm(F('l7',.52),F('l7',.76),t),sec=sm(F('l7',.76),F('l7',.95),t),cae=1-sm(F('l7',.34),F('l7',.50),t);  // cae el fuego
  tarde(.42,-.20);U.day.value=.42+.5*f;light('#8a94c4','#4a3028',.75+.8*f,'#ff9a58',1.3,new V3(-8,8,-16),'#a4a8d4',.6,new V3(8,8,15));altar(()=>1,1-con);D.lena.visible=con<.6;D.lena.position.y=-.9*con;zanja(.95*(1-sec));D.quem.visible=con>.05;D.quem.position.set(AX,Y(AX,AZ)+.03,AZ);D.quem.material.opacity=.92*con;D.brasas.visible=con>.5;
  fuego(1.25*I*(1-.35*con),mix(1.25,.75,con));const q=I*cae;D.col1.visible=q>.01;D.col1.userData.tick(t*1.3,.60*q);D.haz.visible=D.nucleo.visible=q>.01;D.haz.material.uniforms.k.value=.55*q;D.nucleo.material.uniforms.k.value=1.0*q;D.chis.visible=true;D.chis.userData.tick(t*1.2,1.3*I,2.2);D.vapor.visible=con>.05;D.vapor.userData.tick(t,.13*con,1.1);
  const r=t>F('l7',.40);D.pueblo.visible=!r;D.puebloK.visible=r;const g=pon(D.eliP,1.80,.35,-2.35);alza(g,.6);const j=Math.sin(P*cl((t-T0)/.45));at(-.92,.85,{ry:mix(P-.45,.35,sm(F('l7',.56),F('l7',.68),t)),s:.98,aL:.4+.9*I,aR:.4+.9*I,dy:.42*j,rx:-.10*j});luz(-.2,2.5,5.8,4.6);
  const sh=.16*f+.02*I;cam.fov=mix(46,50,e);cam.position.copy(lk([-.7,1.9,8.4],[.5,3.6,10.0],e)).add(new V3(sh*nz(t*11,1),sh*nz(t*11,4),0));cam.lookAt(0,mix(2.9,1.35,sm(.35,.8,k)),AZ);ex=.92}
 else{const a=sm(.05,.7,k);tarde(.95,-.12);D.puebloK.visible=true;D.quem.visible=true;D.quem.position.set(AX,Y(AX,AZ)+.03,AZ);D.quem.material.opacity=.92;D.brasas.visible=true;D.brasas.material.emissiveIntensity=1.2+.4*Math.sin(t*3);fuego(.16,.35);D.oro.visible=true;D.oro.material.uniforms.k.value=.12*a;D.oro.position.set(AX,-.2,AZ);D.chis.visible=true;D.chis.userData.tick(t,.9,.8);D.halo.visible=true;D.halo.material.uniforms.k.value=.18;  // el pueblo se postra
  const g=pon(D.eliP,1.05,.35,P-.35);hold(g,.7);g.rotation.x=.10*a;at(mix(-.50,-.92,e),mix(.9,1.35,e),{ry:mix(P-.6,.32,sm(.40,.56,k)),s:1.0,aL:.2+.5*a,aR:.2+.5*a});luz(-.1,2.4,5.2,2.8);cam.fov=mix(43,50,e);cam.position.copy(lk([.9,2.2,7.6],[-.4,4.3,10.8],e));cam.lookAt(...lk([.05,1.2,-3],[0,1.6,-4],e));ex=.94;ray=1.0}
 finish(t,{ex,ray});title(t,'DOCE CÁNTAROS','1 Reyes 18:20–39',Math.min(3,C[1]*.6));
}
