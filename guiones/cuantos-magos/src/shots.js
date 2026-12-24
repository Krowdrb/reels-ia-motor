// LOS PLANOS: ¿Cuántos magos había? (Mateo 2:1–11). Los tiempos cuelgan de las frases (L).
import {T,W,H,V3,cam,cl,sm,mix,U,sea,dove,boltG,setC,cLight,TL,nz,lk,io,light,mood,key,title,finish,hold,alza,walk} from './kit3d.js';
import * as D from './set.js';
dove.visible=boltG.visible=false;sea.visible=false;
const L=TL.L,E=i=>L[i].at+L[i].dur,F=(i,f)=>L[i].at+L[i].dur*f,P=Math.PI,{thD,thB}=D;export const DUR=TL.DUR;
const C=[0,E('l1')+.2,E('l2')+.22,E('l3')+.22,E('l4')+.42,E('l5')+.25,E('l6')+.28,E('l7')+.30,DUR],N=C.length-1;
export const OY=[215,262,205,330,268,215,250,215];const donde=['d','d','j','b','b','b','b','d'];
const c0=[.35,1.45,10.4],l0=[-.15,3.2,-6];
const senala=(g,q,k,al=1.18)=>{const[b,s]=g.userData.br[q];b.position.set(s*mix(.27,.34,k),mix(.98,al,k),mix(.06,.14,k));b.rotation.set(mix(-.35,-.3,k),0,mix(s*.22,s*1.45,k))};
export function shots(t){let n=0;while(n<N-1&&t>=C[n+1])n++;const s=t-C[n],k=cl(s/(C[n+1]-C[n])),e=io(k),bk=((t+1.4)%2.9)<.12?.12:1,d=donde[n];
 D.dunas.visible=d=='d';D.jeru.visible=d=='j';D.belen.visible=d=='b';D.reg.visible=n==5||n==6;sea.visible=false;U.ship.value=U.lampI.value=0;cLight.intensity=0;U.t.value=t+4;U.ct.value=t*1.1+12;cam.up.set(0,1,0);cam.setViewOffset(W,H,0,OY[n],W,H);let ex=1.3,ray=0;
 for(const g of[...D.mont,...D.pie,...D.magK,...D.magP,D.hazE,D.polE,D.halN,D.arena,...D.vec])g.visible=false;D.luzN.intensity=0;D.frente.visible=true;D.techo.visible=true;for(const g of[...D.pie,...D.magP,...D.vec]){hold(g,0);g.rotation.set(0,0,0)}
 {const a=n==5?6:d=='j'?16:15,c=key.shadow.camera;if(c.right!=a||c.top!=a){Object.assign(c,{left:-a,right:a,top:a,bottom:-a});c.updateProjectionMatrix()}}
 const foco=(x,z)=>{key.target.position.set(x,0,z);key.position.add(new V3(x,0,z))};key.target.position.set(0,0,0);
 const luz=(x,y,z,i)=>{cLight.position.set(x,y,z);cLight.intensity=i},th=d=='d'?thD:d=='b'?thB:()=>0,at=(x,z,o)=>setC({p:new V3(x,(o.y??th(x,z))+(o.dy||0),z),blink:bk,...o});
 const noche=(q=1)=>{mood('noche',{sun:[.0,.5,-.86]});light('#7088c8','#2a2a3a',.85*q,'#b9caff',1.75*q,new V3(5,13,-13),'#93a6dc',.55*q,new V3(-7,7,14))};
 /* estrella: posición relativa a la cámara, para que quede en el cielo */
 const star=(x,y,k=1,r=1,D0=300)=>{D.est.visible=k>0;D.est.position.copy(cam.position).add(new V3(x,y,-1).normalize().multiplyScalar(D0));D.est.scale.setScalar(1);D.est.material.uniforms.k.value=k};
 const cam1=(i,x,z,ry,f,y)=>{const g=D.mont[i];g.visible=true;g.position.set(x,(y??th(x,z))-.04+.05*Math.abs(Math.sin(f)),z);g.rotation.set(.02*Math.sin(f*2),ry,.025*Math.sin(f));g.userData.go(f,1);return g};
 if(n==0||n==7){const fin=n==7,tt=fin?t-DUR:t;noche(1.05);const v=.62,crest=x=>-10+.9*Math.sin(x*.13);
  [0,1,2,3,5,6,7,4].forEach((id,j)=>{const x=2.35-j*2.55-(j>2?.9:0)+tt*v,z=crest(x);cam1(id,x,z,P/2-.10,tt*3.6+j*1.3)});D.pie.forEach((g,i)=>{const x=-6.4-i*2.6+tt*v,z=crest(x)+.75;g.visible=true;walk(g,tt*1.1+i,x,z,thD(x,z));g.rotation.y=P/2});
  D.arena.visible=true;D.arena.position.set(0,.2,-4);D.arena.userData.tick(tt+40,.35,.10);at(-.36,1.2,{ry:.34+.10*Math.sin(tt*1.5),s:.98,aL:.25,aR:.7+.3*Math.sin(tt*2.5),rx:-.03});luz(-.6,2.3,4.8,5.0);
  const c1=[-2.6,2.7,16.4],l1=[-3.0,3.2,-8];if(!fin){const g=io(cl((s-.6)/(C[1]-.6)));cam.fov=mix(40,47,g);cam.position.copy(lk(c0,c1,g));cam.lookAt(...lk(l0,l1,g))}else{const g=io(cl(s/(DUR-C[7]-.1)));cam.fov=mix(45,40,g);cam.position.copy(lk([-1.8,2.3,13.2],c0,g));cam.lookAt(...lk([-2.4,2.9,-8],l0,g))}star(.12,.265,1.0);ex=1.5}
 else if(n==1){noche(1.0);const X=70,v=1.35,z0=5.2-s*v;[[2,.75,-3.4],[0,-1.5,-6.0],[1,1.3,-9.0],[3,-.9,-12.4],[5,1.0,-16],[6,-.6,-20]].forEach(([id,x,z],j)=>cam1(id,X+x,z0+z,P+.05*Math.sin(j*2),t*4.2+j*1.7));
  const g=cam1(4,X-.72,z0,P,t*4.2+.8),sw=.05*Math.abs(Math.sin(t*4.2+.8));D.pie.slice(0,2).forEach((q,i)=>{const x=X+1.75-.0+i*.7,z=z0-.8-i*3;q.visible=true;walk(q,t*1.3+i,x,z,thD(x,z));q.rotation.y=P});
  setC({p:new V3(X-.72,g.position.y+2.80,z0+.02),ry:.22+.08*Math.sin(t*2),s:.80,blink:bk,aL:.3,aR:.55+.35*Math.sin(t*4),rz:.03*Math.sin(t*4.2+.8),st:0});luz(X-.4,g.position.y+4.2,z0+4.2,5.4);D.arena.visible=true;D.arena.position.set(X,0,z0-5);D.arena.userData.tick(t,.45,.25);foco(X,z0-4);
  cam.fov=46;cam.position.set(X+mix(1.9,-.35,e),thD(X,z0+8)+mix(2.0,3.1,e),z0+mix(7.4,8.8,e));cam.lookAt(X+mix(-.15,.05,e),mix(2.7,2.75,e),z0-3);star(mix(-.04,.05,e),.34,1.0);ex=1.45}
 else if(n==2){mood('noche',{sun:[-.3,.5,-.8]});light('#7088c8','#3a2c26',.85,'#b9caff',1.5,new V3(-8,14,9),'#8fa2d4',.35,new V3(8,6,12));D.antJ.forEach(g=>g.userData.tick(t));const a=sm(F('l3',.40),F('l3',.60),t);
  const m=[D.magP[0],D.magP[1]];[[m[0],-.05,-3.6,.95],[m[1],-1.55,-4.6,.8]].forEach(([g,x,z,r],i)=>{g.visible=true;g.position.set(x,0,z);g.rotation.set(0,r,.012*Math.sin(t*1.5+i*2))});alza(m[0],0);senala(m[0],1,a,1.30);{const c=cam1(1,-2.5,-6.9,.75,0,0);c.userData.go(0,0)}
  D.vec.forEach((g,i)=>{g.visible=true;const[x,z,r]=[[1.45,-3.0,-1.25],[2.05,-4.3,-1.1],[1.15,-5.2,-.8]][i];g.position.set(x,0,z);g.rotation.set(0,r-(i==1?.7*sm(F('l3',.6),F('l3',.8),t):0),.012*Math.sin(t*1.7+i*2.2))});
  at(-1.02,-.9,{ry:mix(P-.7,.5,sm(.5,.64,k)),s:.98,aL:.2,aR:.2+.4*a});luz(-.4,2.8,3.4,2.0);cam.fov=mix(46,49,e);cam.position.copy(lk([1.5,2.2,8.2],[-.5,3.0,9.6],e));cam.lookAt(mix(-.15,.1,e),mix(2.5,3.1,e),-6);D.est.visible=false;ex=1.35}
 else if(n==3){noche(.95);const a=io(cl((t-C[3])/(F('l4',.80)-C[3]))),b=sm(F('l4',.74),F('l4',.95),t);D.cuarto.visible=true;D.maria.visible=true;D.nino.visible=true;mar();
  cam.fov=mix(47,50,e);cam.position.copy(lk([-1.6,2.3,15.8],[.3,2.0,14.4],e));cam.lookAt(...lk([-.2,3.6,-2],[0,4.7,-3],e));star(mix(-.19,0+(0-cam.position.x)*.05,a),mix(.37,.31,a),mix(.9,1.25,b));D.hazE.visible=true;D.hazE.material.uniforms.k.value=.20*b;D.polE.visible=true;D.polE.position.set(0,.2,-1);D.polE.userData.tick(t,1.0*b,.4);
  const f=t*4*(1-sm(.80,.95,k));[[0,1.55,7.6-1.4*a,P+.25],[2,-2.6,5.0-1.4*a,P-.3]].forEach(([i,x,z,r],j)=>{const c=cam1(i,x,z,r,f+j);if(k>.95)c.userData.go(0,0)});[[0,.55,4.2],[1,2.5,3.4],[2,-1.5,2.9]].forEach(([i,x,z],j)=>{const g=D.magP[i];g.visible=true;walk(g,t*1.2*(1-sm(.8,.95,k)),x,z-1.2*a,thB(x,z));g.rotation.y=P-x*.12});
  at(-.70,5.9,{ry:mix(P-.5,.55,sm(.80,.92,k)),rx:-.12*sm(.1,.3,k)*(1-sm(.78,.86,k)),s:.98,aL:.2+.6*b,aR:.2+.6*b});luz(-.6,2.6,9.8,4.2);ex=1.4}
 else if(n==4){noche(.8);mar();const w=io(cl(k/.72)),r=sm(F('l5',.60),F('l5',.86),t);D.techo.visible=false;D.halN.visible=true;D.halN.material.uniforms.k.value=.42;D.luzN.position.set(0,1.9,-4.1);D.luzN.intensity=5;
  [[0,-1.10,-2.65,P-.32],[1,1.12,-2.55,P+.32],[2,1.75,-3.9,P+1.1],[3,-1.95,-3.8,P-1.0]].forEach(([i,x,z,ry],j)=>{const g=D.magK[i],p=D.magP[j];g.visible=r>.5;p.visible=!g.visible;g.position.set(x,mix(.45,0,sm(.5,1,r)),z);g.rotation.set(0,ry,0);g.userData.up.rotation.x=.28+.45*sm(.6,1,r);p.position.set(x,-.75*sm(0,.5,r),z);p.rotation.set(.18*sm(0,.5,r),ry,0)});
  at(mix(-.55,-.62,w),mix(3.2,-1.45,w),{y:.03,ry:mix(P-.1,.55,sm(.70,.82,k)),s:.92,walk:t*13,st:.5*(1-sm(.62,.70,k)),aL:.3,aR:.3});luz(-.2,2.5,mix(6.6,2.2,w),3.8);
  cam.fov=mix(46,48,w);cam.position.copy(lk([.9,2.2,10.5],[.0,2.75,3.6],w));cam.lookAt(0,mix(1.9,1.35,w),-4.4);star(0,.4,0);ex=1.25;if(k>.45)D.frente.visible=cam.position.z>.9;}
 else if(n==5){noche(.75);mar();D.frente.visible=false;D.techo.visible=false;D.halN.visible=true;D.halN.material.uniforms.k.value=.32;D.luzN.position.set(0,2.0,-2.3);const q=[sm(F('l6',.40),F('l6',.54),t),sm(F('l6',.58),F('l6',.70),t),sm(F('l6',.80),F('l6',.92),t)];rega(q);D.luzN.intensity=2+2*(q[0]+q[1]+q[2]);
  D.magK.slice(0,1).forEach((g,j)=>{g.visible=true;g.position.set(j?1.72:-1.98,0,-2.9);g.rotation.set(0,j?P+1.15:P-1.15,0);g.userData.up.rotation.x=.45});
  at(1.12,-3.15,{y:.03,ry:-.45,rx:.04,s:.80,aL:.2+.35*q[1],aR:.2+.35*q[2],dy:.08*Math.sin(P*cl((t-F('l6',.44))/.35))});luz(.6,2.0,-.4,3.4);cam.fov=mix(44,46,e);cam.position.copy(lk([-.7,2.2,3.0],[.45,2.5,3.7],e));cam.lookAt(...lk([.02,.85,-3.4],[.10,.95,-3.5],e));star(0,.4,0);ex=1.25}
 else{noche(.8);mar();D.frente.visible=false;D.techo.visible=false;D.halN.visible=true;D.halN.material.uniforms.k.value=.34;rega([1,1,1]);D.luzN.position.set(0,2.0,-2.3);D.luzN.intensity=7;const w=io(cl((t-F('l7',.17))/(L.l7.dur*.70)));
  [[0,-1.98,-2.9,P-1.0],[1,2.15,-2.6,P+1.0],[2,-1.15,-.75,P-.35],[3,1.25,-.85,P+.35],[4,-2.35,.55,P-.4],[5,2.35,.35,P+.4]].forEach(([i,x,z,r])=>{const g=D.magK[i];g.visible=true;g.position.set(x,0,z);g.rotation.set(0,r,0);g.userData.up.rotation.x=.34+.03*Math.sin(t*1.3+i)});
  [[0,-2.75,-1.6,P-.8],[1,2.8,-1.5,P+.8],[2,-1.1,2.0,P-.15],[3,1.25,2.2,P+.2],[4,2.5,3.2,P+.3]].forEach(([i,x,z,r])=>{const g=D.magP[i];g.visible=true;g.position.set(x,0,z);g.rotation.set(0,r,.012*Math.sin(t*1.5+i*2));hold(g,.6)});
  const u=sm(.30,.52,k);at(mix(1.22,-.05,u),mix(-3.05,-1.35,u),{y:.03,ry:mix(-.45,.0,u)+.55*Math.sin(P*cl((k-.62)/.3)),s:mix(.80,.92,u),walk:t*13,st:.5*(u>0&&u<1?1:0),aL:.2+.3*w,aR:.2+.3*w,rx:0});luz(mix(.6,.0,u),2.3,mix(-.4,1.6,u),4.0);
  cam.fov=mix(44,51,w);cam.position.copy(lk([.45,2.5,3.7],[0,5.2,10.4],w));cam.lookAt(...lk([.04,.95,-3.5],[0,1.25,-1.6],w));star(0,.4,0);ex=1.3}
 function mar(){D.maria.visible=D.nino.visible=true;D.maria.rotation.set(0,0,0);D.nino.position.set(-.02,1.42,-4.62);D.nino.rotation.set(0,.12,.10+.02*Math.sin(t*2));D.halN.position.set(0,1.5,-5.2)}
 function rega(q){D.reg.visible=true;D.oro.userData.t.rotation.x=-1.75*q[0];D.bri[0].material.uniforms.k.value=.55*q[0];D.bri[1].material.uniforms.k.value=.32*q[1];D.bri[2].material.uniforms.k.value=.40*q[2];D.humo.userData.tick(t,.075*q[1],.55);const m=D.mir.userData.t;m.position.set(.30*q[2],.64+.18*Math.sin(P*q[2])-.58*q[2]*q[2],.02+.05*q[2]);m.rotation.z=-1.2*q[2]}
 finish(t,{ex,ray});title(t,'¿CUÁNTOS MAGOS?','Mateo 2:1–12',Math.min(3,C[1]*.6));
}
