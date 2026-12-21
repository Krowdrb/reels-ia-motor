import {T,W,H,V3,S,cam,sm,mix,U,sea,terrain,TIERRA,fb,setC,cLight,fig,sheep,palm,torch,house,dove,boltG,TL,nz,light,mood,finish} from './kit3d.js';
TL.subs=[];sea.visible=false;dove.visible=false;boltG.visible=false;
const th=(x,z)=>(fb(x*.12,z*.12)-.5)*2.2*sm(5,16,Math.hypot(x,z))+ (fb(x*.02+5,z*.02)-.3)*40*sm(40,110,Math.hypot(x,z));
terrain(th,TIERRA.desierto,{n:200,size:300});const at=(g,x,z,r=0)=>{g.position.set(x,th(x,z),z);g.rotation.y=r;return g};
at(house(3.4,2.6,3,{door:true}),-3.4,-3,.35);at(house(2.8,3.4,3),.6,-5.5,-.1);at(house(3,2.3,3),4.4,-3.2,-.4);at(palm(1),-5.6,.4,1);at(palm(.85),6,.2,2.4);
const tc=[at(torch(),-1.4,-.6),at(torch(),2.6,-.8)];at(fig({staff:true}),-.6,1.0,.5);at(fig({h:1.3,c1:'#55636f',c2:'#c9b59a'}),.5,.9,-.4);at(fig({h:.9,c1:'#8a4b3a',c2:'#d8b27a'}),1.5,1.2,-.7);at(sheep(),3.4,1.6,2.4);at(sheep(1),-2.8,1.7,.4);
window.DUR=3;window.render=t=>{U.t.value=U.ct.value=t+4;U.ship.value=0;mood(['noche','dia','atardecer'][Math.floor(t)],t<1?{star:1,sun:[-.12,.42,-.9]}:{});tc.forEach(g=>g.userData.tick(t));setC({p:new V3(2.4,th(2.4,3),3),ry:.1,s:1.1,aL:.8,aR:.3});cam.fov=46;cam.position.set(1.2,2.3,12.5);cam.lookAt(.3,2.5,0);finish(t,{ex:[1.7,.8,.85][Math.floor(t)],ray:t>=2?1:0})};window.READY=true;
