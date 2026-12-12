// All inference runs on this device. Decode the local model files just once.
let geometryReady;
async function loadGeometry(){
 if(!window.fitModels)await Promise.all([addScript('tf.min'),addScript('mesh-data')]);
 await tf.setBackend('cpu');
 const models={};
 for(const [key,{modelTopology,weightSpecs,bytes}] of Object.entries(window.fitModels)){
  const weightData=Uint8Array.from(atob(bytes),ch=>ch.charCodeAt(0)).buffer;
  models[key]=await tf.loadGraphModel(tf.io.fromMemory({modelTopology,weightSpecs,weightData}));
 }
 window.fitModels=null;
 return models;
}
// Crop in a square coordinate system, without stretching portrait or landscape photos.
function cropFace(photo,size,x,y,side,rotation=0){
 const c=buffer(size),g=c.getContext('2d');
 g.fillStyle='#808080';g.fillRect(0,0,size,size);
 g.translate(size/2,size/2);g.scale(size/side,size/side);g.rotate(-rotation);
 g.translate(-x,-y);g.drawImage(photo,0,0);
 return {c,toPhoto:g.getTransform().inverse()};
}
function infer(model,c,detector=false){
 return tf.tidy(()=>{
  let t=tf.browser.fromPixels(c).toFloat().expandDims(0);
  t=detector?t.div(127.5).sub(1):t.div(255);
  const results=model.execute(t);
  return Object.fromEntries(results.map(v=>[v.size,v.dataSync()]));
 });
}
function regions(model,photo,cx,cy,side,rotation=0){
 const {c,toPhoto}=cropFace(photo,256,cx,cy,side,rotation);
 const out=infer(model,c,true),candidates=[];
 // Decode the two BlazeFace grids with 2 and 6 anchors per cell.
 for(const [grid,n] of [[16,2],[8,6]]){
  const count=grid*grid*n, logit=out[count],box=out[16*count],stride=256/grid;
  for(let i=0;i<count;i++){
   if(logit[i]<-.2)continue;
   const j=i*16,cell=Math.floor(i/n);
   const x=(cell%grid+.5)*stride+box[j],y=(Math.floor(cell/grid)+.5)*stride+box[j+1];
   const width=(box[j+2]+box[j+3])/2;
   const angle=rotation+Math.atan2(box[j+7]-box[j+5],box[j+6]-box[j+4]);
   const p=toPhoto.transformPoint({x,y});
   if(width<14||p.x<0||p.x>photo.width||p.y<0||p.y>photo.height)continue;
   candidates.push({x:p.x,y:p.y,size:width*side/256,angle,score:1/(1+Math.exp(-logit[i]))});
  }
 }
 const found=[];
 for(const box of candidates.sort((a,b)=>b.score-a.score)){
  if(found.some(b=>Math.hypot(box.x-b.x,box.y-b.y)<.55*Math.max(b.size,box.size)))continue;
  found.push(box);
 }
 return found.sort((a,b)=>b.score*b.size-a.score*a.size);
}
function meshPoints(model,photo,box){
 const {c,toPhoto}=cropFace(photo,192,box.x,box.y,box.size*1.47,box.angle);
 const result=infer(model,c),raw=result[1404];
 if(!(result[1][0]>.75))return null;
 return Array.from({length:468},(_,i)=>toPhoto.transformPoint({x:raw[3*i],y:raw[3*i+1]}));
}


// All measurements are projected onto the person's eye line and its perpendicular.
// 74, 162, 63 and 129 are the reference eye span, cheek width, upper face and
// lower face measurements on the 512px template, not dimensions of the input.
function fitMesh(p){
 const mean=(...ids)=>({
  x:ids.reduce((s,i)=>s+p[i].x,0)/ids.length,
  y:ids.reduce((s,i)=>s+p[i].y,0)/ids.length
 });
 const left=mean(33,133,159,145,158,153),right=mean(362,263,386,374,385,380);
 const x=(left.x+right.x)/2,y=(left.y+right.y)/2;
 const rotation=Math.atan2(right.y-left.y,right.x-left.x);
 const u=Math.cos(rotation),v=Math.sin(rotation);
 const horizontal=q=>(q.x-x)*u+(q.y-y)*v;
 const vertical=q=>(q.y-y)*u-(q.x-x)*v;
 const eyes=horizontal(right)-horizontal(left);
 const temples=mean(127,234,93),opposite=mean(356,454,323);
 const width=horizontal(opposite)-horizontal(temples);
 const upper=-vertical(p[10]),lower=vertical(p[152]);
 if(!(eyes>6&&width>eyes*1.45&&width<eyes*3.45&&lower>eyes*.86&&upper>eyes*.15))return null;
 const span=74*(.74*width/161+.26*eyes/76);
 const up=clamp(74*(.57*upper/63+.43*lower/129),span*.75,span*1.35);
 const offset=clamp((horizontal(temples)+horizontal(opposite))*.23,-span*.18,span*.18);
 const turned=Math.abs(horizontal(p[1]))>width*.155;
 const jaw=[127,234,93,132,58,172,136,150,149,176,148,152,377,400,378,379,365,397,288,361,323,454,356].map(i=>[p[i].x,p[i].y]);
 return {x:x+offset*u,y:y+offset*v,span,up,rotation,turned,jaw};
}
const nextPaint=()=>new Promise(resolve=>setTimeout(resolve,16));
async function findFaces(photo,active=()=>true){
 try{
  geometryReady??=loadGeometry();
  const {blazeface,facemesh}=await geometryReady;
  const w=photo.width,h=photo.height,side=Math.max(w,h);
  for(const zoom of [1,1.5,.64]){
   await nextPaint();
   if(!active())return [];
   const boxes=regions(blazeface,photo,w/2,h/2,side*zoom);
   const faces=[];
   for(const b of boxes.slice(0,8)){
    await nextPaint();
    if(!active())return [];
    const points=meshPoints(facemesh,photo,b);
    const fit=points&&fitMesh(points);
    if(fit&&!faces.some(f=>Math.hypot(f.x-fit.x,f.y-fit.y)<Math.max(f.span,fit.span)))faces.push(fit);
   }
   if(faces.length)return faces.sort((a,b)=>a.x-b.x);
  }
 }catch(e){geometryReady=null;console.warn('面部轮廓定位不可用，尝试备用定位',e)}
 if(!active())return [];
 return legacyFaces(photo);
}

// Sample the two cheeks and the upper forehead in eye-aligned coordinates.
function measureScene(image,fit){
 const c=buffer(256),g=c.getContext('2d',{willReadFrequently:true});
 g.translate(128,128);g.scale(64/fit.span,64/fit.up);
 g.rotate(-fit.rotation);g.drawImage(image,-fit.x,-fit.y,512,512);
 const rgba=g.getImageData(0,0,256,256).data;
 function light(x,y,r){
  let sum=0,n=0;
  for(let j=y-r;j<=y+r;j++)for(let i=x-r;i<=x+r;i++){
   const ptr=4*((128+j)*256+128+i);
   if(!rgba[ptr+3])continue;
   sum+=rgba[ptr]*.3+rgba[ptr+1]*.6+rgba[ptr+2]*.1;n++;
  }
  return n?sum/n:null;
 }
 const left=light(-40,25,8)??155,right=light(40,25,8)??155;
 const brow=light(0,-42,7)??(left+right)/2;
 // Look below the eyes for two continuous dark rims. Checking both sides
 // avoids interpreting a single shadow or an eyebrow as eyeglasses.
 function lowerRim(side,ref){
  let hits=0;
  for(let x=14;x<=52;x+=3){
   for(let y=13;y<=36;y++){
    const value=light(side*x,y,1);
    if(value!=null&&value<ref*.55){hits++;break}
   }
  }
  return hits>=7;
 }
 fit.glasses=lowerRim(-1,left)&&lowerRim(1,right);
 fit.lighting={exposure:clamp((left+right+brow)/585,.68,1.07),direction:clamp((right-left)/65,-1,1)};
 // Search for a consistent darkening across the forehead. Ignore shadows and
 // cropped foreheads when there is no reliable boundary.
 const heights=[];
 for(const col of [-16,-8,0,8,16]){
  const ref=light(col,-43,4);
  if(!ref||ref<58)continue;
  for(let y=51;y<=99;y+=2){
   const value=light(col,-y,3),above=light(col,-y-5,3);
   if(value&&above&&value<ref*.65&&above<ref*.58){heights.push(y);break}
  }
 }
 heights.sort((a,b)=>a-b);
 const line=heights[Math.floor(heights.length/2)];
 fit.crown=heights.length>=3?clamp((line-6)/76,.85,1.02):.96;
}
function matchLighting(p,k,{exposure,direction}){
 const {data:d,width:n}=p;
 for(let i=0;i<d.length;i+=4){
  if(!d[i+3])continue;
  const x=(i/4%n)/n;
  const luma=d[i]*.30+d[i+1]*.59+d[i+2]*.11;
  const highlight=clamp((luma-60)/125);
  const side=clamp((.54-x)*4);
  const soften=(k===0?.26:.16)*side*highlight*clamp(1+direction*.8,.35,1.35);
  const illumination=(.28+.72*exposure)*(1-soften)*(1+(x-.5)*direction*.44);
  const edge=1-d[i+3]/255;
  const gain=illumination*(1-edge*highlight*.32);
  for(let j=0;j<3;j++)d[i+j]=gain*(d[i+j]*.94+luma*.06)+3;
 }
}
