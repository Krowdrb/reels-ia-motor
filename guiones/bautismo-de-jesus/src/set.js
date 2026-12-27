// DECORADOS: el río Jordán, que corre hacia el fondo entre dos orillas, y el cielo que se abre (Mateo 3; Marcos 1)
import {T,V3,S,sm,mix,rnd,seed,stone,cloth,M,nb,fb,terrain,mixc,fig,kneel,palm,oak,glow,beam,motes,copies,setOf,roca,ripples,reeds,dove} from './kit3d.js';
const HY=Math.hypot;seed(1701);
export const cx=z=>3.4*Math.sin((z+5)*.060)*sm(-5,-26,z)+.8*Math.sin(z*.21)*sm(-4,-12,z);
/* agua en y=0; d = distancia al centro del cauce */
export const th=(x,z)=>{const d=Math.abs(x-cx(z)),n=(fb(x*.5,z*.5)-.5)*1.5,a=d+n,far=sm(-24,-70,z);
 return-1.15+1.62*sm(2.7,4.3,a)+.85*sm(5,11,a)+(fb(x*.6,z*.6)-.5)*.12+(1-.3*far)*22*Math.pow(sm(12,46,d+7*(fb(x*.06+2,z*.06)-.5)),1.3)*(.55+.75*(1-Math.abs(2*fb(x*.045+7,z*.045+2)-1)))};
const colr=(k,sl,y,x,z)=>{const ar=mixc([.42,.31,.20],[.64,.49,.33],k).map(v=>v*(.6+.4*sl)),ve=mixc([.09,.150,.045],[.22,.28,.080],k);return mixc(mixc(ar,ve,sm(.42,.62,fb(x*.16+1,z*.16)*.7+k*.3)*sm(.35,.7,y)*(1-sm(2.2,5,y))),[.17,.13,.09],sm(.14,-.10,y))};
const suelo=[terrain(th,colr,{n:270,size:60,cz:-12}),terrain((x,z)=>th(x,z)-1.2*(1-sm(26,29,Math.max(Math.abs(x),Math.abs(z+12)))),colr,{n:230,size:400,cz:-110,shadow:false})];
export const put=(g,x,z,r=0,dy=0)=>{g.position.set(x,th(x,z)+dy,z);g.rotation.set(0,r,0);return g};
seed(18);const juncos=reeds(2100,i=>{let x,z,y,k=0;do{z=6-34*rnd();const q=i%2?1:-1;x=cx(z)+q*(3.0+rnd()*1.9);y=th(x,z);k++}while(k<14&&(y<-.28||y>.42||fb(x*.6,z*.35)<.44||z>-1.6));return z>-1.6?[x,-9,z]:[x,y,z]});
seed(77);const arb=[];for(let i=0;i<16;i++){const q=i%2?1:-1,z=-9-i*2.7-rnd()*2,x=cx(z)+q*(8.5+rnd()*5);arb.push(put(i%3?oak(1.0+rnd()*.6):palm(1.25+rnd()*.5),x,z,rnd()*6,-.1))}
export const pied=[[-4.0,3.2,.9,.8],[4.2,2.2,1.1,1.1],[3.4,4.6,.5,.35],[-4.7,.6,1.3,1.3],[3.9,-.6,.8,.7],[-3.7,-3.6,.9,.7],[4.8,-6,1.4,1.0]].map(([x,z,w,h],i)=>put(roca(w,h,w*.8,30+i,3),x,z,i));
export const roc=roca(1.9,1.62,1.6,3,4);roc.position.set(-.98,-1.16,.75);roc.rotation.y=.4;export const RY=.30;
// ---------- la gente ----------
const G=[['#74512f','#cbb083'],['#4f6058','#d9ccb0'],['#5a4650','#d8c6a2'],['#7d5a38','#b89a6c'],['#3f5a70','#e0d0ae'],['#7a4038','#dcc7a0']];
const orilla=(n,sd,f,h=1.42)=>{seed(sd);const A=G.map(()=>[]);for(let i=0;i<n;i++){const p=f(i);if(p)A[i%6].push([p[0],th(p[0],p[1])-.03,p[1],p[2],.90+rnd()*.16])}return setOf(A.map((l,i)=>copies(fig({h,c1:G[i][0],c2:G[i][1],staff:i==3,beard:false}),l)))};
export const gente=orilla(110,41,i=>{const q=i%2?1:-1,z=-3.4-rnd()*17,d=4.5+rnd()*3.4,x=cx(z)+q*d;return[x,z,-q*Math.PI/2+(rnd()-.5)*.8+(z<-9?q*.5:0)]});
export const fila=orilla(9,9,i=>{const z=-5.0-i*1.05,x=cx(z)-(3.9+.25*Math.sin(i*2));return[x,z,.35+.2*Math.sin(i)]});
export const oyen=setOf([0,1,2,3,4,5].map(j=>{seed(90+j);const L=[];for(let i=0;i<9;i++){const u=rnd(),z=-2.6-u*4.4,x=-7.6+rnd()*5.6;L.push([x,th2(x,z),z,Math.PI+(rnd()-.5)*.4,.95+rnd()*.1])}return copies((j%2?fig:kneel)({h:1.38,c1:G[j][0],c2:G[j][1],lean:.05,beard:false}),L)}));function th2(x,z){return th(x,z)-.02}
export const siete=[0,1,2].map(i=>fig({h:1.42,c1:G[i][0],c2:G[i][1]}));
// ---------- Juan y Jesús ----------
const manto=(g,c,y=1.30,h=1.12)=>{const q=new T.PlaneGeometry(.80,h,10,10);q.translate(0,-h/2,0);const p=q.attributes.position;for(let i=0;i<p.count;i++){const Y=-p.getY(i);p.setX(i,p.getX(i)*(.62+.42*Y));p.setZ(i,-.14*Y+.05*Math.sin(p.getX(i)*13)*Y+.14*p.getX(i)*p.getX(i))}q.computeVertexNormals();const o=new T.Mesh(q,M({color:c}));o.position.set(0,y,-.235);o.castShadow=true;g.add(o);return o};
export const juan=fig({h:1.50,c1:'#6a4527',c2:'#3a261a'});{seed(4);const n=420,h=new T.InstancedMesh(new T.ConeGeometry(.016,.12,4),M({color:'#8a6238'}),n),o=new T.Object3D();for(let i=0;i<n;i++){const a=rnd()*6.283,y=.12+rnd()*1.02,r=mix(.325,.225,sm(0,.8,y))+.006;o.position.set(Math.sin(a)*r,y,Math.cos(a)*r*.78);o.rotation.set(.25*Math.cos(a)+Math.PI,0,-.25*Math.sin(a));o.updateMatrix();h.setMatrixAt(i,o.matrix)}juan.add(h);const c=new T.Mesh(new T.CylinderGeometry(.242,.248,.10,22),M({color:'#8f5a30'}));c.position.y=.88;c.scale.z=.82;juan.add(c)}
export const jesus=fig({h:1.56,c1:'#efe6d2',c2:'#f6eedc'});export const mantoJ=manto(jesus,'#d8c39a');
export const halo=glow(3.0,[1,.80,.50],0),ondas=[ripples(2.8),ripples(2.8)],haz=beam(1.7,.8,90,[1,.88,.62],0),haz2=beam(4.2,2.2,90,[1,.86,.60],0),chis=motes(520,[8,9,7],.06,[1,.86,.55]),polen=motes(240,[10,5,12],.045,[1,.85,.58]);
export const gotas=motes(260,[1.5,1.6,1.5],.05,[.85,.92,1]);
// ---------- el cielo que se abre: borde de nubes iluminadas y luz dentro ----------
export const cielo=new T.Mesh(new T.PlaneGeometry(620,620),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},a:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform float t,a;varying vec2 u;float h(vec2 p){uvec2 q=uvec2(ivec2(p))*uvec2(1597334673u,3812015801u);uint n=(q.x^q.y)*1597334673u;return float(n>>8)/16777216.;}float v(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float f5(vec2 p){float s=0.,w=.5;for(int i=0;i<5;i++){s+=w*v(p);p=p*2.05+1.7;w*=.5;}return s;}
 void main(){float an=atan(u.y,u.x*1.15),r=length(u*vec2(1.15,1.));vec2 d=vec2(cos(an),sin(an));float n=f5(d*2.6+r*3.-vec2(0.,t*.05)),m=f5(u*7.+vec2(t*.04,0.));float R=a*.36+(n-.5)*.40*a+(m-.5)*.10;
  float in_=smoothstep(R+.035,R-.05,r)*smoothstep(0.,.12,a),bo=exp(-pow((r-R-.02)/.075,2.))*smoothstep(0.,.2,a),nu=exp(-pow(max(r-R,0.)/.30,2.))*smoothstep(0.,.25,a);
  float ry=.72+.28*sin(an*13.+n*7.+t*.25)*sin(an*7.-t*.17);vec3 luz=mix(vec3(2.1,1.45,.68),vec3(1.05,.62,.26),smoothstep(0.,max(R,.01),r))*ry;
  vec3 c=luz*in_+vec3(1.5,1.0,.52)*bo*(.45+m)*(1.-in_*.6)+mix(vec3(.16,.16,.20),vec3(.62,.50,.40),m)*nu*(1.-in_)*(1.-bo*.5);float al=clamp(in_+bo+nu*.75*smoothstep(.25,.6,m+.15),0.,1.)*smoothstep(1.,.72,length(u));gl_FragColor=vec4(c,al);}`}));cielo.renderOrder=-1;cielo.frustumCulled=false;S.add(cielo);
dove.children.forEach(o=>{if(o.material?.color?.getHexString()=='6f9a3a')o.visible=false});
export const rio=setOf(suelo,juncos,...arb,...pied);
