/* Keräilyn kuvat Betonipelin omista hahmoista ja esineistä: harvinaiset asut, kypärätarrat ja maamerkkikortit */
(function(){
'use strict';
const M={},muisti=(k,f)=>M[k]||(M[k]=f()),KE={};window.KE=KE;
/* rajaa tyhjän pois ja skaalaa kokonaisella kertoimella, jotta pikselit pysyvät terävinä */
function rajaa(c){const w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data;let a=w,b=h,e=-1,f=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>60){a=Math.min(a,x);e=Math.max(e,x);b=Math.min(b,y);f=Math.max(f,y)}if(e<0)return c;const o=G.pxCanvas(e-a+1,f-b+1);o.getContext('2d').drawImage(c,-a,-b);return o}
const skaalaa=(c,W,H)=>{const o=G.pxCanvas(W,H),g=o.getContext('2d'),k=Math.min(W/c.width,H/c.height),q=k>=1?Math.floor(k*2)/2:k;g.imageSmoothingEnabled=k<1;g.imageSmoothingQuality='high';const w=Math.round(c.width*q),h=Math.round(c.height*q);g.drawImage(c,W-w>>1,H-h>>1,w,h);return o};
const merkki=n=>{for(const r in G.PXLM){const o=G.PXLM[r].find(x=>x.n===n);if(o){const s=o.f(2,o.a);return rajaa(s.c)}}return G.pxCanvas(8,8)};KE.merkit=()=>{const o=[];for(const r in G.PXLM)for(const x of G.PXLM[r])o.push({r,n:x.n});return o};
KE.asu=k=>muisti('a'+k,()=>{const o=Object.assign({eyes:'open'},k?G.ASU[k]:G.PXME),c=rajaa(G.pxRigC('act',o,'f',0,-1));return skaalaa(c,88,104).toDataURL()});
/* tarra: kuva valkoisella reunuksella */
KE.tarra=i=>muisti('t'+i,()=>{const t=T.TARRAT[i],c=skaalaa(t.k[0]==='l'&&t.k!=='lato'?merkki(t.k.slice(1)):rajaa(G.m3Esine(t.k).im),60,60),v=G.pxCanvas(72,72),g=v.getContext('2d'),s=G.pxCanvas(60,60),q=s.getContext('2d');q.drawImage(c,0,0);q.globalCompositeOperation='source-in';q.fillStyle='#fff';q.fillRect(0,0,60,60);
 const r=G.pxCanvas(60,60),u=r.getContext('2d');u.drawImage(s,0,0);u.globalCompositeOperation='source-in';u.fillStyle='#3b2a1d';u.fillRect(0,0,60,60);for(const[R,im]of[[5.2,r],[3.8,s]])for(let a=0;a<24;a++)g.drawImage(im,6+Math.cos(a/24*6.283)*R,6+Math.sin(a/24*6.283)*R);g.drawImage(c,6,6);return v.toDataURL()});
KE.kortti=n=>muisti('k'+n,()=>skaalaa(merkki(n),150,110).toDataURL());
})();
