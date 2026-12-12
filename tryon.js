// Face coordinates and editable hair boundaries use a 512px reference square.
const cuts = [
 {eyes:[266,167],span:63,hair:'M99 512 Q45 452 106 411 Q129 382 101 343 Q78 306 130 252 Q102 209 142 167 Q170 6 267 13 Q337 14 375 144 Q429 201 395 235 Q395 258 425 291 Q444 322 407 366 Q461 428 426 512 L309 512 Q363 461 340 383 Q325 338 314 296 Q310 273 315 257 Q334 226 337 199 Q308 177 305 135 Q298 86 271 92 Q218 95 218 137 Q220 174 198 201 Q201 229 221 257 Q218 303 245 355 Q290 405 225 449 Q202 471 231 512 Z'},
 {eyes:[261,188],span:74,hair:'M224 313 Q178 352 131 288 Q100 232 143 129 Q177 15 256 22 Q364 9 393 207 Q408 341 303 322 Q323 298 315 289 Q341 262 343 217 Q315 195 309 172 Q266 191 208 175 Q203 199 182 220 Q187 260 210 288 L210 304 Z',bangs:true},
 {eyes:[261,187],span:73,hair:'M252 436 Q193 462 99 395 Q88 375 135 348 Q106 287 127 230 Q98 215 107 202 Q122 195 124 169 Q159 21 257 23 Q372 19 394 187 Q405 206 424 210 Q414 230 392 231 Q418 280 392 353 Q400 376 449 369 Q403 456 266 443 Q325 385 306 300 Q338 262 340 234 Q301 211 302 163 Q296 102 265 98 Q218 108 219 159 Q222 201 183 233 Q184 269 210 294 Q223 336 214 371 Q212 397 252 436 Z'},
 {eyes:[258,187],span:74,hair:'M100 512 Q132 358 139 161 Q158 15 255 21 Q365 17 379 212 Q389 384 434 512 L323 512 Q307 404 302 297 Q341 259 336 216 Q319 199 308 175 Q265 190 204 176 Q199 200 182 216 Q181 257 210 294 Q223 392 218 512 Z',bangs:true},
 {eyes:[262,189],span:74,hair:'M240 393 Q128 426 90 352 Q28 285 106 154 Q114 49 228 19 Q335 0 405 99 Q421 140 458 230 Q457 363 377 383 Q322 402 296 380 Q316 323 303 297 Q338 257 344 225 Q324 191 302 177 Q279 175 275 154 Q268 168 246 171 Q195 166 181 213 Q181 260 211 297 Q226 353 240 393Z',bangs:true},
 {eyes:[261,189],span:72,hair:'M171 224 L154 184 Q115 140 160 90 Q213 -3 306 25 Q402 50 379 188 L360 192 L344 226 Q344 125 294 111 Q273 149 228 173 L211 174 Q180 188 171 224Z'}
];
// Male templates have a longer brow-to-chin distance than the first sheet.
[
 'M163 245 Q151 212 144 204 Q102 80 184 42 Q254 -8 342 49 Q410 87 375 203 L360 246 L355 185 L342 151 Q262 192 177 157 L162 190 Z',
 'M162 245 L143 201 Q99 98 172 50 Q279 -13 326 64 Q419 59 375 200 L359 246 L358 182 Q344 96 265 112 Q167 91 163 185 Z',
 'M165 250 L139 202 Q91 123 168 62 Q209 -8 263 31 Q347 -12 394 99 Q425 162 385 210 L361 244 L360 209 Q299 219 309 171 Q343 102 264 104 Q191 99 218 168 Q225 217 165 214 Z',
 'M162 226 L145 198 Q123 77 171 67 Q253 -17 344 60 Q397 78 365 219 L350 176 Q344 98 262 111 Q174 100 171 156 Z',
 'M164 238 L138 196 Q86 134 145 70 Q177 11 231 18 Q274 -6 308 27 Q370 26 398 109 Q422 156 377 204 L359 240 L358 190 Q316 195 310 146 Q295 115 287 161 L258 198 L205 177 L166 194 Z',
 'M164 244 L143 201 Q104 92 161 69 Q215 2 284 14 Q328 10 341 58 Q425 77 376 200 L359 242 L356 181 Q341 92 262 111 Q176 99 164 180 Z'
].forEach(hair=>cuts.push({eyes:[260,211],span:92,hair}));
const $=s=>document.querySelector(s);
const canvas=$('#portrait'), ctx=canvas.getContext('2d',{willReadFrequently:true});
const pictures=[], masks=[], hero=new Image(), sheet=new Image();
const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
const ramp=(lo,hi,v)=>{
 const t=clamp((v-lo)/(hi-lo));
 return t*t*(3-2*t);
};
const mix=(a,b,t)=>a+(b-a)*t;
const buffer=(w=512,h=w)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const loadImages=async()=>{
 hero.src=window.heroURL;sheet.src=window.sheetURL;
 const men=new Image(),before=new Image();
 men.src=window.menURL;before.src=window.beforeURL;
 await Promise.all([hero.decode(),sheet.decode(),men.decode(),before.decode()]);
 pictures.push(hero);
 for(let k=0;k<12;k++){
  const id=k===11?5:k<5?k:k-5;
  const c=buffer();c.getContext('2d').drawImage(k<5||k===11?sheet:men,512*(id%3)+1,Math.floor(id/3)*512+1,510,510,0,0,512,512);
  pictures.push(c);
 }
 pictures.push(before);
};
// Two moving-average passes approximate a Gaussian even on iOS browsers
// that do not implement CanvasRenderingContext2D.filter.
function softMask(a,n,r){
 let src=new Float32Array(n*n),dst=new Float32Array(n*n);
 for(let i=0;i<src.length;i++)src[i]=a[4*i+3];
 for(let pass=0;pass<4;pass++){
  for(let y=0;y<n;y++){
   const start=y*n;
   let sum=src[start]*r;
   for(let j=0;j<=r;j++)sum+=src[start+j];
   for(let x=0;x<n;x++){
    dst[x*n+y]=sum/(2*r+1);
    sum+=src[start+Math.min(n-1,x+r+1)]-src[start+Math.max(0,x-r)];
   }
  }
  [src,dst]=[dst,src];
 }
 return src;
}
function mensMask(k,x,y,lum,edge,red,blue){
 const dx=Math.abs(x-260);
 const inner=dx<94&&y>86;
 let dark=clamp(((inner?164:178)-lum)/(inner?83:58));
 if(k===11){
  // Distinguish silvery strands from both the warm backdrop and forehead.
  dark=Math.max(dark,clamp((29-(red-blue))/19)*clamp((205-lum)/52));
 }
 let alpha=Math.max(clamp((edge-.58)*2.65),dark*clamp((edge-.012)*6));
 if(inner){
  const browEdge=k===8?64:k===10?71:85;
  const low=k===6?168:k===10?176:162;
  const brow=clamp((browEdge-dx)/12)*clamp((y-low)/11);
  alpha*=1-brow;
  if(k===8)alpha*=1-ramp(157,184,y)*(1-ramp(48,71,dx));
  if(k===10)alpha=mix(alpha,dark*clamp((196-y)/13)*clamp(edge*3),ramp(147,165,y)*(1-ramp(34,46,dx)));
  if(y>100&&edge<.94)alpha*=clamp((187-lum)/57);
 }
 const temple=ramp(87,101,dx)*(1-ramp(210,244,y));
 alpha*=mix(1,temple,ramp(174,202,y));
 alpha*=1-ramp(99,110,dx)*ramp(195,218,y);
 if(k===9&&dx>89&&y>127)alpha*=clamp((218-y)/60);
 return alpha;
}
// The straight and bob templates share a pale studio backdrop. At the outer
// contour the green channel separates hair from the backdrop. At the inside
// edge red separates hair from the model's skin. These are not interchangeable.
function straightMatte(p,k,edge){
 const d=p.data,n=p.width,src=new Uint8ClampedArray(d);
 const bounds=[];
 for(let y=0;y<n;y++){
  const row=y*n;
  let first=n,last=-1;
  for(let x=70;x<450;x++){
   const i=(row+x)*4;
   if(src[i+1]<146&&src[i]<172){first=Math.min(first,x);last=x}
  }
  bounds.push([first,last]);
 }
 for(let y=0;y<n;y++){
  const row=y*n;
  const near=bounds.slice(Math.max(0,y-6),y+7).filter(b=>b[0]<b[1]);
  const contour=side=>near.reduce((sum,b)=>sum+b[side],0)/Math.max(1,near.length);
  const first=contour(0),last=contour(1);
  // The bob's brightest streak lies across the left outline. Interpolate
  // over the short gap instead of cutting a notch into its silhouette.
  const rim=k===1&&y>45&&y<98?210-.9*(y-45):first;
  for(let x=0;x<n;x++){
   const i=(row+x)*4;
   const distance=Math.min(x-Math.min(first,rim),last-x);
   const rough=edge[row+x]/255;
   if(distance < -8 || (k===1&&y>340)){d[i+3]=0;continue}
   const r=src[i],g=src[i+1],b=src[i+2];
   const dx=Math.abs(x-(k===3?258:261));
   // A narrow transition at the actual silhouette keeps specular highlights
   // opaque inside the crown, including both sides of the parting.
   const bg=x<256?190:177;
   const depth=ramp(0,6,distance)*ramp(23,34,y);
   const silhouette=clamp((bg-8-g)/(bg-65))*ramp(-8,0,distance);
   const solid=mix(silhouette,1,depth*(1-ramp(149,183,g)*ramp(163,240,y)));
   const partition=ramp(27,43,y)*(1-ramp(80,93,y))*(1-ramp(12,46,dx));
   const skin=clamp((166-r)/104);
   const side=skin*ramp(.005,.30,rough);
   const cheekLimit=mix(51,77,ramp(154,219,y));
   const facialArea=(1-ramp(cheekLimit,cheekLimit+21,dx))*ramp(84,120,y);
   let a=mix(Math.max(solid,partition),side,facialArea);
   const lower=ramp(204,250,y);
   const jaw=mix(130,163,ramp(293,319,y));
   a=mix(a,Math.min(solid,clamp((jaw-r)/74)),lower*(1-ramp(92,115,dx)));
   if(k===1)a*=1-ramp(308,331,y);
   // Estimate the intensity of skin visible between fine vertical hairs.
   // Local horizontal contrast rejects the eyebrows, which run horizontally.
   const fringe=ramp(83,108,y)*(1-ramp(176,190,y))*(1-ramp(44,66,dx));
   if(fringe>0){
    let light=g;
    for(let j=-5;j<=5;j++)light=Math.max(light,src[i+4*j+1]);
    const detail=clamp((light-g-3)/92);
    const relative=clamp((Math.max(light,162)-g-4)/121);
    const brow=ramp(144,164,y)*ramp(8,25,dx);
    const strands=mix(relative,detail,brow);
    const tip=1-ramp(163,185,y);
    const opacity=strands*tip;
    a=mix(a,opacity,fringe);
   }
   // Avoid carrying any part of the original eyes, eyebrows or jaw.
   const eyeMask=ramp(150,174,y)*(1-ramp(212,253,y))*(1-ramp(47,65,dx));
   a*=1-eyeMask;
   if(y>210)a*=1-ramp(210,240,y)*(1-ramp(30,47,dx));
   if(k===3)a*=1-ramp(243,292,y)*(1-ramp(35,52,dx));
   // A partially transparent pixel already contains some of the old
   // backdrop. Recover a dark strand colour before compositing it again.
   const glare=ramp(91,185,g)*(1-ramp(5,29,distance));
   const spill=Math.max(1-ramp(.52,.995,a),fringe*ramp(94,151,g),glare*.69);
   const strand=clamp(g*.35,21,51);
   d[i]=mix(r,strand+9,spill);
   d[i+1]=mix(g,strand,spill);
   d[i+2]=mix(b,strand+1,spill);
   d[i+3]=Math.round(255*a);
  }
 }
 return p;
}
// Bright hair against the studio light is indistinguishable from the wall
// by colour alone. These left contour samples are 6 reference pixels apart.
const leftContours={
 2:[248,228,217,212,207,202,189,180,177,173,169,166,162,159,157,154,151,147,144,141,138,136,134,132,131,129,127,127,126,121,117,116,120,120,114,113],
 4:[212,208,199,190,178,175,167,161,160,155,145,141,141,142,133,125,115,111,106,106,107,108,110,112,107,99,94,92,90,83,82,84,88,84,80,75]
};
function leftBoundary(k,y){
 const points=leftContours[k];
 const at=clamp((y-28)/6,0,points.length-1);
 const i=Math.floor(at);
 return mix(points[i],points[Math.min(i+1,points.length-1)],at-i);
}
// Blend the traced boundary with pixel luminance to retain fine strands and translucent fringe.
function segment(k){
 const img=pictures[k], n=img.width, c=buffer(n), g=c.getContext('2d',{willReadFrequently:true});
 g.scale(n/512,n/512);g.fill(new Path2D(cuts[k].hair));
 const a=g.getImageData(0,0,n,n).data;
 const edge=softMask(a,n,Math.round(n*(k>=6?.012:.014)));
 g.drawImage(img,0,0,512,512);
 const pix=g.getImageData(0,0,n,n), d=pix.data;
 if(k===1||k===3)return masks[k]=straightMatte(pix,k,edge);
 const highlights=k===0?[[192,86,26,44],[144,189,21,18]]:k===2?[[202,61,18,30],[160,209,34,23],[155,356,14,39]]:[[178,90,29,26],[139,145,25,49],[131,222,19,39]];
 for(let i=0;i<d.length;i+=4){
  const x=(i/4%n)*512/n,y=Math.floor(i/4/n)*512/n;
  const luminance=d[i]*.32+d[i+1]*.57+d[i+2]*.11;
  const center=ramp(164,198,x)*(1-ramp(328,356,x))*ramp(74,115,y)*(1-ramp(288,314,y));
  let alpha=edge[i/4]/255;
  if(k>=6){
   const weight=mensMask(k,x,y,luminance,alpha,d[i],d[i+2]);
   if(weight<.99){
    const spill=(1-weight)*.56;
    for(let j=0;j<3;j++)d[i+j]=Math.max(10,d[i+j]*(1-spill));
   }
   d[i+3]=Math.round(weight*255);continue;
  }
  const fringe=cuts[k].bangs?ramp(99,133,y)*(1-ramp(167,190,y))*(1-ramp(44,69,Math.abs(x-258))):0;
  const dark=clamp((mix(180,156,center)-luminance)/44);
  const veil=Math.min(1,alpha*1.5)*clamp((176-luminance)/77);
  const core=clamp((alpha-.6)*2.6);
  alpha=core+(1-core)*dark*clamp((alpha-.025)*4);
  if(center&&a[i+3]===0)alpha*=mix(1,clamp((edge[i/4]/255-.18)*3.3),center);
  alpha=mix(alpha,veil,fringe);
  const high=clamp((216-x)/24)*clamp((190-y)/40)*clamp((edge[i/4]-90)/87);
  const limit=k===2||k===4?184:198;
  alpha*=mix(Math.max(high,clamp((limit-luminance)/48)),1,center*(1-ramp(197,223,y)));
  if(y>200&&x>185&&x<348){
   const neck=clamp((y-210)/40)*clamp((x-185)/25)*clamp((348-x)/25);
   const limit=[140,116,147,108,136,120][k];
   alpha*=1-neck*clamp((luminance-limit+36)/36);
  }
  if(k===2||k===4){
   const outside=clamp((Math.abs(x-258)-76)/42);
   alpha*=1-outside*clamp((luminance-128)/44);
  }
  if(k===2||k===5){
   const width=k===2?49:44;
   alpha*=1-clamp((y-(k===2?143:166))/12)*clamp((width+5-Math.abs(x-261))/7)*clamp((212-y)/14);
  }
  const inside=clamp((edge[i/4]-135)/106);
  const specular=clamp((216-x)/32)*clamp((226-y)/34);
  alpha=Math.max(alpha,inside*specular);
  if(k===0||k===2||k===4){
   for(const [cx,cy,rx,ry] of highlights){
    if(Math.abs(x-cx)>rx*2||Math.abs(y-cy)>ry*2)continue;
    alpha=Math.max(alpha,clamp(2-((x-cx)/rx)**2-((y-cy)/ry)**2)*clamp((edge[i/4]-55)/127));
   }
  }
  if(k===4){
   // Keep the curls, discard the light neckline and shoulder of the source.
   const end=clamp((y-335)/38);
   alpha*=1-end*clamp((luminance-80)/56);
   alpha*=clamp((403-y)/18);
   if(x<180||y<60)alpha*=1-clamp((luminance-154)/48)*clamp((53-(d[i]-d[i+2]))/24);
   if(y>310&&alpha<.96){
    const loss=(1-alpha)*.43;
    for(let j=0;j<3;j++)d[i+j]*=1-loss;
   }
   alpha*=1-ramp(116,155,y)*(1-ramp(177,201,y))*(1-ramp(42,64,Math.abs(x-262)))*ramp(85,160,luminance);
  }
  // Light reflected by hair is warmer than the pale studio wall. Suppress
  // neutral patches around the outline without removing the warm strands.
  const border=edge[i/4]/255;
  const boundary=1-ramp(.52,.96,border);
  const tint=d[i]-d[i+2];
  const wall=ramp(124,178,luminance)*(1-ramp(35,59,tint));
  const leftSide=(1-ramp(194,245,x))*ramp(21,37,y)*(1-ramp(203,237,y));
  const warm=k===2||k===4;
  alpha*=1-wall*boundary;
  if(warm){
   const dist=x-leftBoundary(k,y);
   const protectedHair=ramp(0,k===2?6:15,dist)*ramp(.12,.65,border);
   const bg=wall*(1-protectedHair);
   alpha=mix(alpha,Math.max(alpha*(1-bg),protectedHair),leftSide);
   const reflection=leftSide*ramp(130,195,luminance)*protectedHair;
   for(let j=0;j<3;j++)d[i+j]*=1-reflection*.23;
   const part=ramp(26,59,y)*(1-ramp(61,84,y))*(1-ramp(14,48,Math.abs(x-254)));
   alpha=Math.max(alpha,part*border);
  }
  const spill=(1-ramp(.38,.995,alpha))*ramp(64,160,luminance);
  for(let j=0;j<3;j++)d[i+j]*=1-spill*.61;
  d[i+3]=Math.round(alpha*255);
 }
 masks[k]=pix;return pix;
}
const shades=[[22,20,23],[51,33,29],[86,49,35],[157,100,65],[121,95,81],[104,34,51],[106,104,105]];
let layer,layerKey='',base=null,pose=null;
const defaults=()=>({size:100,width:100,angle:0,x:0,y:0});
let shift=defaults(),comparing=false,editing=false;
function hairLayer(k,t){
 const key=k+':'+t+':'+(base?'photo':'model');
 if(layerKey===key)return layer;
 const source=masks[k]||segment(k);
 const p=new ImageData(new Uint8ClampedArray(source.data),source.width,source.height),d=p.data;
 if(t!==products[k].tone){
  const ref=[53,42,75,40,78,49,32,35,44,33,47,87][k];
  const target=shades[t];
  for(let i=0;i<d.length;i+=4){
   if(!d[i+3])continue;
   const value=d[i]*.32+d[i+1]*.57+d[i+2]*.11;
   const light=clamp((value-ref)/(240-ref));
   for(let j=0;j<3;j++){
    const middle=target[j];
    const peak=[183,195,227,252,237,213,235][t];
    d[i+j]=value<ref?middle*Math.pow(value/ref,.86):middle+(peak-middle)*Math.pow(light,1.22);
   }
  }
 }
 if(base&&pose?.lighting)matchLighting(p,k,pose.lighting);
 layer=buffer(p.width);layer.getContext('2d').putImageData(p,0,0);layerKey=key;
 return layer;
}
const modelPose={x:261,y:188,span:74,rotation:0};
const hairSurface=buffer(1200);
// Fill the space behind the jaw with the darker, inner hair layer. Never draw
// this backing over the face itself. Fade it out before it reaches the neck.
function innerHair(k,fit){
 if(!fit.jaw||k===1||k===3||k>=5)return;
 const strength=clamp(1-Math.hypot(shift.x,shift.y)/fit.span-Math.abs(shift.size-100)/32-Math.abs(shift.angle)/25);
 if(!strength)return;
 ctx.save();
 const boundary=new Path2D();
 boundary.rect(0,0,512,512);
 const span=fit.span;
 const jaw=fit.jaw.map(([x,y])=>[x+(x-fit.x)*.028,y+(y-fit.y)*.02]);
 boundary.moveTo(...jaw[0]);
 for(const p of jaw.slice(1))boundary.lineTo(...p);
 boundary.lineTo(fit.x+span*1.15,fit.y-span*.9);
 boundary.lineTo(fit.x-span*1.15,fit.y-span*.9);
 boundary.closePath();
 ctx.clip(boundary,'evenodd');
 ctx.translate(fit.x,fit.y);
 ctx.rotate(fit.rotation);
 ctx.scale(span,fit.up);
 const rgb=shades[color].map(v=>Math.round(v*.36));
 const tone=alpha=>'rgba('+rgb.join(',')+','+alpha+')';
 for(const side of [-1,1]){
  ctx.save();ctx.scale(side,1);
  const depth=k===1?1.65:2.04;
  const ink=ctx.createLinearGradient(.58,0,1.41,0);
  ink.addColorStop(0,tone(0));ink.addColorStop(.27,tone(.95));ink.addColorStop(.74,tone(.98));ink.addColorStop(1,tone(0));
  ctx.beginPath();ctx.moveTo(.64,.34);ctx.lineTo(1.28,.30);
  ctx.quadraticCurveTo(1.42,depth-.18,.71,depth);
  ctx.lineTo(.58,1.25);ctx.closePath();
  ctx.globalAlpha=strength*.72;ctx.fillStyle=ink;ctx.fill();
  ctx.restore();
 }
 ctx.restore();
}
function drawWornHair(k,where,wig){
 const info=cuts[k], [ex,ey]=info.eyes;
 const angle=where.rotation+shift.angle*Math.PI/180;
 const sx=where.span/info.span*shift.size/100*shift.width/100;
 const sy=where.up/info.span*shift.size/100;
 const g=hairSurface.getContext('2d',{willReadFrequently:true});
 g.resetTransform();g.clearRect(0,0,1200,1200);
 g.setTransform(1200/512,0,0,1200/512,0,0);
 g.translate(where.x+shift.x,where.y+shift.y);
 g.rotate(angle);
 g.scale(sx,sy);
 // Anchor bangs to the eyes. Below the jaw ease long strands back towards gravity.
 const long=k===0||k===3, jaw=ey+info.span*1.12;
 const extra=long?clamp((550-where.y-shift.y)/sy+ey+Math.abs(angle)*200-512,0,240):0;
 const drift=clamp(Math.sin(angle)*.76*sy/sx,-.8,.8);
 const ratio=wig.height/512;
 const headroom=(where.y-14)/((ey-15)*where.up/info.span);
 const crown=Math.min(where.crown,clamp(headroom,.87,1.03));
 g.drawImage(wig,0,0,wig.width,ey*ratio,-ex,-ey*crown,512,ey*crown+.4);
 g.drawImage(wig,0,ey*ratio,wig.width,(jaw-ey)*ratio,-ex,0,512,jaw-ey+.4);
 const length=512-jaw+extra;
 // Use one continuous lower layer. Overlapping strips leave tiny horizontal
 // lines along translucent edges, especially with a tilted head.
 g.translate(0,jaw-ey);
 g.transform(1,0,long?drift*.76:k===2||k===4?drift*.4:0,1,0,0);
 g.drawImage(wig,0,jaw*ratio,wig.width,(512-jaw)*ratio,-ex,0,512,length);
 if(where.glasses){
  // Keep the front of the glasses visible when hair overlaps the temples.
  g.setTransform(1200/512,0,0,1200/512,0,0);
  g.translate(where.x,where.y);g.rotate(where.rotation);
  g.scale(where.span,where.up*.62);g.globalCompositeOperation='destination-out';
  for(const side of [-1,1]){
   const cx=side*.49;
   const lens=g.createRadialGradient(cx,.09,.28,cx,.09,.63);
   lens.addColorStop(0,'#000');lens.addColorStop(.58,'#000');lens.addColorStop(1,'transparent');
   g.fillStyle=lens;g.fillRect(cx-.64,-.56,1.28,1.3);
  }
  g.globalCompositeOperation='source-over';
 }
 innerHair(k,where);
 ctx.save();
 ctx.shadowColor='rgba(28,12,8,.26)';
 ctx.shadowBlur=5*clamp(sy,.7,1.5);
 ctx.shadowOffsetY=3*sy;ctx.shadowOffsetX=-where.lighting.direction*3;
 ctx.drawImage(hairSurface,0,0,512,512);
 ctx.restore();
}
function paint(){
 if(!pictures.length)return;
 const k=selected, plain=!base&&!Object.keys(shift).some(key=>shift[key]!==defaults()[key]);
 ctx.setTransform(canvas.width/512,0,0,canvas.height/512,0,0);
 ctx.drawImage(base||(plain&&!comparing?pictures[k]:pictures[k>=6?13:12]),0,0,512,512);
 if(base&&!pose)return;
 if(comparing||plain&&color===products[k].tone)return;
 if(base)return drawWornHair(k,pose,hairLayer(k,color));
 const info=cuts[k], where=plain?{...info,x:info.eyes[0],y:info.eyes[1],rotation:0}:k>=6?{x:260,y:204,span:89,rotation:0}:modelPose;
 const scale=(where.up||where.span)/info.span*shift.size/100;
 ctx.save();
 ctx.translate(where.x+shift.x,where.y+shift.y);
 ctx.rotate(where.rotation+shift.angle*Math.PI/180);
 ctx.scale(where.span/info.span*shift.size/100*shift.width/100,scale);
 const wig=hairLayer(k,color);
 if(!plain&&(k===0||k===3)){
  const tail=clamp((512-where.y)/scale+info.eyes[1]+Math.abs(where.rotation)*185-512,0,125);
  const split=wig.height*340/512;
  ctx.drawImage(wig,0,0,wig.width,split,-info.eyes[0],-info.eyes[1],512,340);
  ctx.drawImage(wig,0,split-1,wig.width,wig.height-split+1,-info.eyes[0],339-info.eyes[1],512,173+tail);
 }else ctx.drawImage(wig,-info.eyes[0],-info.eyes[1],512,512);
 ctx.restore();
}
let initDetector;
function addScript(file,doc=document){
 return new Promise((resolve,reject)=>{
  const s=doc.createElement('script');s.onload=resolve;s.onerror=reject;
  s.src=window.offlineScripts?.[file]||new URL('assets/'+file+'.js',location.href).href;
  doc.head.append(s);
 });
}
async function detector(){
 // The fallback uses an older TF runtime. Isolate its global registry.
 const frame=document.createElement('iframe');frame.hidden=true;document.body.append(frame);
 const doc=frame.contentDocument;
 await Promise.all([addScript('face-api.min',doc),addScript('weights',doc)]);
 const {faceapi,models,Uint8Array}=frame.contentWindow;
 await faceapi.tf.setBackend('cpu');
 for(const [name,[spec,data]] of Object.entries(models)){
  const bytes=Uint8Array.from(atob(data),x=>x.charCodeAt(0));
  const map=faceapi.tf.io.decodeWeights(bytes.buffer,spec);
  faceapi.nets[name].loadFromWeightMap(map);
 }
 frame.contentWindow.models=null;
 return {faceapi,doc};
}
async function legacyFaces(photo){
 initDetector??=detector();const {faceapi,doc}=await initDetector;
 const scale=Math.min(1,780/Math.max(photo.width,photo.height));
 const input=doc.createElement('canvas');
 input.width=Math.round(photo.width*scale);input.height=Math.round(photo.height*scale);
 input.getContext('2d').drawImage(photo,0,0,input.width,input.height);
 for(const inputSize of [320,512]){
  const matches=await faceapi.detectAllFaces(input,new faceapi.TinyFaceDetectorOptions({inputSize,scoreThreshold:.40})).withFaceLandmarks(true);
  if(!matches.length)continue;
  return matches.map(match=>{
  const p=match.landmarks.positions;
  const eye=i=>[0,1,2,3,4,5].reduce((v,j)=>({x:v.x+p[i+j].x/6,y:v.y+p[i+j].y/6}),{x:0,y:0});
  const left=eye(36),right=eye(42);
  const length=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)/scale;
  const span=length(left,right)*.5+length(p[0],p[16])*.224;
  return {x:(left.x+right.x)/2/scale,y:(left.y+right.y)/2/scale,span,rotation:Math.atan2(right.y-left.y,right.x-left.x)};
  }).sort((a,b)=>a.x-b.x);
 }
 return [];
}
function frame(photo,face){
 const w=photo.width,h=photo.height;
 const short=Math.min(w,h),ideal=face?Math.max(face.span*7.1,(face.up||face.span)*7.2):short;
 const side=Math.min(short,ideal);
 const offset=(center,n)=>clamp(center,0,n-side);
 const x=offset(face?face.x-side*.5:(w-side)*.5,w);
 const y=offset(face?face.y-side*.38:(h-side)*.5,h);
 const c=buffer(1200),g=c.getContext('2d'),zoom=c.width/side;
 g.fillStyle='#eaded6';g.fillRect(0,0,c.width,c.height);
 g.drawImage(photo,-x*zoom,-y*zoom,w*zoom,h*zoom);
 layerKey='';base=c;pose=face?{x:(face.x-x)*512/side,y:(face.y-y)*512/side,span:face.span*512/side,
  up:(face.up||face.span)*512/side,rotation:face.rotation,turned:face.turned}:null;
 if(pose){
  pose.jaw=face.jaw?.map(([a,b])=>[(a-x)*512/side,(b-y)*512/side]);
  measureScene(base,pose);
 }
}
