// Portada: se dibuja con la misma escena, sin subtítulos, y un gancho de 3 palabras como máximo que no repita el título.
import {TL,H,W} from '../src/kit3d.js';
TL.subs=[];const {shots}=await import('../src/shots.js');const X=document.getElementById('out').getContext('2d');
const LINEAS=[["¿ERA", 140, "#fdf8ee"], ["VENGANZA?", 150, "#ffd27a"]];
window.DUR=1;window.render=()=>{shots(TL.L.l1.at+TL.L.l1.dur*.5);X.save();X.textAlign='center';X.textBaseline='middle';X.shadowColor='rgba(0,0,0,.95)';X.shadowBlur=40;X.shadowOffsetY=8;let y=330;
 for(const[s,z,c]of LINEAS){X.font=`900 ${z}px Cinzel`;const k=Math.min(1,980/X.measureText(s).width);X.font=`900 ${z*k}px Cinzel`;X.lineWidth=14;X.lineJoin='round';X.strokeStyle='rgba(4,8,14,.7)';X.strokeText(s,W/2,y);X.fillStyle=c;X.fillText(s,W/2,y);y+=z*1.17}X.restore()};
window.READY=true;
