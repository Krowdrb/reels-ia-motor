// LOS PLANOS: ¿cuánto tiempo estuvo Noé en el arca? (Génesis 7–8). Cada plano fija ambiente, Clawd, acción y cámara.
import {T,W,H,V3,S,cam,cl,sm,mix,rnd,seed,hgt,U,sea,wood,stone,M,nb,fb,terrain,mixc,TIERRA,clawd,setC,cLight,fig,sheep,walk,palm,torch,house,dove,wings,hemi,key,fill,boltG,mBolt,mkBolt,TL,nz,lk,io,wing,bez,fly,light,mood,title,finish} from './kit3d.js';
import {ark,WX,WY,wh2,zf,mGl,noe,farol,lamp,lampIn,lampOut,DX,pd,hole,ramp,doorL} from './arca.js';
// monte Ararat
const th=(x,z)=>{const d=Math.sqrt((x/14.5)**2+(z/7.5)**2),rr=Math.hypot(x,z);let h=-1.5-15*sm(.85,3.3,d);h+=(fb(x*.17+9,z*.17)-.5)*9*sm(.95,1.9,d)+(fb(x*.8,z*.8)-.5)*.9*sm(.6,1.1,d);
 const rg=1-Math.abs(2*fb(x*.013+4,z*.013+2)-1);return Math.max(h,-24+46*Math.pow(rg,2.2)*sm(55,130,rr)*(z<20?1:.35)+(fb(x*.09,z*.09)-.5)*8*sm(50,80,rr))};
const mount=[terrain(th,(k,sl,y)=>{const g=sm(.70,.86,sl)*sm(.40,.56,k+.12)*sm(-8.2,-6,y)*.9,w=mix(.45,1,sm(-9,-7.2,y));return mixc([mix(.20,.36,k),mix(.150,.27,k),mix(.115,.20,k)],[mix(.115,.20,k),mix(.150,.225,k),.052],g).map(v=>v*w)},{n:210,size:74}),
 terrain((x,z)=>th(x,z)-.8,(k,sl,y)=>TIERRA.pradera(k,sl).map(v=>v*mix(.45,1,sm(-9,-7.2,y))),{n:170,size:760,cz:-120,shadow:false})];
// los que salen
const people=[];const put=(g,x,z,ry)=>{g.position.set(x,th(x,z)-.03,z);g.rotation.y=ry;people.push(g)};
put(fig({h:1.5,staff:true}),5.2,6.5,2.75);put(fig({h:1.35,c1:'#55636f',c2:'#c9b59a'}),3.85,6.8,2.95);put(sheep(1.35),2.6,6.0,2.6);put(sheep(1.2),1.3,6.9,.5);put(sheep(1.2),10.7,4.6,2.2);
const B1=mkBolt(new V3(-150,100,-95),77),B2=mkBolt(new V3(-110,95,-120),4243);
const box2=new T.Mesh(new T.BoxGeometry(1.1,.1,.62),M({color:'#5d3820'}));S.add(box2);const leaf=dove.children.slice(7,14);
const L=TL.L,E=i=>L[i].at+L[i].dur,DU=TL.DUR;const CU=[0,E('l1')+.18,E('l2')+.27,E('l3')+.30,E('l4')+.27,E('l5')+.38,DU];
const FL=[[.0,.7],[2.35,.6]];const flashAt=t=>{let f=0;for(const[b,d]of FL){const u=(t-b)/d;if(u>=0&&u<1){const p=u<.05?.55+u*9:Math.pow(1-u,1.5);f=Math.max(f,p*(.64+.36*Math.cos(u*34)))}}return f};
const SUN1=[-.80,.10,-.52];
export const DUR=DU;
export function shots(t){let n=0;while(n<5&&t>=CU[n+1])n++;const k=cl((t-CU[n])/(CU[n+1]-CU[n])),s=t-CU[n];const storm=n==0,f=storm?flashAt(t):0;
 const A=[1,.42,.30,.17,.12,.12][n],tw=n==1?20+s*2.2:t+4.2;
 U.t.value=tw;U.ct.value=n==1?60+s*46:tw;U.A.value=A;U.wl.value=n>=4?-9:0;U.ship.value=n<4?1:0;
 mood(['tormenta','nublado','nublado','amanecer','dia','dia'][n],{flash:f,rainbow:n==5?sm(.1,1.3,s):0});if(n==2)U.blue.value=0;if(n==4)U.blue.value=.80;
 if(n==1){let day;const c=s/(CU[2]-CU[1])*3.0,a=(c%1)*Math.PI;day=.16+.95*Math.pow(Math.sin(a),.8);U.sun.value.set(-Math.cos(a)*.9,.06+Math.sin(a)*.55,-.62).normalize();U.day.value=day;light('#a9bdd6','#33424e',1.3*day,'#ffe2bd',3.4*day,U.sun.value.clone().multiplyScalar(40),'#cfdcf0',.9*day,new V3(6,14,16))}
 if(n==2)light('#8fa3c2','#3a3034',.85,'#ffcfa0',1.0,new V3(12,12,22),'#b9c8e6',.7,new V3(10,8,16));
 mount.forEach(m=>m.visible=n>=4);
 if(n>=4){ark.position.set(0,.05,0);ark.rotation.set(.012,0,-.022)}else{const hb=hgt(9,0,tw,A,2),hs=hgt(-9,0,tw,A,2),zp=hgt(0,3,tw,A,3),zm=hgt(0,-3,tw,A,3);ark.position.set(0,(hb+hs+hgt(0,0,tw,A,2))/3*.85+.15,0);ark.rotation.set((zm-zp)/6*-.8,0,(hb-hs)/18*.85)}
 U.arkY.value=ark.position.y;ark.updateMatrixWorld(true);const M4=ark.matrixWorld,W3=(x,y,z)=>new V3(x,y,z).applyMatrix4(M4);
 const fk=1+.10*nz(t*3,2),li=[1,.5,.8,.13,.1,.08][n];lamp.intensity=9*li*fk;lampIn.intensity=(n==2?.7:2.2)*fk;lampOut.intensity=4*li*fk;farol.rotation.z=.16*Math.sin(t*2.1);noe.position.y=WY-.06+.008*Math.sin(t*2.2);noe.rotation.z=.012*Math.sin(t*1.3);noe.visible=n<4;
 lamp.getWorldPosition(U.lamp.value);U.lamp.value.z+=.5;U.lampI.value=li*fk;{const g=Math.max(.25,li);mGl.color.setRGB(2.4*g,1.05*g,.32*g)}
 const tA=L.l5.at+L.l5.dur*.70,ox=n<4?0:n>4?1:cl((t-tA)/.55),op=ox<1?1-Math.pow(1-ox,2)*Math.abs(Math.cos(ox*4.2)):1;hole.visible=n>=4;pd.visible=n<4;ramp.visible=n>=4;{const an=mix(-Math.PI/2+.10,.36,op),ln=mix(2.0,4.4,op);ramp.scale.z=ln/4.4;ramp.rotation.x=an;ramp.position.set(DX,-.02-Math.sin(an)*ln/2,1.80+Math.cos(an)*ln/2)}doorL.intensity=n>=4?(n==4?16-9*cl((t-tA-.5)/1):5)*op:0;hole.material.color.setRGB(1.5*mix(1,3,n==4?op*(1-cl((t-tA-.5)/1)):0),.62*mix(1,3,n==4?op*(1-cl((t-tA-.5)/1)):0),.17*2);
 boltG.visible=f>.06;B1.visible=t<1.5;B2.visible=t>1.5;mBolt.color.setRGB(9*f+1,11*f+1,16*f+2);
 dove.visible=n==2||n==3;for(const o of leaf)o.visible=n==3;cLight.intensity=0;dove.scale.setScalar(1.3);const bk=(t%2.7)<.12?.12:1;clawd.visible=true;
 let ex=1,rain=0,ray=0;
 if(n==0){const e=io(cl((t-.75)/3.2)),P=W3(5.3,5.58,0);setC({p:P,ry:.98+.05*nz(t,2),s:1.3,aL:.55+.35*Math.sin(t*9),aR:.5+.3*Math.sin(t*8+1),blink:f>.5?1.15:bk,rz:ark.rotation.z+.05*nz(t*2,3)});
  cLight.position.copy(P).add(new V3(1.5,1.25,1.2));cLight.intensity=mix(7,3,e);
  cam.fov=mix(47,50,e);const c=lk([11.0,6.5,4.7],[24.2,3.9,18.0],e),lo=lk([4.95,6.6,.45],[2.8,4.9,0],e);const h=ark.position.y*(1-e)+0;const sh=.05+1.1*f*.13;cam.position.set(c.x+sh*nz(t*2.2,1),Math.max(c.y+h,hgt(c.x,c.z,tw,A,5)+1.5)+sh*nz(t*2.4,4),c.z);const l0=P.clone().add(new V3(0,.95,.1));cam.lookAt(mix(l0.x,lo.x,e),mix(l0.y,4.9+.25*ark.position.y,e),mix(l0.z,0,e));cam.rotateZ(.03*nz(t*.8,3));ex=mix(1.9,1.7,e);rain=1}
 else if(n==1){const e=k;setC({p:W3(3.4,5.62,0),ry:.5,s:1.3,rz:ark.rotation.z});cam.fov=46;const a=mix(.95,.52,e),R0=mix(46,74,io(e));cam.position.set(Math.sin(a)*R0,mix(24,37,io(e)),Math.cos(a)*R0);cam.lookAt(0,mix(6,12,e),0);ex=.92}
 else if(n==2){const P=W3(WX+.36,WY-wh2+.02,zf+.02);setC({p:W3(WX+1.42,WY-.36,zf+.52),ry:-.18-.25*sm(.9,1.4,s),s:.62,aL:.3+.9*sm(.75,1.1,s),aR:.15,blink:bk,rz:ark.rotation.z});
  box2.position.copy(W3(WX+1.42,WY-.42,zf+.46));box2.rotation.copy(ark.rotation);
  cam.fov=40;const c=W3(mix(5.6,5.0,k),mix(3.95,4.05,k),mix(8.6,7.7,k));cam.position.copy(c);cam.lookAt(W3(WX+.45,WY+.30,zf));
  const q=io(cl((s-.75)/1.75))*.99;const P0=P.clone().add(new V3(-.15,.42,.05)),P1=P.clone().add(new V3(.2,1.0,1.4)),P2=P.clone().add(new V3(1.2,1.5,2.8)),P3=P.clone().add(new V3(3.0,2.5,5.2));dove.scale.setScalar(.72);fly([P0,P1,P2,P3],q,t);if(s<.75){dove.rotation.set(0,-.5,0);wing(t,0);for(const[a,b,g]of wings){a.rotation.x=g*.35;a.rotation.y=g*1.15;b.rotation.x=g*.3}}else wing(t,1,4.2);ex=1.05}
 else if(n==3){setC({p:W3(5.0,5.60,0),ry:.95,s:1.35,aL:1.0+.35*Math.sin(t*7),aR:1.0+.35*Math.sin(t*7+.6),blink:bk,rz:ark.rotation.z,rx:-.05});cLight.position.copy(W3(7.2,7.2,2.6));cLight.intensity=9;
  cam.fov=46;cam.position.set(mix(21.5,19.5,k),mix(3.4,5.4,k),mix(15.6,14.2,k));cam.lookAt(mix(2.6,2.9,k),mix(6.2,5.9,k),-.3);
  fly([new V3(19.6,5.6,9.4),new V3(14.8,6.6,11.6),new V3(11.8,8.3,8.6),new V3(7.4,7.7,2.6)],.10+.88*cl((s-.0)/2.3),t);wing(t,1-.6*sm(1.4,1.9,s));ex=mix(1.5,.82,sm(0,.45,s));ray=1}
 else if(n==4){clawd.visible=op>.35;const w=cl((t-tA-.42)/1.0),z=mix(2.4,5.5,w),y=mix(-.02,-1.18,w);setC({p:W3(DX,y+.02,z),ry:mix(.0,.35,w),s:1.15,aL:.3+.25*Math.sin(t*10)*w,aR:.3+.25*Math.sin(t*10+2)*w,walk:t*13,st:w>0&&w<1?.55:0,blink:bk});
  cam.fov=48;cam.position.set(mix(17.5,14.2,io(k)),mix(-4.6,-1.3,io(k)),mix(25,18.8,io(k)));cam.lookAt(mix(1.6,2.8,k),mix(3.0,1.9,k),0);ex=.80}
 else{const e=io(cl(s/4.6));setC({p:new V3(7.9,th(7.9,5.3)+.0,5.3),ry:mix(2.7,.55,sm(2.1,2.7,s)),s:1.3,aL:.25+.9*sm(2.6,3.0,s)*(1+.25*Math.sin(t*9)),aR:.25,blink:bk});
  cam.fov=52;cam.position.set(mix(15.6,17.6,e),mix(.6,3.4,e),mix(19.5,23.5,e));cam.lookAt(mix(4.6,3.0,e),mix(.9,2.0,e),0);ex=.80;dove.visible=true;dove.scale.setScalar(1.3);fly([new V3(9,5.2,6),new V3(4,8.5,8),new V3(-2,11,2),new V3(-9,13,-8)],cl(.05+s/5.6),t);wing(t,1-.6*sm(1.5,2.0,s)*(1-sm(3.2,3.6,s)))}
 box2.visible=n==2;people.forEach((g,i)=>{g.visible=n==5;g.rotation.z=.015*Math.sin(t*1.4+i)});
 finish(t,{ex,rain,ray});title(t,'EL DILUVIO','Génesis 7–8',Math.min(3,CU[1]*.7));
}
