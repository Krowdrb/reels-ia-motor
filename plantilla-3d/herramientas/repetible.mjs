import {openDemo,closeServer} from './core/render/page.mjs';
const dir=process.argv[2],{browser,page}=await openDemo(dir,{w:1080,h:1920,q:'',warnings:false});const D=await page.evaluate(()=>window.DUR);
const h=async t=>{await page.evaluate(t=>window.render(t),t);return page.evaluate(()=>{const c=document.getElementById('out'),d=c.getContext('2d').getImageData(0,0,1080,1920).data,o=[];for(let i=0;i<d.length;i+=4*97)o.push(d[i]);return o})};
const M=26,ts=[];for(let i=0;i<M;i++)ts.push(+(D*(i+.5)/M).toFixed(3));const a=[];for(const t of ts)a.push(await h(t));let bad=[];
for(let i=M-1;i>=0;i--){await h((ts[i]+D*.37)%D);const b=await h(ts[i]);const d=Math.max(...b.map((v,j)=>Math.abs(v-a[i][j])));if(d>6)bad.push([ts[i],d])}
console.log(dir,'distintos:',JSON.stringify(bad));await browser.close();closeServer();
