// DECORADOS: el monte Nebo, la casa del faraón, las dunas de la huida, el pie del Horeb y la marcha (Hechos 7:20–36; Éxodo 2–3; Deuteronomio 34)
import {T,V3,S,sm,mix,rnd,seed,stone,cloth,M,nb,fb,terrain,mixc,TIERRA,fig,kneel,sheep,palm,torch,soldier,glow,beam,motes,copies,setOf,roca,column,flames,straw} from './kit3d.js';
const HY=Math.hypot;seed(4080);
export const put=(f,g,x,z,r=0,dy=0)=>{g.position.set(x,f(x,z)+dy,z);g.rotation.set(0,r,0);return g};
export const box=(w,h,d,m,x,y,z,ry=0)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.y=ry;o.castShadow=o.receiveShadow=true;return o};
const mOr=M({color:'#e2ae4e',metalness:.55,roughness:.32});
const capa=(g,c,y=1.30,h=1.15)=>{const q=new T.PlaneGeometry(.80,h,10,10);q.translate(0,-h/2,0);const p=q.attributes.position;for(let i=0;i<p.count;i++){const Y=-p.getY(i);p.setX(i,p.getX(i)*(.62+.42*Y));p.setZ(i,-.15*Y+.05*Math.sin(p.getX(i)*13)*Y+.14*p.getX(i)*p.getX(i))}q.computeVertexNormals();const o=new T.Mesh(q,M({color:c}));o.position.set(0,y,-.235);o.castShadow=true;g.add(o);return o};
// ---------- Moisés, en sus tres vidas ----------
export const joven=fig({h:1.62,c1:'#efe5cf',c2:'#f0e6cc'});{const c=new T.Mesh(new T.CylinderGeometry(.13,.285,.17,26,1,true),mOr);c.position.y=1.25;c.scale.z=.85;const v=new T.Mesh(new T.TorusGeometry(.178,.018,8,26),mOr);v.rotation.x=Math.PI/2-.1;v.position.set(0,1.56,-.02);const b=new T.Mesh(new T.CylinderGeometry(.236,.243,.10,22),M({color:'#2f5f8a'}));b.position.y=.88;b.scale.z=.80;joven.add(c,v,b);capa(joven,'#2f6f92')}
export const huye=fig({h:1.52,c1:'#cdbb98',c2:'#6d5a46'}),capaH=capa(huye,'#6d4a38',1.32,1.0);
export const pastor=fig({h:1.52,c1:'#6d4a30',c2:'#c2a474',staff:true,beard:false});
export const rodil=kneel({h:1.52,c1:'#6d4a30',c2:'#c2a474',lean:.3});{const b=new T.Mesh(new T.SphereGeometry(.262,18,14),M({color:'#6d4a30'}));b.scale.set(1,.95,1.0);b.position.set(0,.47,-.02);b.castShadow=true;rodil.add(b)}
export const viejo=fig({h:1.42,c1:'#7c3b2c',c2:'#eadfc6',staff:true,beard:false});capa(viejo,'#a85a3a');
export const guia=fig({h:1.56,c1:'#7c3b2c',c2:'#eadfc6',staff:true,beard:false});capa(guia,'#a85a3a');
// ---------- monte Nebo: la cumbre y la tierra prometida ----------
export const thN=(x,z)=>{const r=HY(x,z),bo=-4.2+1.0*Math.sin(x*.5+1)+1.3*(fb(x*.4,3)-.5)-.05*x*x,ll=sm(-34,-60,z);
 return(fb(x*.18+2,z*.18)-.5)*.9*sm(3,9,r)+(fb(x*.7,z*.7)-.5)*.08-15*sm(bo,bo-9,z)-3*sm(-14,-30,z)+(fb(x*.05+1,z*.05)-.45)*9*sm(-9,-22,z)*(1-ll)+(fb(x*.03,z*.03)-.5)*1.2*ll*sm(3,14,Math.abs(x-rioN(z)))+(8+26*Math.pow(1-Math.abs(2*fb(x*.010+4,z*.010+7)-1),1.6))*sm(-125,-185,z)+3.5*sm(6,16,Math.abs(x))*sm(-6,2,z)*fb(x*.2,z*.2)};
const rioN=z=>7+9*Math.sin(z*.045)+3.2*Math.sin(z*.15+1);
const coN=(k,sl,y,x,z)=>{const ro=mixc([.33,.25,.18],[.60,.47,.32],k).map(v=>v*(.55+.45*sl)),va=mixc(mixc([.36,.32,.17],[.52,.44,.24],k),[.13,.21,.065],Math.max(sm(17,3,Math.abs(x-rioN(z))),sm(.50,.62,fb(x*.045+3,z*.045))*.85));return mixc(ro,va,sm(-34,-58,z)*sm(-6,-13,y))};
const cinta=(pts,w,h,up,m)=>{const cu=new T.CatmullRomCurve3(pts.map(([x,z])=>new V3(x,0,z)),false,'catmullrom',.5),n=240,P=[],I=[];for(let i=0;i<=n;i++){const p=cu.getPoint(i/n),d=cu.getTangent(i/n),W=w(p.z);for(let j=0;j<=4;j++){const o=(j/4-.5)*W,x=p.x-d.z*o,z=p.z+d.x*o;P.push(x,h(p.x,p.z)+up,z)}}for(let i=0;i<n;i++)for(let j=0;j<4;j++){const a=i*5+j;I.push(a,a+5,a+1,a+1,a+5,a+6)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const o=new T.Mesh(g,m);S.add(o);return o};
const agua=new T.MeshBasicMaterial({color:new T.Color(1.25,.86,.50),side:T.DoubleSide});
seed(12);const palN=[];{const L=[];for(let i=0;i<420;i++){const z=-54-rnd()*62,q=rnd()<.5?1:-1,x=rioN(z)+q*(2.0+12*rnd()*rnd());L.push([x,thN(x,z)-.1,z,rnd()*6,.34+rnd()*.26])}palN.push(copies(palm(1),L))}
export const penaN=roca(3.2,1.0,2.4,6);put(thN,penaN,1.0,-1.7,.4,-.52);export const PN=thN(1.0,-1.7)+.40;
const sueN=[[-3.2,.6,.9,.6],[3.4,.6,1.2,.8],[-2.5,-2.9,1.3,.9],[3.6,2.6,.5,.3],[-3.4,3.0,.5,.3]].map(([x,z,w,h],i)=>put(thN,roca(w,h,w*.8,40+i,3),x,z,i));
export const nebo=setOf(terrain(thN,coN,{n:260,size:74,cz:-26}),terrain((x,z)=>thN(x,z)-1.3*(1-sm(33,37,Math.max(Math.abs(x),Math.abs(z+26)))),coN,{n:250,size:460,cz:-150,shadow:false}),cinta([...Array(30)].map((_,i)=>[rioN(-46-i*3.4),-46-i*3.4]),z=>2.4+.014*Math.abs(z),(x,z)=>-18.0,.75,agua),...palN,penaN,...sueN);
// ---------- la casa del faraón, junto al Nilo ----------
const los=stone(6,1024,1024,[222,196,152],.30),mS=M({...los,roughness:.45},2);for(const k of['map','bumpMap']){mS[k]=mS[k].clone();mS[k].repeat.set(4,4)}
const piso=box(15,.5,20,mS,0,-.25,3.2),can=box(15,.7,.5,M({color:'#d8b67c'}),0,.0,-6.7);
const banda=(c,y,r,h)=>{const o=new T.Mesh(new T.CylinderGeometry(r,r,h,24,1,true),M({color:c}));o.position.y=y;return o};
const colE=()=>{const g=column(7.4,.52,{color:'#f6e2b8',cap:'#d9a548'});g.add(banda('#2f6f92',5.7,.505,.34),banda('#b5452f',5.32,.505,.22),banda('#3f7f58',4.98,.505,.22),banda('#2f6f92',1.2,.54,.30),banda('#b5452f',.88,.545,.18));const l=new T.Mesh(new T.LatheGeometry([[.46,0],[.50,.25],[.62,.65],[.92,1.02],[.95,1.10],[.0,1.12]].map(a=>new T.Vector2(...a)),28),M({color:'#4d8a68'}));l.position.y=6.35;g.add(l);return g};
const colsE=copies(colE(),[[-2.9,0,-5.4],[2.9,0,-5.4],[-3.5,0,-.4],[3.5,0,-.4],[-7.4,0,-5.4],[7.4,0,-5.4]]),dinE=box(18,.9,1.5,M({map:cloth([214,178,116],[60,104,130])}),0,7.9,-5.4);
export const thE=(x,z)=>-3.2+3.6*sm(-44,-52,z+2*Math.sin(x*.09))+(fb(x*.05,z*.05)-.4)*3.2*sm(-50,-70,z);
const coE=(k,sl,y,x,z)=>mixc(mixc([.62,.44,.25],[.80,.60,.36],k),[.16,.24,.07],sm(2.2,.6,y)*sm(-3,-.2,y)*.9*sm(-74,-54,z));
const pir=(x,z,s)=>{const o=new T.Mesh(new T.ConeGeometry(s*.79,s,4,1),M({color:'#d9b27a',roughness:.95}));o.position.set(x,s/2-.4,z);o.rotation.y=Math.PI/4;return o};
seed(3);const palE=copies(palm(1.3),[...Array(30)].map((_,i)=>{const x=(i-15)*3.1+rnd()*2,z=-51-rnd()*7;return[x,thE(x,z)-.1,z,rnd()*6,.9+rnd()*.6]}));
const barca=x=>{const g=new T.Group(),c=new T.Mesh(new T.CylinderGeometry(.55,.55,5.4,16,1,true,Math.PI,Math.PI),M({color:'#7a5230'}));c.rotation.set(0,0,Math.PI/2);c.scale.set(.6,1,1);const v=new T.Mesh(new T.PlaneGeometry(2.6,3.4,8,8),M({color:'#f3e6c6'}));v.position.set(0,2.5,0);const p=v.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.4*Math.cos(p.getX(i)*1.2));v.rotation.y=.6;const m=box(.1,4.4,.1,M({color:'#5a3a22'}),0,2.2,-.05);g.add(c,v,m);S.add(g);return g};export const barcas=[barca(),barca()];
export const guard=[soldier({h:1.6,c1:'#efe5cf',c2:'#2f5f8a'}),soldier({h:1.6,c1:'#efe5cf',c2:'#2f5f8a'})];
export const brasas=[-2.2,2.2].map(x=>{const t=torch(5);t.position.set(x,0,-4.9);return t});
export const velo=motes(260,[10,6,10],.07,[1,.8,.5]);
export const egipto=setOf(piso,can,colsE,dinE,terrain(thE,coE,{n:200,size:200,cz:-134,shadow:false}),pir(-15,-108,30),pir(17,-128,38),pir(-44,-120,18),palE,...barcas,...guard,...brasas,velo);
// ---------- dunas: la huida y la marcha ----------
export const thD=(x,z)=>1.5*Math.exp(-Math.pow((z+3.2-.7*Math.sin(x*.16))/3.4,2))+(fb(x*.05+1,z*.035+3)-.36)*15*sm(-8,-40,z)+(fb(x*.5,z*.5)-.5)*.08;
const are=(k,sl,y,x,z)=>{const r=.5+.5*Math.sin(z*5.5+x*1.4+6*fb(x*.3,z*.3));return mixc([.44,.30,.17],[.68,.48,.29],k*.7+.3*r).map(v=>v*(.60+.40*sl))};
export const lejF=[0,1,2,3,4].map(()=>glow(1.1,[1,.5,.17],1)),brF=glow(26,[1,.45,.16],.35);
export const dunas=setOf(terrain(thD,are,{n:260,size:80,cz:-14}),terrain((x,z)=>thD(x,z)-1.3*(1-sm(36,40,Math.max(Math.abs(x),Math.abs(z+14)))),are,{n:200,size:480,cz:-110,shadow:false}),...lejF,brF);
export const thM=(x,z)=>{const c=ruX(z),d=Math.abs(x-c),bo=-2.9-.03*x*x+.8*Math.sin(x*.6);return-6.5*sm(bo,bo-8,z)+(fb(x*.05+7,z*.05)-.4)*11*sm(4,24,d)*sm(-10,-24,z)+(fb(x*.5,z*.5)-.5)*.10+(fb(x*.16,z*.16)-.5)*.8*sm(3,8,HY(x,z))+24*Math.pow(1-Math.abs(2*fb(x*.011+2,z*.011+5)-1),2)*sm(-100,-170,z)*sm(10,46,d)};
export const ruX=z=>-1+9*Math.sin((z+14)*.050)*sm(-10,-34,z);
export const pueblo=[0,1,2,3].map(j=>{const o=fig({h:[1.5,1.40,1.46,1.05][j],c1:['#6d4a2c','#5a4650','#4f6058','#8a5a38'][j],c2:['#cbb083','#e0d0ae','#d9ccb0','#c8a878'][j],staff:j==0,beard:false});return copies(o,Array.from({length:130},()=>[0,0,0,0,1]))});
export const col=beam(2.6,5.2,80,[1,.82,.55],0),colB=glow(20,[1,.70,.36],0),polM=motes(700,[20,3.2,60],.16,[1,.76,.48]);
export const penaM=put(thM,roca(3.2,.9,2.4,9),.95,-1.6,.2,-.30),PM=thM(.95,-1.6)+.55;
export const marcha=setOf(terrain(thM,are,{n:260,size:90,cz:-30}),terrain((x,z)=>thM(x,z)-1.4*(1-sm(41,45,Math.max(Math.abs(x),Math.abs(z+30)))),are,{n:210,size:480,cz:-130,shadow:false}),...pueblo,col,colB,polM,penaM);
// ---------- al pie del Horeb ----------
export const thH=(x,z)=>{const r=HY(x,z),a=HY((x+3)*.80,z+52),rg=1-Math.abs(2*fb(x*.05+3,z*.05+1)-1),mo=sm(40,4,a);return(fb(x*.13+4,z*.13)-.5)*1.5*sm(5,14,r)+(fb(x*.7,z*.7)-.5)*.07+23*Math.pow(mo,1.35)*(.74+.44*rg)+5*mo*fb(x*.16,z*.16)+16*Math.pow(1-Math.abs(2*fb(x*.013+1,z*.013+6)-1),2)*sm(60,130,r)};
const coH=(k,sl,y,x,z)=>mixc(mixc(mixc([.36,.26,.17],[.58,.43,.28],k),[.42,.24,.17],sm(2,10,y)).map(v=>v*(.55+.45*sl)),mixc([.19,.20,.08],[.34,.32,.13],k),sm(.44,.62,fb(x*.12+2,z*.12)*.7+fb(x*.8,z*.8)*.3)*.7*sm(5,1,y)*sm(2,6,r2(x,z)));const r2=(x,z)=>HY(x-.25,z+2.6);
const hier=(()=>{seed(5);const g=new T.InstancedMesh(new T.ConeGeometry(.022,.34,4),M({color:'#8f8d42'}),4200),q=new T.Object3D(),c=new T.Color();for(let i=0;i<4200;i++){const a=rnd()*6.283,r=2.6+17*Math.pow(rnd(),.7),x=r*Math.cos(a),z=r*Math.sin(a)-3,s=.5+rnd()*.9;q.position.set(x,thH(x,z)+.10*s,z);q.rotation.set((rnd()-.5)*.5,rnd()*6,(rnd()-.5)*.5);q.scale.setScalar(fb(x*.4,z*.4)>.43&&r2(x,z)>2.2?s*.85:.001);q.updateMatrix();g.setMatrixAt(i,q.matrix);g.setColorAt(i,c.setRGB(.75+rnd()*.5,.7+rnd()*.4,.6))}g.receiveShadow=true;S.add(g);return g})();
const sueH=[[-4.4,-4.6,2.2,1.5],[4.8,-5.4,2.6,2.0],[3.4,1.6,.6,.4],[-3.3,2.4,.5,.3],[6.6,-1.6,1.4,1.0],[-6.8,-1.4,1.3,.8]].map(([x,z,w,h],i)=>put(thH,roca(w,h,w*.8,60+i,3),x,z,i));
/* la zarza: ramas finas que se abren, hojas verdes y fuego que no la consume */
export const zarza=new T.Group();{seed(33);const mr=M({color:'#5a3c26'}),pun=[],br=(a,d,l,r,n)=>{const b=a.clone().addScaledVector(d,l),q=new T.Mesh(new T.CylinderGeometry(r*.62,r,l,6),mr);q.position.copy(a).add(b).multiplyScalar(.5);q.quaternion.setFromUnitVectors(new V3(0,1,0),d);zarza.add(q);if(n>0)for(let i=0;i<(n>2?3:2);i++)br(b,d.clone().add(new V3((rnd()-.5)*1.25,(rnd()-.25)*.55,(rnd()-.5)*1.25)).normalize(),l*(.66+rnd()*.2),r*.62,n-1);else pun.push(b);if(n<3)pun.push(b.clone())};
 for(let i=0;i<7;i++){const a=i*.9+rnd()*.4;br(new V3(Math.cos(a)*.10,-.05,Math.sin(a)*.10),new V3(Math.cos(a)*.62,1.05,Math.sin(a)*.62).normalize(),.52,.042,3)}
 const n=2600,h=new T.InstancedMesh(new T.IcosahedronGeometry(.052,0),new T.MeshStandardMaterial({color:'#ffffff',roughness:.8}),n),q=new T.Object3D(),c=new T.Color();for(let i=0;i<n;i++){const p=pun[(rnd()*pun.length)|0];q.position.set(p.x+(rnd()-.5)*.30,p.y+(rnd()-.5)*.26,p.z+(rnd()-.5)*.30);q.rotation.set(rnd()*6,rnd()*6,0);q.scale.set(1.25,.35,.7).multiplyScalar(.7+rnd()*.7);q.updateMatrix();h.setMatrixAt(i,q.matrix);h.setColorAt(i,c.setRGB(.16+rnd()*.14,.30+rnd()*.20,.08))}h.castShadow=true;zarza.add(h);zarza.traverse(o=>{o.castShadow=true});S.add(zarza)}
export const ZX=.25,ZZ=-2.9;put(thH,zarza,ZX,ZZ,.4,0);zarza.scale.setScalar(1.22);
export const fz=[flames(2.4,3.5,4),flames(1.6,2.6,3)];fz[0].position.set(ZX,thH(ZX,ZZ)+1.62,ZZ+.15);fz[1].position.set(ZX+.1,thH(ZX,ZZ)+1.28,ZZ+.75);export const luZ=new T.PointLight('#ff9a48',0,26,1.4),haZ=glow(3.6,[1,.62,.24],0),chZ=motes(420,[2.6,5.5,2.4],.055,[1,.66,.26]);luZ.position.set(ZX,thH(ZX,ZZ)+1.6,ZZ+1.0);S.add(luZ);haZ.position.set(ZX,thH(ZX,ZZ)+1.3,ZZ-.5);chZ.position.set(ZX,thH(ZX,ZZ)+.3,ZZ);
export const hazZ=beam(1.6,.7,70,[1,.86,.58],0);hazZ.position.set(ZX,thH(ZX,ZZ)-.1,ZZ-.7);
export const sand=new T.Group();for(const q of[0,1]){const s=new T.Mesh(new T.CapsuleGeometry(.065,.17,4,10),M({color:'#8a5a34'}));s.rotation.set(Math.PI/2,0,q*.25);s.scale.set(1,1,.42);s.position.set(q*.19,.03,q*.05);const t=new T.Mesh(new T.TorusGeometry(.062,.012,6,14,Math.PI),M({color:'#5a3820'}));t.position.set(q*.19,.045,q*.05+.03);sand.add(s,t)}sand.traverse(o=>{o.castShadow=true});
export const rebano=[...Array(11)].map((_,i)=>sheep(1.0+.12*(i%3)));export const corder=sheep(.62);
export const horeb=setOf(terrain(thH,coH,{n:270,size:84,cz:-26}),terrain((x,z)=>thH(x,z)-1.5*(1-sm(38,42,Math.max(Math.abs(x),Math.abs(z+26)))),coH,{n:200,size:420,cz:-90,shadow:false}),hier,...sueH,zarza,...fz,luZ,haZ,chZ,hazZ,sand,...rebano,corder);
export const brN=motes(300,[10,6,9],.045,[1,.82,.50]),haN=beam(1.5,.6,60,[1,.88,.62],0);
