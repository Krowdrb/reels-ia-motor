// LOS PLANOS: los magos volvieron por otro camino (Mateo 2:3–12). Los tiempos cuelgan de las frases (L).
import {T,W,H,V3,cam,cl,sm,mix,U,sea,dove,boltG,setC,cLight,TL,nz,lk,io,light,mood,key,title,finish,hold,walk} from './kit3d.js';
import * as D from './set.js';
dove.visible=boltG.visible=false;sea.visible=false;
const L=TL.L,E=i=>L[i].at+L[i].dur,F=(i,f)=>L[i].at+L[i].dur*f,P=Math.PI,{thD,thB}=D;export const DUR=TL.DUR;
const C=[0,E('l1')+.2,E('l2')+.2,E('l3')+.25,E('l4')+.25,E('l5')+.45,E('l6')+.3,E('l7')+.28,E('l8')+.3,DUR],N=C.length-1;
export const OY=[205,205,205,235,210,215,235,225,205];const donde=['t','s','s','b','b','d','d','d','t'];
const c0=[.25,2.0,7.6],l0=[.05,1.75,-6];
const senala=(g,q,k,al=1.18)=>{const[b,s]=g.userData.br[q];b.position.set(s*mix(.27,.34,k),mix(.98,al,k),mix(.06,.14,k));b.rotation.set(mix(-.35,-.3,k),0,mix(s*.22,s*1.45,k))};
export function shots(t){let n=0;while(n<N-1&&t>=C[n+1])n++;const s=t-C[n],k=cl(s/(C[n+1]-C[n])),e=io(k),bk=((t+1.4)%2.9)<.12?.12:1,d=donde[n];
 D.terraza.visible=d=='t';D.sala.visible=d=='s';D.dunas.visible=d=='d';D.belen.visible=d=='b';D.reg.visible=n==4;D.jerL.visible=D.cruce.visible=n==6;D.antS.forEach(g=>g.visible=n==1);
 U.ship.value=U.lampI.value=0;cLight.intensity=0;U.t.value=t+4;U.ct.value=t*1.1+12;cam.up.set(0,1,0);cam.setViewOffset(W,H,0,OY[n],W,H);let ex=1.3,ray=0;
 for(const g of[...D.mont,...D.pie,...D.magK,...D.magP,...D.corte,...D.dorm,...D.toldos,D.herodes,D.brasero,D.fuB,D.fuC,D.brB,D.lena,D.haz,D.halo,D.hazE,D.polE,D.halN,D.arena,D.est])g.visible=false;
 D.luzN.intensity=D.luB.intensity=0;D.frente.visible=D.techo.visible=true;for(const g of[...D.pie,...D.magP,...D.corte,D.herodes]){hold(g,0);g.rotation.set(0,0,0)}D.trono.visible=true;D.halo.scale.setScalar(1);
 {const a=d=='s'||d=='t'?11:n==6?22:15,c=key.shadow.camera;if(c.right!=a||c.top!=a){Object.assign(c,{left:-a,right:a,top:a,bottom:-a});c.updateProjectionMatrix()}}
 const foco=(x,z)=>{key.target.position.set(x,0,z);key.position.add(new V3(x,0,z))};key.target.position.set(0,0,0);
 const luz=(x,y,z,i)=>{cLight.position.set(x,y,z);cLight.intensity=i},th=d=='d'?thD:d=='b'?thB:()=>0,at=(x,z,o)=>setC({p:new V3(x,(o.y??th(x,z))+(o.dy||0),z),blink:bk,...o});
 const noche=(q=1)=>{mood('noche',{sun:[.0,.5,-.86]});light('#7088c8','#2a2a3a',.85*q,'#b9caff',1.75*q,new V3(5,13,-13),'#93a6dc',.55*q,new V3(-7,7,14))};
 const star=(x,y,k=1)=>{D.est.visible=k>0;D.est.position.copy(cam.position).add(new V3(x,y,-1).normalize().multiplyScalar(300));D.est.material.uniforms.k.value=k};
 const cam1=(i,x,z,ry,f,m=1)=>{const g=D.mont[i];g.visible=true;g.position.set(x,th(x,z)-.04+.05*m*Math.abs(Math.sin(f)),z);g.rotation.set(.02*m*Math.sin(f*2),ry,.025*m*Math.sin(f));g.userData.go(f,m);return g};
 const pon=(g,x,z,r=0,y=0)=>{g.visible=true;g.position.set(x,th(x,z)+y,z);g.rotation.set(0,r,0);return g};
 const fuego=(f,x,y,z,I,li)=>{f.visible=true;f.position.set(x,y,z);f.userData.tick(t,I);D.luB.position.set(x,y+.9,z+.2);D.luB.intensity=li*(1+.12*nz(t*4,2));D.brB.visible=true;D.brB.position.set(x,y+.3,z);D.brB.material.uniforms.k.value=.45*(1+.1*nz(t*5,1))};
 const antor=(a,q=1)=>a.forEach(g=>g.userData.tick(t));
 if(n==0||n==8){const fin=n==8,tt=fin?t-DUR:t;                                   // la terraza: Herodes mira un camino vacío
  mood('atardecer',{sun:[-.20,.075,-.97]});U.day.value=.80;light('#8f9cd0','#5a4650',1.15,'#ffb27a',2.9,new V3(-9,10,-16),'#c8b4d8',1.1,new V3(7,8,14));antor(D.antP);
  pon(D.herodes,.98,-2.9,P-.12+.10*Math.sin(tt*.7));D.herodes.rotation.z=.012*Math.sin(tt*1.4);senala(D.herodes,0,0);
  at(-.56,.35,{ry:.30+.10*Math.sin(tt*1.5),s:1.0,aL:.25,aR:.65+.3*Math.sin(tt*2.5),rz:.015*Math.sin(tt*1.8)});luz(.1,2.3,4.6,5.2);
  if(!fin){const g=io(cl((s-.5)/(C[1]-.5)));cam.fov=mix(44,40,g);cam.position.copy(lk(c0,[-.25,3.5,8.6],g));cam.lookAt(...lk(l0,[.35,.9,-7],g))}else{const g=io(cl(s/(DUR-C[8]-.1)));cam.fov=mix(41,44,g);cam.position.copy(lk([-.3,3.0,8.9],c0,g));cam.lookAt(...lk([.3,1.2,-7],l0,g))}ex=1.12;ray=.5}
 else if(n==1){mood('noche');light('#a08a80','#3a2420',.75,'#ffcf9a',1.9,new V3(4,9,10),'#7a86c0',.5,new V3(-7,6,10));antor(D.antS);  // el rey se levanta del trono
  const r=io(cl((t-F('l2',.42))/(L.l2.dur*.30))),b=sm(F('l2',.72),F('l2',.92),t);D.herodes.visible=true;D.herodes.position.set(.05,mix(.42,.52,r)-.35*(1-r),mix(-4.75,-4.15,r));D.herodes.rotation.set(.05*(1-r),.12-.5*b,.02*Math.sin(t*9)*b);hold(D.herodes,.55*(1-r)+.2);
  [[-1.55,-3.0,.9],[1.62,-3.1,-.95],[-1.95,-1.0,.75],[2.05,-1.2,-.8]].forEach(([x,z,ry],i)=>{const g=pon(D.corte[i],x,z,ry+(i%2?-1:1)*.9*r);g.rotation.z=.012*Math.sin(t*1.6+i*2);hold(g,.7*r)});
  at(-.55,.75,{ry:mix(P-.5,.35,sm(F('l2',.55),F('l2',.72),t)),s:1.0,aL:.2+.7*r,aR:.2+.7*r,dy:.12*Math.sin(P*cl((t-F('l2',.46))/.32))});luz(.1,2.3,4.4,3.2);
  cam.fov=mix(50,43,e);cam.position.copy(lk([1.3,2.6,8.6],[-.2,1.9,7.0],e));cam.lookAt(mix(.05,.0,e),mix(2.1,1.75,e),-4);ex=1.22}
 else if(n==2){mood('noche');light('#5a62a0','#1c1620',.55,'#8fa2e0',.8,new V3(-5,9,8),'#6a70b0',.35,new V3(7,6,10));D.trono.visible=false;// el trato en secreto
  pon(D.brasero,.10,-2.0);fuego(D.fuB,.10,.66,-2.0,.30,16);const h=sm(F('l3',.36),F('l3',.46),t),w=sm(F('l3',.70),F('l3',.80),t);
  pon(D.herodes,.95,-2.35,-1.05);hold(D.herodes,.35);senala(D.herodes,1,.85*h*(1-w),1.2);if(w>0)hold(D.herodes,.9*w);D.herodes.rotation.x=.07*w;
  [[0,-.95,-2.45,1.0],[1,-.42,-3.35,.45],[2,-1.55,-3.3,.85]].forEach(([i,x,z,r],j)=>{const g=pon(D.magP[i],x,z,r);hold(g,.6);g.rotation.x=.04+.05*sm(F('l3',.50)+j*.12,F('l3',.62)+j*.12,t)});
  const as=sm(.05,.18,k);at(mix(-1.35,-.66,as),.45,{ry:mix(P-.9,.45,sm(F('l3',.74),F('l3',.84),t)),s:.95,walk:t*13,st:.5*(as>0&&as<1?1:0),aL:.2,aR:.25+.4*w,rz:-.05*(1-w)});luz(-.2,2.2,3.8,3.8);
  cam.fov=mix(47,40,e);cam.position.copy(lk([-1.3,2.7,7.6],[.65,1.95,7.3],e));cam.lookAt(...lk([-.1,1.6,-2.4],[-.05,1.55,-2.4],e));ex=1.5}
 else if(n==3){noche(.95);mar();const a=io(cl((t-C[3])/(F('l4',.62)-C[3]))),b=sm(F('l4',.55),F('l4',.80),t);          // detrás de la estrella
  cam.fov=mix(50,46,e);cam.position.copy(lk([4.6,1.5,15.6],[1.6,2.7,12.2],e));cam.lookAt(...lk([.6,3.6,0],[-.05,3.2,-2],e));star(mix(-.02,-.13,a),mix(.40,.30,a),mix(.9,1.25,b));D.hazE.visible=true;D.hazE.material.uniforms.k.value=.20*b;D.polE.visible=true;D.polE.position.set(0,.2,-1);D.polE.userData.tick(t,1.0*b,.4);
  const f=t*4,m=1-sm(.80,.95,k);[[1,3.55,5.2-1.6*a,P+.22],[0,-1.75,6.8-2.4*a,P-.25],[3,-3.1,10.2-2.4*a,P-.2]].forEach(([i,x,z,r],j)=>cam1(i,x,z,r,f*m+j,m));[[0,1.05,2.5],[1,-.45,3.3],[3,2.5,3.6]].forEach(([i,x,z])=>{const g=D.magP[i];g.visible=true;walk(g,t*1.2*m,x,z-1.6*a,thB(x,z));g.rotation.y=P-x*.12});
  at(mix(1.5,.80,a),mix(7.0,3.3,a),{ry:mix(P+.1,-.30,sm(.72,.86,k)),s:.98,walk:t*13,st:.55*(1-sm(.60,.68,k)),aL:.3+.7*b,aR:.3+.7*b,dy:.10*Math.abs(Math.sin(t*8))*b*(1-sm(.93,1,k))});luz(1.2,2.7,mix(11.2,8.4,a),4.6);ex=1.4}
 else if(n==4){noche(.9);mar();D.techo.visible=true;D.halN.visible=true;D.halN.material.uniforms.k.value=.55;D.luzN.position.set(0,2.0,-3.6);D.luzN.intensity=9;rega([sm(.45,.6,k),1,1]); // desde la puerta
  const r=sm(.05,.42,k);[[0,-.86,-2.55,P-.35],[1,.90,-2.45,P+.35]].forEach(([i,x,z,ry],j)=>{const g=D.magK[i];g.visible=true;g.position.set(x,mix(.30,0,r),z);g.rotation.set(0,ry,0);g.userData.up.rotation.x=.20+.50*sm(.15,.5,k)-.12*sm(.6,.8,k)});
  [[2,-1.65,1.4,P-.35],[4,1.75,1.5,P+.35]].forEach(([i,x,z,ry])=>{const g=pon(D.magP[i],x,z,ry);hold(g,.8);g.rotation.x=.10*r});
  at(mix(-.72,-.64,e),.35,{ry:mix(P-.35,.55,sm(.62,.78,k)),s:.86,aL:.25+.3*r,aR:.25+.3*r});luz(.0,2.3,4.6,3.6);cam.fov=mix(45,38,e);cam.position.copy(lk([1.0,2.3,8.6],[.1,2.1,7.9],e));cam.lookAt(...lk([.0,1.9,-2],[-.02,1.5,-3.5],e));ex=1.3}
 else if(n==5){const X=70,Z=-14,a=sm(F('l6',.10),F('l6',.40),t);noche(.8);foco(X,Z);                          // el aviso en sueños: solo luz
  const o=.02*Math.sin(t*1.7);[[0,-1.25,.35,.35],[1,1.45,-.25,P-.35],[2,.15,-1.9,.1]].forEach(([i,x,z,r])=>{const g=pon(D.dorm[i],X+x,Z+z,r);g.userData.up.scale.set(1,1+o*(i%2?1:-1),1)});
  D.toldos.forEach((g,i)=>{g.visible=true;const x=X+(i?2.6:-2.7),z=Z-4.2-i*.5;g.position.set(x,thD(x,z)-.05,z);g.rotation.y=i?-.4:.4});[[1,3.7,-1.9,-2.0],[5,-3.6,-1.6,2.1]].forEach(([i,x,z,r])=>cam1(i,X+x,Z+z-5,r,0,0));D.mont[1].children.at(-1).visible=D.mont[5].children.at(-1).visible=false;
  pon(D.lena,X+.10,Z+1.05);fuego(D.fuC,X+.10,thD(X,Z+1)+.05,Z+1.05,.26*(1-.35*a),11*(1-.3*a));
  D.haz.visible=true;D.haz.position.set(X+.1,-.2,Z-3.2);D.haz.scale.set(.62,1,.62);D.haz.material.uniforms.k.value=.12*a*(1+.04*Math.sin(t*2));D.halo.visible=true;D.halo.position.set(X+.1,1.6,Z-3.6);D.halo.material.uniforms.k.value=.42*a;D.luzN.intensity=0;D.arena.visible=true;D.arena.position.set(X,0,Z);D.arena.userData.tick(t,.4+.9*a,.3);
  const g=sm(F('l6',.55),F('l6',.70),t);at(X-.95,Z+2.45,{ry:mix(P-.5,.40,g),s:.98,aL:.2+.5*a,aR:.2+.5*a,rx:-.12*a*(1-g)});luz(X-.4,2.5,Z+6.2,4.2+2*a);
  cam.fov=mix(48,43,e);cam.position.copy(lk([X+1.7,6.4,Z+9.6],[X-.2,4.9,Z+9.6],e));cam.lookAt(...lk([X,.7,Z-.6],[X+.05,1.2,Z-1],e));ex=1.35}
 else if(n==6){const X=70,q=cl(s/(C[7]-C[6])),alb=sm(0,.9,q);mood('amanecer',{sun:[.40,.05,-.91]});U.day.value=mix(.55,.85,alb);light('#8c9cd0','#6a4c40',1.2,'#ffb878',mix(2.0,3.6,alb),new V3(14,9,-15),'#a8b4e0',.9,new V3(-8,9,14));foco(X,-14); // el cruce
  const ruta=u=>{const Z=8-u;if(Z>-6)return[X,Z,P];const v=Math.min(1,(-6-Z)/12);return Z>-18?[X+5.5*v,Z,P-.43*sm(0,.25,v)]:[X+5.5+(-18-Z)*.205,Z,P-.20]};
  [0,1,2,3,4,5].forEach(j=>{const id=[0,1,2,3,5,6][j],u=26.5-j*4.1+5.0*q,[x,z,r]=ruta(u);cam1(id,x,z,r,t*4+j*1.7)});D.pie.slice(0,3).forEach((g,i)=>{const[x,z,r]=ruta(23.5-i*5.2+5*q);g.visible=true;walk(g,t*1.2+i,x+.95,z,thD(x+.95,z));g.rotation.y=r});
  D.jerL.position.set(56.5,.3,-46);D.jerL.scale.setScalar(1.35);const g=sm(.55,.72,q);at(X-1.0,4.6-1.0*q,{ry:mix(P+.25,.25,g),s:1.05,aL:.25+.5*g,aR:.25+.9*g,walk:t*13,st:.4*(1-sm(.45,.55,q))});luz(X-.5,2.6,8.8,5.0);
  cam.fov=mix(46,50,e);cam.position.copy(lk([X-.3,3.1,13.4],[X-.2,6.6,14.6],e));cam.lookAt(...lk([X-.3,2.0,-8],[X+.2,.9,-12],e));ex=1.12;ray=.7}
 else{const tt=s;mood('amanecer',{sun:[.06,.095,-.99]});light('#a8b4dc','#80563c',1.25,'#ffbe80',3.4,new V3(3,9,-18),'#ffd2b0',1.1,new V3(-7,8,15));  // la cresta de oro
  const v=.75,crest=x=>-10+.9*Math.sin(x*.13);[0,1,2,3,5,6].forEach((id,j)=>{const x=3.4-j*2.75+tt*v,z=crest(x);cam1(id,x,z,P/2-.08,tt*3.8+j*1.3)});D.pie.slice(0,2).forEach((g,i)=>{const x=-1.7+i*2.75+tt*v,z=crest(x)+.9;g.visible=true;walk(g,tt*1.1+i,x,z,thD(x,z));g.rotation.y=P/2});
  D.arena.visible=true;D.arena.position.set(0,.2,-4);D.arena.userData.tick(t,.5,.2);const x=-.95+.42*tt,g=sm(.45,.6,k);at(Math.min(x,.55),1.0,{ry:mix(P/2-.35,.25,g),s:1.0,walk:t*13,st:.55*(1-sm(.42,.5,k)),aL:.3+.5*g,aR:.3+.6*g+.2*Math.sin(t*6)*g});luz(.1,2.4,5.0,5.2);
  cam.fov=mix(42,48,e);cam.position.copy(lk([1.0,1.9,11.0],[-.5,3.0,15.2],e));cam.lookAt(...lk([.3,2.9,-8],[-.2,3.0,-8],e));ex=.92;ray=1.1}
 function mar(){D.maria.visible=D.nino.visible=true;D.maria.rotation.set(0,0,0);D.nino.position.set(-.02,1.42,-4.62);D.nino.rotation.set(0,.12,.10+.02*Math.sin(t*2));D.halN.position.set(0,1.5,-5.2)}
 function rega(q){D.oro.userData.t.rotation.x=-1.75*q[0];D.bri[0].material.uniforms.k.value=.45*q[0];D.bri[1].material.uniforms.k.value=.22*q[1];D.bri[2].material.uniforms.k.value=.26*q[2];D.humo.userData.tick(t,.06*q[1],.55);const m=D.mir.userData.t;m.position.set(0,.64,.02);m.rotation.z=0}
 if(n!=5)for(const i of[1,5])D.mont[i].children.at(-1).visible=true;
 finish(t,{ex,ray});title(t,'OTRO CAMINO','Mateo 2:3–12',Math.min(3,C[1]*.7));
}
