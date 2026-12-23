// DECORADOS: el río Jordán, la casa de Naamán en Siria y la casa de Eliseo (2 Reyes 5)
import {T,V3,S,sm,mix,rnd,seed,stone,cloth,M,nb,fb,terrain,mixc,fig,kneel,palm,oak,house,torch,jar,glow,beam,motes,mist,copies,setOf,column,roca,soldier,horse,chariot,ripples,reeds,sea} from './kit3d.js';
const HY=Math.hypot;seed(507);
export const put=(f,g,x,z,r=0,dy=0)=>{g.position.set(x,f(x,z)+dy,z);g.rotation.set(0,r,0);return g};
export const box=(w,h,d,m,x,y,z,ry=0)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.y=ry;o.castShadow=o.receiveShadow=true;return o};
// ---------- río: agua en y=0; orilla cercana z>.9, orilla lejana z<-8 ----------
const cur=x=>1.6*Math.sin(x*.11)+.7*Math.sin(x*.27+1);
export const tr=(x,z)=>{const c=cur(x)*sm(3,12,Math.abs(x)),a=2.75+c,b=-8.6+c*1.4,n=(fb(x*.5,z*.5)-.5)*.22,rg=1-Math.abs(2*fb(x*.012+7,z*.012+2)-1),r=HY(x,z);
 return -1.15+1.55*sm(a-.9,a+1.2,z+n*2)+2.0*sm(b+.6,b-3.0,z+n*2)+(fb(x*.7,z*.7)-.5)*.10+(fb(x*.07,z*.07)-.3)*4*sm(-13,-34,z)+(fb(x*.1+3,z*.1)-.35)*2*sm(5,16,z)+30*Math.pow(rg,2.1)*sm(75,150,r)};
const colr=(k,sl,y,x,z)=>{const ar=mixc([.40,.31,.21],[.60,.47,.32],k).map(v=>v*(.7+.3*sl)),ve=mixc([.10,.155,.055],[.22,.27,.085],k);return mixc(mixc(ar,ve,sm(.55,1.3,y+(k-.5)*.5)*.9*(1-sm(5,16,y))),[.17,.13,.09],sm(.12,-.10,y))};
const suelo=[terrain(tr,colr,{n:250,size:52,cz:-6}),terrain((x,z)=>tr(x,z)-1.1*(1-sm(22,25,Math.max(Math.abs(x),Math.abs(z+6)))),colr,{n:210,size:430,cz:-90,shadow:false})];
seed(18);const juncos=reeds(1500,i=>{let x,z,y,k=0;do{const f=i%3;x=(rnd()-.5)*(f?34:20);z=f?-8.2+cur(x)*1.4*sm(3,12,Math.abs(x))-rnd()*2.2:2.7+cur(x)*sm(3,12,Math.abs(x))+rnd()*1.2;y=tr(x,z);k++}while(k<12&&(y<-.25||y>.5||(z>0&&Math.abs(x)<3.1)||fb(x*.6,z*.3)<.40));return[x,y,z]});
seed(77);const verde=[];for(let i=0;i<13;i++){const x=(i-6)*3.6+rnd()*2,z=-13.5-rnd()*9;verde.push(i%3?put(tr,oak(1.0+rnd()*.5),x,z,rnd()*6,-.1):put(tr,palm(1.2+rnd()*.5),x,z,rnd()*6,-.1))}
const pied=[[-3.3,2.6,.8,.7],[3.0,1.5,1.0,1.2],[2.2,3.4,.45,.28],[-4.2,.5,1.3,1.5],[.7,4.6,.5,.26],[-1.5,5.2,.35,.2],[2.1,.2,.7,1.05],[5.2,-6.8,1.4,.7],[-6,-7.4,1.2,.7]].map(([x,z,w,h],i)=>put(tr,roca(w,h,w*.8,30+i,3),x,z,i));
export const roc=put(tr,roca(1.9,1.62,1.6,3,4),-1.08,.75,.4);roc.position.y=-1.18;
export const naR=fig({h:1.46,c1:'#d8cbb0',c2:'#f1ead9',beard:false}),ondas=[ripples(2.6),ripples(2.6)],naA=null;
export const hazR=beam(1.3,.55,60,[1,.87,.6],0),haloR=glow(3.6,[1,.76,.42],0),brillo=motes(520,[9,5,7],.075,[1,.86,.55]);
// carros y siervos en la orilla lejana
seed(3);export const lejos=[];{const y=(x,z)=>tr(x,z);for(const[x,z,r]of[[4.6,-11.2,-1.2],[-5.4,-11.6,1.3]]){const c=chariot(1.15);put(tr,c,x,z,r);lejos.push(c);for(const q of[-.42,.42]){const h=horse(1.15,q>0?'#6b4128':'#8a6a4a'),d=2.35*1.15;h.position.set(x+Math.sin(r)*d+Math.cos(r)*q*1.2,y(x+Math.sin(r)*d,z+Math.cos(r)*d),z+Math.cos(r)*d-Math.sin(r)*q*1.2);h.rotation.y=r;lejos.push(h)}}}
export const siervos=[['#74512f','#cbb083'],['#4f6058','#d9ccb0'],['#5a4650','#d8c6a2']].map(([c1,c2])=>fig({h:1.4,c1,c2}));export const siervosR=copies(fig({h:1.42,c1:'#74512f',c2:'#cbb083'}),[[1.7,tr(1.7,-10.6),-10.6,.1],[2.6,tr(2.6,-11),-11,-.1],[-2.2,tr(-2.2,-10.7),-10.7,.2],[-3.0,tr(-3,-11.3),-11.3,.2],[.6,tr(.6,-11.2),-11.2,0]]);
export const rio=setOf(suelo,juncos,...verde,...pied,roc,naR,...ondas,hazR,haloR,brillo,...lejos,siervosR);
// ---------- casa de Naamán en Siria: patio con columnas ----------
const los=stone(7,1024,1024,[206,176,140],.34),mS=M({...los,roughness:.4},2);for(const k of['map','bumpMap']){mS[k]=mS[k].clone();mS[k].repeat.set(12,12)}const pis=new T.Mesh(new T.PlaneGeometry(110,110),mS);pis.rotation.x=-Math.PI/2;pis.receiveShadow=true;
const mur=M({...stone(9,1024,1024,[214,184,146],.16)},4);for(const k of['map','bumpMap']){mur[k]=mur[k].clone();mur[k].repeat.set(4,2)}const mO=M({color:'#d9a548',metalness:.5,roughness:.35}),mT=[M({map:cloth([120,34,34],[222,176,96])}),M({map:cloth([40,62,88],[214,180,120])})];
const band=(x,z,i)=>{const g=new T.PlaneGeometry(1.35,4.6,8,14),p=g.attributes.position;for(let j=0;j<p.count;j++)p.setZ(j,.10*Math.sin(p.getY(j)*1.7+x)+.05*Math.sin(p.getX(j)*5));g.computeVertexNormals();const o=new T.Mesh(g,mT[i%2]);o.position.set(x,4.3,z);o.castShadow=true;return o};
const zc=[2.5,-1.5,-5.5,-9.5];const cc=copies(column(7.2,.48,{cap:'#d9a548'}),zc.flatMap(z=>[[-5.4,0,z],[5.4,0,z]]));
seed(60);const fil=[];for(let f=0;f<8;f++)for(const q of[-1,1])for(let j=0;j<2;j++)fil.push([q*(2.35+j*1.0),0,1.2-f*1.55-j*.3,-q*1.35,1+rnd()*.05]);export const tropa=copies(soldier({h:1.5}),fil);
export const nam=fig({h:1.62,c1:'#7d2b2a',c2:'#d2a04a'}),capa=(()=>{const g=new T.PlaneGeometry(.92,1.38,10,12);g.translate(0,-.69,0);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=-p.getY(i);p.setX(i,p.getX(i)*(.62+.42*y));p.setZ(i,-.10*y+.05*Math.sin(p.getX(i)*11)*y+.12*Math.pow(Math.abs(p.getX(i)),2))}g.computeVertexNormals();const o=new T.Mesh(g,M({color:'#a52a26'}));o.position.set(0,1.30,-.20);o.castShadow=true;return o})();nam.add(capa);
export const nina=fig({h:1.06,c1:'#4c6b86',c2:'#e6dcc6'}),senora=fig({h:1.36,c1:'#6d3a5c',c2:'#e2c388'}),luzP=new T.PointLight('#ff9d48',0,13,1.5),llP=glow(.7,[1,.58,.22],0),tP=[torch(5),torch(5)];tP[0].position.set(-2.6,0,-2.6);tP[1].position.set(2.8,0,-3.0);
const vent=[box(3.6,8.4,.7,mur,-4.2,4.2,-13),box(3.6,8.4,.7,mur,4.2,4.2,-13),box(4.8,2.2,.7,mur,0,7.3,-13),box(4.8,1.0,.7,mur,0,.5,-13),box(22,.6,1.2,mO,0,8.7,-13),box(9,8.4,.7,mur,-10.4,4.2,-13),box(9,8.4,.7,mur,10.4,4.2,-13)];
const lomas=terrain((x,z)=>-6+26*Math.pow(1-Math.abs(2*fb(x*.014+1,z*.014+6)-1),2.2),(k,sl)=>mixc([.40,.29,.19],[.60,.45,.30],k).map(v=>v*(.7+.3*sl)),{n:120,size:260,cz:-160,shadow:false});
export const velo=motes(260,[12,6,10],.07,[1,.8,.55]);
export const patio=setOf(pis,cc,...vent,band(-5.4,3.05,0),band(5.4,3.05,1),band(-5.4,-.95,1),band(5.4,-.95,0),band(-5.4,-4.95,0),band(5.4,-4.95,1),box(1.5,.6,30,mO,-5.4,7.9,-3),box(1.5,.6,30,mO,5.4,7.9,-3),tropa,nina,senora,luzP,llP,...tP,lomas,velo);
// ---------- casa de Eliseo ----------
export const te=(x,z)=>{const r=HY(x,z),rg=1-Math.abs(2*fb(x*.012+2,z*.012+9)-1);return(fb(x*.15+4,z*.15)-.5)*1.1*sm(5,13,r)+(fb(x*.6,z*.6)-.5)*.07+(fb(x*.03,z*.03)-.42)*6*sm(16,46,r)+25*Math.pow(rg,2.2)*sm(75,150,r)};
const cole=(k,sl,y,x,z)=>mixc(mixc([.40,.30,.20],[.60,.46,.31],k).map(v=>v*(.7+.3*sl)),[.24,.25,.11],sm(.45,.70,fb(x*.12+2,z*.12))*.6*sm(4,10,HY(x,z+3)));
const sue=[terrain(te,cole,{n:220,size:48,cz:-4}),terrain((x,z)=>te(x,z)-1.1*(1-sm(20,23,Math.max(Math.abs(x),Math.abs(z+4)))),cole,{n:180,size:420,cz:-80,shadow:false})];
export const casa=put(te,house(4.4,2.9,3.4,{door:true,doorX:-.6}),-1.3,-5.2,.10,-.05),luzC=new T.PointLight('#ff9c4c',0,8,1.6);luzC.position.set(-1.7,1.6,-2.9);
seed(9);const vec=[put(te,house(3,2.2,2.8,{door:false}),-7.4,-8.5,.5,-.1),put(te,house(3.2,2.4,3,{door:false}),6.6,-10,-.4,-.1),put(te,house(2.8,2.1,2.6,{door:false}),1.8,-14,.1,-.1),put(te,oak(1.35),5.6,-8.2,1,-.05),put(te,palm(1.3),-5.4,-4.6,1),put(te,palm(1.15),8.4,-6.5,3),put(te,jar(1.0),.55,-3.0),put(te,jar(.8,'#9a6440'),1.05,-2.75)];
export const mens=fig({h:1.38,c1:'#5b5a46',c2:'#dccfae'});export const carro=chariot(1.15),cab=[horse(1.15,'#6b4128'),horse(1.15,'#8a6a4a','#30201a')];
seed(12);export const esc=copies(soldier({h:1.5}),[...Array(12)].map((_,i)=>[(i%2?1:-1)*(1.3+rnd()*.3),0,-2.6-(i>>1)*1.5,0,1]));
export const cofres=[0,1,2].map(i=>{const g=new T.Group(),m=M({color:'#6b4322'});g.add(box(.62,.34,.42,m,0,.17,0),box(.66,.05,.46,mO,0,.35,0));seed(40+i);for(let j=0;j<26;j++){const a=new T.Mesh(new T.SphereGeometry(.055,8,6),M({color:i%2?'#d9dadd':'#e8b84c',metalness:.55,roughness:.3}));a.position.set((rnd()-.5)*.5,.39+rnd()*.07,(rnd()-.5)*.32);g.add(a)}S.add(g);return g});
export const polvo=motes(520,[16,3.4,10],.13,[1,.78,.5]);
export const aldea=setOf(sue,casa,luzC,...vec,mens,carro,...cab,esc,...cofres,polvo,...siervos);
export const suelto=nam; // Naamán con armadura sirve en el patio y en la aldea
