// LOS PLANOS: cuarenta años de maná (Éxodo 16). Los tiempos cuelgan de las frases (L); nunca de segundos fijos.
import {T,W,H,V3,cam,cl,sm,mix,U,sea,dove,boltG,setC,cLight,walk,TL,nz,lk,io,light,mood,hemi,key,fill,title,finish} from './kit3d.js';
import * as D from './set.js';
sea.visible=dove.visible=boltG.visible=false;
const L=TL.L,E=i=>L[i].at+L[i].dur,F=(i,f)=>L[i].at+L[i].dur*f,P=Math.PI,Y=D.th;export const DUR=TL.DUR;
const C=[0,E('l1')+.2,E('l2')+.3,E('l3')+.25,E('l4')+.25,E('l5')+.25,E('l6')+.45,E('l7')+.3,E('l8')+.4,DUR];
export const OY=[200,215,190,190,190,200,190,150,200];const sets=[D.campo,D.campo,D.campo,D.campo,D.campo,D.tienda,D.campo,D.desierto,D.campo];
const SOL=[.30,.12,-.94],lc=(a,b,k)=>'#'+new T.Color(a).lerp(new T.Color(b),k).getHexString();
const alba=()=>{mood('amanecer',{sun:SOL});light('#b4c4e8','#80604c',1.35,'#ffc690',3.9,new V3(16,13,-24),'#ffe0c0',1.2,new V3(-9,8,16))};
const c0=[1.9,1.85,9.0],l0=[-.10,1.2,0];
export function shots(t){let n=0;while(n<8&&t>=C[n+1])n++;const s=t-C[n],k=cl(s/(C[n+1]-C[n])),e=io(k),bk=((t+1.4)%2.8)<.12?.12:1;
 const cur=sets[n];for(const g of[D.campo,D.tienda,D.desierto])g.visible=g===cur;cLight.intensity=0;U.t.value=t+4;U.ct.value=t*1.4+3;U.ship.value=0;cam.up.set(0,1,0);{const a=n==7?44:13,c=key.shadow.camera;if(c.right!=a){Object.assign(c,{left:-a,right:a,top:n==7?40:10,bottom:n==7?-40:-8,far:n==7?140:80});c.updateProjectionMatrix()}}cam.setViewOffset(W,H,0,OY[n],W,H);let ex=1,ray=0;
 const at=(x,z,o)=>setC({p:new V3(x,Y(x,z)+(o.dy||0),z),blink:bk,...o});const luz=(x,y,z,i)=>{cLight.position.set(x,y,z);cLight.intensity=i};
 if(cur===D.campo){[...D.gente,...D.agach,...D.cestos,...D.vacios,...D.niebla].forEach(g=>g.visible=false);D.polvo.visible=D.pieza.visible=D.multitud.visible=D.cesto2.visible=D.lleno2.visible=D.cesto.visible=D.lleno.visible=false;D.mana.visible=n!=1;D.mana.count=D.NM;D.luces.forEach(g=>g.visible=n==6)}
 if(n==0||n==8){alba();const fin=n==8,a=fin?sm(F('l9',.0),F('l9',.95),t):1;D.mana.count=Math.max(1,Math.floor(D.NM*(fin?Math.pow(a,1.5):1)));D.pon(D.cesto,D.lleno,1.02,1.35,fin?sm(.35,1,a):1);
  if(fin){U.day.value=mix(.45,1,a);hemi.intensity*=mix(.75,1,a);key.intensity*=mix(.25,1,a);D.niebla.forEach((m,i)=>{m.position.y=a*1.6;m.userData.tick(t,.75*(1-a))})}
  const wv=fin?sm(.55,.9,k):1;at(-.55,1.35,{ry:mix(fin?.55:.24,.24,wv),s:1.12,aL:.25+(fin?.7*sm(.3,.5,k)*(1-wv):0),aR:.35+.45*wv+.18*wv*Math.sin((fin?t-DUR:t)*5),rz:.02*Math.sin((fin?t-DUR:t)*2),blink:bk});luz(1.0,2.3,4.6,5.5);
  if(!fin){D.multitud.visible=true;const q=io(cl((s-.2)/(C[1]-.2)));cam.fov=mix(42,50,q);cam.position.copy(lk(c0,[4.2,5.4,16.5],q));cam.lookAt(...lk(l0,[-.2,2.9,-7],q))}
  else{D.multitud.visible=true;const q=io(cl(s/(DUR-C[8]-.12)));cam.fov=mix(44,42,q);cam.position.copy(lk([-2.4,1.6,11.2],c0,q));cam.lookAt(...lk([.1,1.5,0],l0,q))}ex=.86;ray=.7}
 else if(n==1){mood('nublado',{sun:[-.5,.24,-.8]});U.gray.value=.35;light('#c4bcb4','#7a5c48',1.05,'#ffd6ac',2.6,new V3(-16,12,-14),'#e8c8a4',.9,new V3(10,8,14));D.polvo.visible=true;D.polvo.userData.tick(t,.5,.35);D.polvo.position.x=-6+((t*2.2)%9);
  [[-1.75,-.9,.7],[-3.0,-2.2,.3],[2.6,-2.6,-.6]].forEach(([x,z,r],i)=>{const g=D.agach[i];g.visible=true;g.position.set(x,Y(x,z)-.03,z);g.rotation.set(0,r+P*(i==1?.8:0),0);g.userData.up.rotation.x=.50+.05*Math.sin(t*1.1+i)});
  [[.62,1.5,0],[-2.3,1.1,1],[2.3,-.4,0]].forEach(([x,z,q],i)=>{const g=D.vacios[i];g.visible=true;const caer=i==0?sm(.55,.72,k):q;g.position.set(x,Y(x,z)+.28*caer,z);g.rotation.set(0,.4+i,caer*1.45)});
  at(1.45,1.3,{ry:-.55+.45*sm(.5,.7,k),s:1.05,aL:.4+.5*sm(.3,.5,k)*(1-sm(.6,.8,k)),aR:.1,rx:.20*sm(.15,.4,k)*(1-sm(.5,.65,k)),blink:k>.75?.5:bk});luz(2.6,2.3,4.6,3.5);
  cam.fov=46;cam.position.copy(lk([-1.2,1.5,11.2],[1.6,1.8,11.8],e));cam.lookAt(mix(.1,.15,e),mix(1.5,1.75,e),-1.5);ex=.92}
 else if(n==2){alba();const a=sm(.30,.95,k);U.day.value=mix(.5,1,a);hemi.intensity*=mix(.8,1,a);key.intensity*=mix(.3,1,a);D.mana.count=Math.max(1,Math.floor(D.NM*Math.pow(sm(.38,.92,k),1.3)));D.niebla.forEach((m,i)=>{m.position.y=2.2*sm(.15,.85,k);m.userData.tick(t,mix(1.25,0,sm(.25,.88,k)))});
  at(.6,1.9,{ry:mix(P-.5,.2,sm(.62,.80,k)),s:1.1,aL:.2+1.0*sm(.55,.68,k)*(1+.12*Math.sin(t*9)),aR:.2+1.0*sm(.55,.68,k)*(1+.12*Math.sin(t*9+1)),dy:.16*Math.abs(Math.sin(cl((k-.62)/.3)*P*2))});luz(2.2,2.4,5,5);
  cam.fov=48;cam.position.copy(lk([-1.0,1.7,10.6],[1.1,3.4,12.4],e));cam.lookAt(mix(0,.2,e),mix(1.4,1.35,e),-3);ex=.88;ray=.8}
 else if(n==3){alba();const xz=[[-1.55,-.35,1.0],[1.75,-.75,-1.0],[.15,-2.0,0]];xz.forEach(([x,z,r],i)=>{const g=D.agach[i];g.visible=true;g.position.set(x,Y(x,z)-.03,z);g.rotation.set(0,r,0);g.userData.up.rotation.x=mix(.62,.34,sm(.30,.55,k-.05*i))+.02*Math.sin(t*2+i)});
  const up=sm(.42,.62,k);at(.1,1.0,{ry:.05+.12*Math.sin(t*1.6)*(1-up),s:.98,aL:.2,aR:.2+1.25*up,rx:.22*(1-up),dy:.05*up});D.pieza.visible=true;D.pieza.position.set(.1+mix(.75,1.02,up),Y(.1,1)+mix(.12,1.12,up),1.25);D.pieza.rotation.y=t;luz(.9,2.0,3.8,5.5);
  cam.fov=42;cam.position.copy(lk([-1.6,2.8,9.6],[1.0,1.9,8.8],e));cam.lookAt(mix(0,.2,e),mix(.75,1.05,e),-.2);ex=.88}
 else if(n==4){mood('dia',{sun:[-.55,.50,.60]});light('#b4cbe8','#a8784c',1.15,'#ffe2b8',4.2,new V3(-18,22,16),'#ffe0bc',.4,new V3(14,8,6));D.multitud.visible=true;const pz=[[-3.4,-1.2,1.5,1],[2.8,-2.2,-1.4,1],[-1.2,-3.6,1.3,1],[-2.3,.7,1.6,1],[4.6,-4.4,-1.5,1]];
  D.gente.forEach((g,i)=>{g.visible=true;const[x0,z,r]=pz[i],x=x0+Math.sign(r)*(s*.62);walk(g,t+i*.7,x,z,Y(x,z)-.02);g.rotation.y=r;const c=D.cestos[i];c.visible=true;const h=g.scale.x;c.position.set(x+Math.sign(r)*.36*h,Y(x,z)+.80*h,z+.10);c.rotation.set(0,0,g.rotation.z)});
  const cx=mix(1.7,.55,k),cz=1.7;at(cx,cz,{ry:-.65+.55*sm(.6,.75,k),s:1.0,walk:t*13,st:.55*(1-sm(.62,.72,k)),aL:.6+.2*Math.sin(t*8),aR:.6+.2*Math.sin(t*8+1),dy:.05*Math.abs(Math.sin(t*9))*(1-sm(.62,.72,k))});D.pon(D.cesto,D.lleno,cx-1.05,cz+.45,.75);luz(cx+1,2.4,5,2);
  cam.fov=48;cam.position.copy(lk([3.2,2.3,11.2],[-1.0,2.9,12.6],e));cam.lookAt(mix(.5,-.1,e),mix(1.5,1.8,e),-2.5);ex=.78}
 else if(n==5){const d=sm(.44,.66,k);mood(k<.52?'noche':'amanecer',k<.52?{sun:[-.2,.5,-.8]}:{sun:[-.45,.12,-.88]});U.day.value=k<.52?1:mix(.4,.95,sm(.52,.8,k));light(lc('#5a70a8','#b9a6b0',d),lc('#2a1c1a','#6b4630',d),mix(.55,1.05,d),lc('#a9bcf0','#ffc48c',d),mix(1.0,3.0,d),new V3(mix(-9,8,d),14,mix(12,15,d)),lc('#7f95cc','#ffd0a0',d),mix(.3,.7,d),new V3(9,6,12));
  D.lampT.intensity=mix(8,2.2,d)*(1+.08*nz(t*3,1));D.llama.material.uniforms.k.value=mix(1.4,.5,d);const ab=io(cl((k-.60)/.14));D.tapa.position.set(.46*ab,1.075+.20*Math.sin(ab*P)-.98*ab*ab,.35+.42*ab);D.tapa.rotation.set(.0,0,-.12*Math.sin(ab*P));D.tapa.visible=true;
  D.gusanos.forEach((g,i)=>{const o=sm(.68+.035*i,.88+.03*i,k),a=i*1.31+.35;g.visible=o>.01;g.children.forEach((b,j)=>{const u=o*.66-j*.030,w=.028*Math.sin(t*7+i*2+j*.9);let r,y;if(u<.24){r=.05+u*.75;y=.95+u*.5}else{const v=u-.24;r=.23+.10*Math.min(1,v*5);y=1.07-v*1.5}b.position.set(Math.cos(a)*r-Math.sin(a)*w,.04+y,.35+Math.sin(a)*r+Math.cos(a)*w)})});
  const sus=sm(.74,.80,k);setC({p:new V3(mix(1.0,1.10,sus),.05+.22*Math.sin(sus*P),1.0),ry:mix(-.75,-.45,sus)+.05*Math.sin(t*1.3),s:1.0,aL:.2+1.1*sus,aR:.15+1.2*sus,rx:.12*sm(.6,.72,k)*(1-sus),rz:-.10*sus,blink:k<.42?mix(1,.12,sm(.18,.3,k)):bk});luz(1.9,2.0,3.6,3.4);
  cam.fov=42;cam.position.copy(lk([-.9,1.55,9.0],[.3,1.85,7.3],e));cam.lookAt(mix(.25,.48,e),mix(1.35,1.05,e),.2);ex=mix(2.0,1.12,d)}
 else if(n==6){mood('atardecer',{sun:[-.42,.085,-.90]});light('#a9a4cc','#7a5444',1.25,'#ffb478',3.6,new V3(-15,12,-22),'#ffc696',1.4,new V3(9,8,15));D.luces.forEach((g,i)=>g.material.uniforms.k.value=.9*sm(.25+.4*((i*7)%10)/10,.4+.4*((i*7)%10)/10,k));D.mana.visible=false;
  [[-2.6,-2.2],[2.9,-3.2],[-.6,-5.0]].forEach(([x,z],i)=>{const g=D.gente[[0,1,4][i]],Z=z-s*.55;g.visible=true;walk(g,t+i*.6,x,Z,Y(x,Z)-.02);g.rotation.y=P-(x>0?-.1:.1);for(const q of[0,1]){const c=D.cestos[i*2+q];if(!c)continue;c.visible=true;c.position.set(x+(q?.44:-.44),Y(x,Z)+.62,Z+.05)}});
  D.pon(D.cesto,D.lleno,-1.32,1.9,1);const p2=io(cl((k-.24)/.2));D.cesto2.visible=D.lleno2.visible=true;D.pon(D.cesto2,D.lleno2,1.32,1.9,1);const cy=1.4*(1-p2)*(1-p2);D.cesto2.position.y+=cy;D.lleno2.position.y+=cy;D.cesto2.scale.setScalar(1.25*sm(.2,.3,k)+.001);D.lleno2.scale.setScalar(sm(.2,.3,k)+.001);
  const des=sm(.62,.8,k);at(0,1.75,{ry:.06*Math.sin(t*2),s:1.08,aL:.55+.6*sm(.28,.4,k)*(1-des),aR:.55+.6*sm(.28,.4,k)*(1-des),dy:.12*Math.abs(Math.sin(t*7))*sm(.3,.36,k)*(1-sm(.5,.58,k))-.07*des,blink:des>.5?.12:bk});luz(.6,2.3,5,5.5);
  cam.fov=45;cam.position.copy(lk([-1.2,1.9,10.4],[.7,2.6,12.4],e));cam.lookAt(mix(0,.05,e),mix(1.35,1.9,e),-2);ex=.92;ray=.7}
 else{mood('amanecer',{sun:[.42,mix(.05,.13,k),-.95]});U.day.value=mix(.7,1,k);light('#b0bfe4','#80604c',1.3,'#ffc088',3.8,new V3(22,18,-26),'#ffcf9f',1.3,new V3(-10,9,16));const q=new T.Object3D(),tot=70;
  D.marcha.forEach((g,j)=>g.children.forEach(m=>{const bm=m.userData.b??=(()=>{const a=new T.Matrix4();m.getMatrixAt(0,a);return a.clone()})();const M4=new T.Matrix4();for(let i=0;i<tot;i++){const u=((i+j*.37+((i*37)%11)*.05)/tot+t*.010)%1,[x,z]=D.ruta(u),lat=((i*53+j*29)%17)/17*3.4-1.7,Z=z+lat;q.position.set(x+((i*31)%7)*.12,D.tm(x,Z)-.03+.04*Math.abs(Math.sin(t*6+i)),Z);q.rotation.set(0,P/2+.3,.03*Math.sin(t*6+i));q.updateMatrix();m.setMatrixAt(i,M4.multiplyMatrices(q.matrix,bm))}m.instanceMatrix.needsUpdate=true}));
  const[nx,nzz]=[1.5,-56];D.nube.position.set(nx-9,D.tm(nx-9,nzz)-1,nzz);D.nubeB.position.set(nx-9,D.tm(nx-9,nzz)+11,nzz);D.nube.material.uniforms.k.value=.34*(1+.05*nz(t,3))*mix(.7,1.2,e);D.nubeB.material.uniforms.k.value=.5*mix(.7,1.2,e);
  const rx=.9,rz=7.0,ry=5.0;D.roca.position.set(rx,ry-.80,rz);setC({p:new V3(rx,ry+.02,rz+.35),ry:mix(P-.35,P+.05,sm(0,.5,k))-(P-.25)*sm(.70,.86,k),s:1.15,aL:.2+.35*sm(.8,.95,k),aR:.2,blink:bk,rz:.02*nz(t,1)});luz(rx+1.4,ry+2,rz+3.6,5);
  cam.fov=48;cam.position.copy(lk([-.6,ry+3.0,rz+10.6],[1.2,ry+5.0,rz+12.6],e));cam.lookAt(mix(.6,.3,e),mix(ry+.2,ry-.2,e),rz-6);ex=.86;ray=1}
 finish(t,{ex,ray});title(t,'EL MANÁ','Éxodo 16',Math.min(3,C[1]*.72));
}
