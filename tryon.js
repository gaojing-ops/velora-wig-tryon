// Face coordinates and editable hair boundaries use a 512px reference square.
const cuts = [
 {eyes:[266,167],span:63,hair:'M99 512 Q45 452 106 411 Q129 382 101 343 Q78 306 130 252 Q102 209 142 167 Q170 6 267 13 Q337 14 375 144 Q429 201 395 235 Q395 258 425 291 Q444 322 407 366 Q461 428 426 512 L309 512 Q363 461 340 383 Q325 338 314 296 Q310 273 315 257 Q334 226 337 199 Q308 177 305 135 Q298 86 271 92 Q218 95 218 137 Q220 174 198 201 Q201 229 221 257 Q218 303 245 355 Q290 405 225 449 Q202 471 231 512 Z'},
 {eyes:[261,188],span:74,hair:'M224 313 Q178 352 131 288 Q100 232 143 129 Q177 15 256 22 Q364 9 393 207 Q408 341 303 322 Q323 298 315 289 Q341 262 343 217 Q315 195 309 172 Q266 191 208 175 Q203 199 182 220 Q187 260 210 288 L210 304 Z',bangs:true},
 {eyes:[261,187],span:73,hair:'M252 436 Q193 462 99 395 Q88 375 135 348 Q106 287 127 230 Q98 215 107 202 Q122 195 124 169 Q159 21 257 23 Q372 19 394 187 Q405 206 424 210 Q414 230 392 231 Q418 280 392 353 Q400 376 449 369 Q403 456 266 443 Q325 385 306 300 Q338 262 340 234 Q301 211 302 163 Q296 102 265 98 Q218 108 219 159 Q222 201 183 233 Q184 269 210 294 Q223 336 214 371 Q212 397 252 436 Z'},
 {eyes:[258,187],span:74,hair:'M100 512 Q132 358 139 161 Q158 15 255 21 Q365 17 379 212 Q389 384 434 512 L323 512 Q307 404 302 297 Q341 259 336 216 Q319 199 308 175 Q265 190 204 176 Q199 200 182 216 Q181 257 210 294 Q223 392 218 512 Z',bangs:true},
 {eyes:[262,189],span:74,hair:'M240 393 Q128 426 90 352 Q28 285 106 154 Q114 49 228 19 Q335 0 405 99 Q421 140 458 230 Q457 363 377 383 Q322 402 296 380 Q316 323 303 297 Q338 257 344 225 Q324 191 302 177 Q279 175 275 154 Q268 168 246 171 Q195 166 181 213 Q181 260 211 297 Q226 353 240 393Z',bangs:true},
 {eyes:[261,189],span:72,hair:'M171 224 L154 184 Q115 140 160 90 Q213 -3 306 25 Q402 50 379 188 L360 192 L344 226 Q344 125 294 111 Q273 149 228 173 L211 174 Q180 188 171 224Z'}
];
const $=s=>document.querySelector(s);
const canvas=$('#portrait'), ctx=canvas.getContext('2d');
const pictures=[], masks=[], hero=new Image(), sheet=new Image();
const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
const buffer=(w=512,h=w)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const loadImages=async()=>{
 hero.src=window.heroURL;sheet.src=window.sheetURL;
 await Promise.all([hero.decode(),sheet.decode()]);
 pictures.push(hero);
 for(let k=0;k<6;k++){
  const c=buffer();c.getContext('2d').drawImage(sheet,512*(k%3)+1,Math.floor(k/3)*512+1,510,510,0,0,512,512);
  pictures.push(c);
 }
};
// Blend the traced boundary with pixel luminance to retain fine strands and translucent fringe.
function segment(k){
 const img=pictures[k], n=img.width, c=buffer(n), g=c.getContext('2d',{willReadFrequently:true});
 g.scale(n/512,n/512);g.fill(new Path2D(cuts[k].hair));
 const a=g.getImageData(0,0,n,n).data;
 g.clearRect(0,0,512,512);g.filter='blur('+Math.round(n*0.012)+'px)';g.fill(new Path2D(cuts[k].hair));g.filter='none';
 const edge=g.getImageData(0,0,n,n).data;
 g.drawImage(img,0,0,512,512);
 const pix=g.getImageData(0,0,n,n), d=pix.data;
 const highlights=k===0?[[192,86,26,44],[144,189,21,18]]:k===2?[[202,61,18,30],[160,209,34,23],[155,356,14,39]]:[[178,90,29,26],[139,145,25,49],[131,222,19,39]];
 for(let i=0;i<d.length;i+=4){
  const x=(i/4%n)*512/n,y=Math.floor(i/4/n)*512/n;
  const luminance=d[i]*.32+d[i+1]*.57+d[i+2]*.11;
  const center=x>185&&x<340&&y>90&&y<306;
  let alpha=edge[i+3]/255;
  const fringe=cuts[k].bangs&&center&&y>119&&y<185&&x>200&&x<315;
  const cutoff=fringe?176:center?156:180;
  const dark=clamp((cutoff-luminance)/(fringe?77:44));
  if(fringe)alpha=Math.min(1,alpha*1.5)*dark;
  else{
   const core=clamp((alpha-.6)*2.6);
   alpha=core+(1-core)*dark*clamp((alpha-.025)*4);
   if(center&&a[i+3]===0)alpha*=clamp((edge[i+3]/255-.18)*3.3);
  }
  const high=clamp((216-x)/24)*clamp((190-y)/40)*clamp((edge[i+3]-90)/87);
  if(y>210||x<186||x>342||y<120){
   const limit=k===3?125:k===2||k===4?184:198;
   alpha*=Math.max(high,clamp((limit-luminance)/48));
  }
  if(y>200&&x>185&&x<348){
   const neck=clamp((y-210)/40)*clamp((x-185)/25)*clamp((348-x)/25);
   const limit=[140,116,147,108,136,120][k];
   alpha*=1-neck*clamp((luminance-limit+36)/36);
  }
  if(k===2||k===4){
   const outside=clamp((Math.abs(x-258)-76)/42);
   alpha*=1-outside*clamp((luminance-128)/44);
  }
  if(k===1||k===3){
   // The sample fringe overlaps eyebrows. Keep strand detail without copying the brows.
   if(y>134&&y<198){
    const brow=clamp((y-144)/14)*clamp((Math.abs(x-260)-10)/14)*clamp((56-Math.abs(x-260))/10);
    const contrast=clamp(((d[i-8]+d[i+8])*.5-d[i]-4)/38);
    alpha*=1-brow*(1-contrast);
    alpha*=1-clamp((y-176)/8)*clamp((59-Math.abs(x-260))/10);
   }
  }
  if(k===2||k===5){
   const width=k===2?49:44;
   alpha*=1-clamp((y-(k===2?143:166))/12)*clamp((width+5-Math.abs(x-261))/7)*clamp((212-y)/14);
  }
  const inside=clamp((edge[i+3]-135)/106);
  if(y<105||x<203&&y<225){
   const specular=clamp((223-x)/32)*clamp((232-y)/34);
   alpha=Math.max(alpha,inside*specular);
  }
  if(k===0||k===2||k===4){
   for(const [cx,cy,rx,ry] of highlights){
    if(Math.abs(x-cx)>rx*2||Math.abs(y-cy)>ry*2)continue;
    alpha=Math.max(alpha,clamp(2-((x-cx)/rx)**2-((y-cy)/ry)**2)*clamp((edge[i+3]-55)/127));
   }
  }
  d[i+3]=Math.round(alpha*255);
 }
 masks[k]=pix;return pix;
}
const shades=[[22,20,23],[51,33,29],[86,49,35],[157,100,65],[121,95,81],[104,34,51]];
let layer,layerKey='',base=null,pose=null;
const defaults=()=>({size:100,width:100,angle:0,x:0,y:0});
let shift=defaults(),comparing=false,editing=false;
function hairLayer(k,t){
 if(layerKey===k+':'+t)return layer;
 const source=masks[k]||segment(k);
 const p=new ImageData(new Uint8ClampedArray(source.data),source.width,source.height),d=p.data;
 if(t!==products[k].tone){
  const ref=[53,42,75,40,78,49][k];
  const target=shades[t];
  for(let i=0;i<d.length;i+=4){
   if(!d[i+3])continue;
   const value=d[i]*.32+d[i+1]*.57+d[i+2]*.11;
   const light=clamp((value-ref)/(240-ref));
   for(let j=0;j<3;j++){
    const middle=target[j];
    const peak=[183,195,227,252,237,213][t];
    d[i+j]=value<ref?middle*Math.pow(value/ref,.86):middle+(peak-middle)*Math.pow(light,1.22);
   }
  }
 }
 layer=buffer(p.width);layer.getContext('2d').putImageData(p,0,0);layerKey=k+':'+t;
 return layer;
}
const modelPose={x:261,y:188,span:74,rotation:0};
function paint(){
 if(!pictures.length)return;
 const k=selected, plain=!base&&!Object.keys(shift).some(key=>shift[key]!==defaults()[key]);
 ctx.setTransform(canvas.width/512,0,0,canvas.height/512,0,0);
 ctx.drawImage(base||(plain&&!comparing?pictures[k]:pictures[6]),0,0,512,512);
 if(comparing||plain&&color===products[k].tone)return;
 const info=cuts[k], where=plain?{...info,x:info.eyes[0],y:info.eyes[1],rotation:0}:pose||modelPose;
 const scale=where.span/info.span*shift.size/100;
 ctx.save();
 ctx.translate(where.x+shift.x,where.y+shift.y);
 ctx.rotate(where.rotation+shift.angle*Math.PI/180);
 ctx.scale(scale*shift.width/100,scale);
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
function addScript(file){
 return new Promise((resolve,reject)=>{
  const s=document.createElement('script');s.onload=resolve;s.onerror=reject;
  s.src='assets/'+file+'.js';document.head.append(s);
 });
}
async function detector(){
 await Promise.all([addScript('face-api.min'),addScript('weights')]);
 await faceapi.tf.setBackend('cpu');
 for(const [name,[spec,data]] of Object.entries(window.models)){
  const bytes=Uint8Array.from(atob(data),x=>x.charCodeAt(0));
  const map=faceapi.tf.io.decodeWeights(bytes.buffer,spec);
  faceapi.nets[name].loadFromWeightMap(map);
 }
 window.models=null;
}
async function findFace(photo){
 initDetector??=detector();await initDetector;
 const scale=Math.min(1,780/Math.max(photo.width,photo.height));
 const input=buffer(Math.round(photo.width*scale),Math.round(photo.height*scale));
 input.getContext('2d').drawImage(photo,0,0,input.width,input.height);
 for(const inputSize of [320,512]){
  const match=await faceapi.detectSingleFace(input,new faceapi.TinyFaceDetectorOptions({inputSize,scoreThreshold:.33})).withFaceLandmarks(true);
  if(!match)continue;
  const p=match.landmarks.positions;
  const eye=i=>[0,1,2,3,4,5].reduce((v,j)=>({x:v.x+p[i+j].x/6,y:v.y+p[i+j].y/6}),{x:0,y:0});
  const left=eye(36),right=eye(42);
  const length=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)/scale;
  const span=length(left,right)*.5+length(p[0],p[16])*.224;
  return {x:(left.x+right.x)/2/scale,y:(left.y+right.y)/2/scale,span,rotation:Math.atan2(right.y-left.y,right.x-left.x)};
 }
 return null;
}
function frame(photo,face){
 const w=photo.width,h=photo.height;
 const short=Math.min(w,h),ideal=face?face.span*7.25:short;
 const side=ideal>short&&ideal<short*1.13?short:Math.min(short*1.55,ideal);
 const offset=(center,n)=>n>=side?clamp(center,0,n-side):clamp(center,n-side,0);
 const x=offset(face?face.x-side*.5:(w-side)*.5,w);
 const y=offset(face?face.y-side*.38:(h-side)*.5,h);
 const c=buffer(1200),g=c.getContext('2d'),zoom=c.width/side;
 g.fillStyle='#eaded6';g.fillRect(0,0,c.width,c.height);
 if(side>Math.min(w,h)){
  const s=Math.min(w,h);g.filter='blur(36px)';g.drawImage(photo,(w-s)/2,(h-s)/2,s,s,-80,-80,1360,1360);g.filter='none';
 }
 g.drawImage(photo,-x*zoom,-y*zoom,w*zoom,h*zoom);
 base=c;pose=face?{x:(face.x-x)*512/side,y:(face.y-y)*512/side,span:face.span*512/side,rotation:face.rotation}:null;
}

