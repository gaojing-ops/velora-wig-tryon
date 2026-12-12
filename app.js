const products=[
 {name:'法式大波浪',price:399,tone:2,tags:['长发','卷发'],bang:'八字刘海'},
 {name:'气质波波头',price:269,tone:1,tags:['短发','直发'],bang:'空气刘海'},
 {name:'层次锁骨发',price:329,tone:3,tags:['中长发','卷发'],bang:'八字刘海'},
 {name:'清纯黑长直',price:359,tone:0,tags:['长发','直发'],bang:'空气刘海'},
 {name:'复古羊毛卷',price:389,tone:2,tags:['中长发','卷发'],bang:'卷刘海'},
 {name:'精灵短发',price:239,tone:1,tags:['短发','直发'],bang:'侧分刘海'},
 {name:'自然短碎',price:259,tone:0,tags:['短发','直发','刘海'],bang:'碎刘海'},
 {name:'商务三七分',price:299,tone:0,tags:['短发','直发','露额'],bang:'侧分'},
 {name:'韩式中分',price:319,tone:1,tags:['中长发','微卷','刘海'],bang:'中分'},
 {name:'清爽寸头',price:219,tone:0,tags:['短发','直发','露额'],bang:'无刘海'},
 {name:'蓬松纹理烫',price:339,tone:1,tags:['短发','微卷','刘海'],bang:'卷刘海'},
 {name:'银灰背头',price:329,tone:6,tags:['短发','直发','露额'],bang:'无刘海'}
];
const tones=['自然黑','黑茶色','巧克力棕','焦糖棕','雾感亚麻','玫瑰酒红','银灰色'];
const categories=['全部','长发','中长发','短发','直发','卷发'];
const mensCategories=['全部','短发','直发','微卷','刘海','露额'];
const paths={
 heart:'M20.75 5.72a5.65 5.65 0 0 0-8 0L12 6.5l-.75-.78a5.65 5.65 0 1 0-8 8L12 22l8.75-8.28a5.65 5.65 0 0 0 0-8Z',
 camera:'M5 6.6h1.9L8.7 4h6.6l1.8 2.6H20a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.6a2 2 0 0 1 2-2Z M16.1 13a4.1 4.1 0 1 1-8.2 0 4.1 4.1 0 0 1 8.2 0',
 upload:'M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4M12 15V3m-5 5 5-5 5 5',
 download:'M3 16v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3M12 3v12m-5-5 5 5 5-5',
 user:'M16 7.5a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4.5 21a7.5 6.5 0 0 1 15 0',
 down:'m6 9 6 6 6-6',expand:'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5',
 lock:'M7 10V7a5 5 0 0 1 10 0v3M6 10h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2ZM12 14v3',
 compare:'M12 2v20M8 5H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3',
 sliders:'M3 6h3m5 0h10M3 12h10m5 0h3M3 18h4m5 0h9M11 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M12 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 filter:'M3 6h10m5 0h3M3 17h3m5 0h10M18 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M11 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 spark:'M9 4Q10 12 17 13Q10 14 9 22Q8 14 1 13Q8 12 9 4ZM18 0Q19 5 23 6Q19 7 18 12Q17 7 13 6Q17 5 18 0Z',
 undo:'M3 5v6h6M3 11a9 9 0 1 1 2 7',check:'m5 12 4.5 4.5L19 7',close:'M6 6l12 12M18 6 6 18',
 copy:'M9 8h10q2 0 2 2v10q0 2-2 2H9q-2 0-2-2V10q0-2 2-2ZM4 16H3q-1 0-1-2V4q0-2 2-2h10q2 0 2 2v1'
};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round" '+(k==='spark'?'fill="currentColor"':'fill="none" stroke="currentColor" stroke-width="1.75"')+'><path d="'+paths[k]+'"/></svg>';
const all=s=>[...document.querySelectorAll(s)];
all('[data-i]').forEach(e=>e.outerHTML=icon(e.dataset.i));
let selected=new URLSearchParams(location.search).get('style')==='men'?6:0;
let color=products[selected].tone,category='全部',fringe='不限',budget='不限',favorites=[],notice;
const inCollection=k=>(k>=6)===(selected>=6);
all('[data-collection]').forEach(b=>b.onclick=()=>{
 const k=b.dataset.collection==='men'?6:0;
 resetFilters();category='全部';wear(inCollection(k)?selected:k);
});
try{const local=JSON.parse(localStorage.getItem('velora-favorites')||'[]');favorites=local.filter(id=>Number.isInteger(id)&&products[id]);}catch{}
const dialog=$('dialog'),content=$('#content');
function toast(s){
 clearTimeout(notice);$('#toast').textContent=s;$('#toast').hidden=false;
 notice=setTimeout(()=>$('#toast').hidden=true,2600);
}
function chip(label,active){return '<button class="chip '+(active?'active':'')+'" aria-pressed="'+active+'">'+label+'</button>'}
function drawList(root,items){
 root.innerHTML=items.map(k=>{
  const p=products[k],chosen=k===selected,liked=favorites.includes(k);
  return '<div class="item"><button class="product '+(chosen?'picked':'')+'" aria-pressed="'+chosen+'" data-wear="'+k+'"><span class="picture"><canvas width="420" height="420"></canvas>'+(chosen?'<span class="check">'+icon('check')+'</span>':'')+'</span><span class="row meta">'+p.name+'<span class="price">¥'+p.price+'</span></span></button><button aria-label="收藏'+p.name+'" class="heart '+(liked?'liked':'')+'" data-like="'+k+'" aria-pressed="'+liked+'">'+icon('heart')+'</button></div>';
 }).join('');
 root.querySelectorAll('[data-wear]').forEach(el=>{
  const k=+el.dataset.wear;
  el.querySelector('canvas').getContext('2d').drawImage(pictures[k],0,0,420,420);
  el.onclick=()=>{if(dialog.open)dialog.close();if(root===content){resetFilters();category='全部'}wear(k)};
 });
 root.querySelectorAll('[data-like]').forEach(el=>el.onclick=()=>{
  const k=+el.dataset.like;
  if(favorites.includes(k))favorites=favorites.filter(id=>id!==k);
  else favorites.push(k);
  try{localStorage.setItem('velora-favorites',JSON.stringify(favorites))}catch{}
  all('[data-like="'+k+'"]').forEach(b=>{b.classList.toggle('liked',favorites.includes(k));b.setAttribute('aria-pressed',favorites.includes(k))});
  count();
  if(dialog.open&&dialog.dataset.kind==='likes')show('likes');
 });
}
function count(){$('#count').hidden=!favorites.length;$('#count').textContent=favorites.length}
function resetFilters(){fringe=budget='不限'}
function drawPicker(){
 count();
 const filtered=budget!=='不限'||fringe!=='不限';
 $('#filter').classList.toggle('on',filtered);
 $('#filter span').textContent=filtered?'已筛选':'筛选';
 all('[data-collection]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.collection==='men')===(selected>=6)));
 $('#categories').innerHTML=(selected>=6?mensCategories:categories).map(t=>chip(t,category===t)).join('');
 all('#categories button').forEach(el=>el.onclick=()=>{
  category=el.textContent;if(category==='全部')resetFilters();drawPicker();
 });
 const choices=products.map((p,i)=>i).filter(i=>{
  const p=products[i];
  return inCollection(i)&&(category==='全部'||p.tags.includes(category))&&(fringe==='不限'||fringe===p.bang)&&(budget==='不限'||(budget==='¥300 以下'?p.price<300:p.price>=300));
 });
 drawList($('#styles'),choices);
 if(!choices.length){
  $('#styles').innerHTML='<div class="empty">没有符合条件的发型<button class="secondary">清除筛选</button></div>';
  $('#styles button').onclick=()=>{category='全部';resetFilters();drawPicker()};
 }
 drawColor();
}
function drawColor(){
 $('#swatches').innerHTML=tones.slice(0,selected>=6?7:6).map((name,i)=>'<button class="swatch" title="'+name+'" aria-label="'+name+'" aria-pressed="'+(i===color)+'" style="--x:'+(0.25+19.9*(i===6?4:i))+'%">'+(i===color?icon('check'):'')+'</button>').join('');
 $('#tone').textContent=tones[color];
 all('.swatch').forEach((b,i)=>b.onclick=()=>{color=i;paint();drawColor();reveal()});
 const p=products[selected];
 $('#summary').innerHTML='<strong>'+p.name+'</strong><span>¥'+p.price+'</span><button class="primary">'+icon('copy')+'复制款式</button>';
 $('#summary button').onclick=async()=>{
  const label='V'+String(selected+1).padStart(3,'0')+' '+p.name+' · '+tones[color]+' · ¥'+p.price;
  try{await navigator.clipboard.writeText(label);toast('已复制款式和发色，可发给店主咨询')}
  catch{show('copy');content.innerHTML='<p>长按或选中下方文字，复制后可发给店主咨询。</p><strong>'+label+'</strong>'}
 };
}
function reveal(){
 if(matchMedia('(max-width:780px)').matches&&canvas.getBoundingClientRect().top<-15)$('#mirror').scrollIntoView({block:'start',behavior:'smooth'});
}
function wear(k){
 if(!inCollection(k)){
  resetFilters();category='全部';shift=defaults();
  if(location.protocol==='https:'||location.protocol==='http:'){
   const url=new URL(location.href);
   if(k>=6)url.searchParams.set('style','men');else url.searchParams.delete('style');
   history.replaceState(null,'',url);
  }
 }
 if(selected!==k){selected=k;color=products[k].tone}
 edit(false);paint();drawPicker();reveal();
 if(original&&!pose&&!dialog.open)pickPerson(!faces.length);
}
function edit(on){
 editing=on;$('#adjust').hidden=!on;
 $('#tune').setAttribute('aria-expanded',on);
 $('.stage').classList.toggle('adjusting',on);
 if(on)all('#adjust input').forEach(b=>{b.value=shift[b.id];b.nextElementSibling.textContent=b.value+(b.id==='angle'?'°':'%')});
 paint();
}
all('#adjust input').forEach(b=>b.oninput=()=>{shift[b.id]=+b.value;b.nextElementSibling.textContent=b.value+(b.id==='angle'?'°':'%');paint()});
$('#tune').onclick=()=>edit(true);$('#done').onclick=()=>edit(false);$('#reset').onclick=()=>{shift=defaults();edit(true)};
let drag;
canvas.onpointerdown=e=>{
 if(!editing)return;
 canvas.setPointerCapture(e.pointerId);
 drag={x:e.clientX,y:e.clientY,dx:shift.x,dy:shift.y};
};
canvas.onpointermove=e=>{
 if(!drag||!editing)return;
 shift.x=clamp(drag.dx+(e.clientX-drag.x)*512/canvas.clientWidth,-380,380);
 shift.y=clamp(drag.dy+(e.clientY-drag.y)*512/canvas.clientHeight,-380,380);
 paint();
};
canvas.onlostpointercapture=()=>drag=null;
const compare=$('#compare');
function compareEnd(){if(comparing){comparing=false;paint()}}
compare.onpointerdown=e=>{compare.setPointerCapture(e.pointerId);comparing=true;paint()};
compare.oncontextmenu=e=>e.preventDefault();
compare.onpointerup=compare.onpointercancel=compare.onlostpointercapture=window.onblur=compare.onblur=compareEnd;
compare.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();comparing=true;paint()}};
compare.onkeyup=compareEnd;
$('#save').onclick=()=>{
 const link=document.createElement('a');link.download='Velora-'+products[selected].name+'-'+tones[color]+'.jpg';
 link.href=canvas.toDataURL('image/jpeg',.95);link.click();
};
$('#zoom').onclick=()=>show('preview');
function menu(open){$('.menu').hidden=!open;$('#subject').setAttribute('aria-expanded',open)}
$('#subject').onclick=()=>menu($('.menu').hidden);
document.addEventListener('click',e=>{if(!e.target.closest('#subject'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.open){menu(false);edit(false)}});
$('#home').onclick=()=>{resetFilters();category='全部';drawPicker();window.scrollTo({top:0,behavior:'smooth'})};
const titles={likes:'我的收藏',guide:'试戴指南',catalog:'发型图鉴',filter:'筛选发型',camera:'拍照试戴',copy:'款式信息',preview:'查看大图'};
function show(kind){
 dialog.className=['likes','catalog'].includes(kind)?'wide':kind;
 dialog.dataset.kind=kind;$('.dialogTitle h2').textContent=titles[kind];content.className='';content.replaceChildren();
 if(!dialog.open)dialog.showModal();
 if(kind==='preview'){
  const view=buffer(canvas.width);view.getContext('2d').drawImage(canvas,0,0);content.append(view);
 }else if(kind==='guide'){
  content.innerHTML='<ol class="instructions"><li><b>拍一张清晰的正面照</b><p>请把头发扎起、露出额头，正对镜头，留出头顶空间。若选错人，点「重新选脸」。漏识别时，在原图依次点两只眼睛的中心。</p></li><li><b>试发型，换发色</b><p>在「选择发型」旁切换男款和女款，再选款式与发色。按住「按住对比」可以查看原照。试戴采用图片叠加，原有头发可能露出。</p></li><li><b>调整并保存</b><p>打开「微调发型」，拖动头发或调整大小、宽度和角度。点击下载图标保存效果，或复制款式发给店主。</p></li></ol><p>只在本机处理照片。切换到模特或刷新网页即可清除照片。收藏仅记录款式。图中款式与价格为演示数据。</p><button class="primary">开始试戴</button>';
  $('#content button').onclick=()=>dialog.close();
 }else if(kind==='likes'||kind==='catalog'){
  const arr=kind==='likes'?favorites:products.map((_,i)=>i);
  if(arr.length){content.className='grid';drawList(content,arr)}
  else{content.innerHTML='<div class="empty">还没有收藏，点击发型上的爱心即可收藏<button class="secondary">去选发型</button></div>';$('#content button').onclick=()=>dialog.close()}
 }else if(kind==='filter'){
  let f=fringe,b=budget;
  function refresh(){
   content.innerHTML='<h3>刘海</h3><div class="options" id="bang">'+['不限',...new Set(products.filter((p,i)=>inCollection(i)).map(p=>p.bang))].map(t=>chip(t,t===f)).join('')+'</div><h3>价格</h3><div class="options" id="cost">'+['不限','¥300 以下','¥300 及以上'].map(t=>chip(t,t===b)).join('')+'</div><div class="actions"><button class="secondary">重置</button><button class="primary">确定</button></div>';
   all('.options button').forEach(el=>el.onclick=()=>{if(el.parentNode.id==='bang')f=el.textContent;else b=el.textContent;refresh()});
   $('#content .secondary').onclick=()=>{f=b='不限';refresh()};
   $('#content .primary').onclick=()=>{fringe=f;budget=b;dialog.close();drawPicker()};
  }
  refresh();
 }
}
$('.close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}};
all('[data-open]').forEach(el=>el.onclick=()=>show(el.dataset.open));
let serial=0,original=null,faces=[],pending=null;
function subject(){
 $('#subject span').textContent=base?'我的照片':'模特试戴';
 $('#uploadText').textContent=base?'更换照片':'上传照片试戴';
 $('#loading').hidden=true;$('#reselect').hidden=!original;
 $('#reselect').textContent=pose?'重新选脸':'选择人脸';
 shift=defaults();edit(false);
}
$('#clear').onclick=()=>{serial++;base=null;pose=null;original=pending=null;faces=[];subject()};
function fitSelected(face){
 frame(original,face);subject();reveal();
 if(face?.turned)toast('脸部转向较大，正面照的两侧会更贴合');
}
titles.people='选择试戴的人';
function pickPerson(manual=false){
 if(!original)return;
 show('people');
 const w=original.width,h=original.height;
 let points=[];
 content.innerHTML='<p id="hint"></p><div id="sourceView"><canvas></canvas></div><div id="faceChoices"></div><button id="mode" class="secondary"></button>';
 const view=$('#sourceView'),preview=$('#sourceView canvas'),hint=$('#hint'),mode=$('#mode');
 const zoom=Math.min(1,1350/Math.max(w,h));
 view.style.width='min(100%,'+(54*w/h)+'dvh)';
 preview.width=w*zoom;preview.height=h*zoom;
 preview.getContext('2d').drawImage(original,0,0,preview.width,preview.height);
 function finish(face){dialog.close();fitSelected(face)}
 function mark(p,cls){
  const dot=document.createElement('span');dot.className=cls;
  dot.style.left=p.x/w*100+'%';dot.style.top=p.y/h*100+'%';view.append(dot);return dot;
 }
 function refresh(){
  view.querySelectorAll('span').forEach(el=>el.remove());
  $('#faceChoices').replaceChildren();view.classList.toggle('manual',manual);
  if(manual){
   hint.textContent=points.length?'再点同一个人的另一只眼睛中心。':'在原图上依次点两只眼睛的中心，左右顺序不限。';
   points.forEach(p=>mark(p,'eyeDot'));
   mode.textContent=points.length?'重新点选':faces.length?'返回人脸列表':'取消';
   mode.onclick=()=>{if(points.length)points=[];else if(faces.length)manual=false;else return dialog.close();refresh()};
  }else{
   hint.textContent='点选要试戴的人。如果没框准，可以手动点眼睛定位。';
   faces.forEach((p,i)=>{
    const spot=mark(p,'personSpot');
    spot.textContent=i+1;spot.style.width=p.span*2.45/w*100+'%';
    spot.onclick=()=>finish(p);
    const b=document.createElement('button');b.className='chip';b.textContent='人脸 '+(i+1);
    b.onclick=()=>finish(p);$('#faceChoices').append(b);
   });
   mode.textContent='手动点眼睛定位';mode.onclick=()=>{manual=true;refresh()};
  }
 }
 preview.onclick=e=>{
  if(!manual)return;
  const rect=preview.getBoundingClientRect();
  const next={x:(e.clientX-rect.left)*w/rect.width,y:(e.clientY-rect.top)*h/rect.height};
  if(!points.length){points.push(next);refresh();return}
  const [a,b]=[points[0],next].sort((l,r)=>l.x-r.x);
  const span=Math.hypot(b.x-a.x,b.y-a.y);
  if(span*rect.width/w<6||span>Math.min(w,h)*.62){
   hint.textContent='请点同一个人的另一只眼睛，或重新点选。';return;
  }
  finish({x:(a.x+b.x)/2,y:(a.y+b.y)/2,span,rotation:Math.atan2(b.y-a.y,b.x-a.x)});
 };
 refresh();
}
$('#reselect').onclick=()=>pickPerson(!faces.length);
$('#skip').onclick=()=>{
 if(!pending)return;
 serial++;original=pending;pending=null;faces=[];fitSelected(null);pickPerson(true);
};
async function tryPhoto(source){
 const id=++serial;
 pending=null;$('#skip').hidden=true;$('#loading').hidden=false;$('#reselect').hidden=true;reveal();
 try{
  let img=source;
  if(source instanceof File){
   if(source.size>32*1024*1024)throw Error();
   const url=URL.createObjectURL(source);img=new Image();
   try{img.src=url;await img.decode()}finally{URL.revokeObjectURL(url)}
  }
  if(id!==serial)return;
  const s=Math.min(1,2400/Math.max(img.width,img.height)),photo=buffer(Math.round(img.width*s),Math.round(img.height*s));
  photo.getContext('2d').drawImage(img,0,0,photo.width,photo.height);
  pending=photo;$('#skip').hidden=false;
  const result=await findFaces(photo,()=>id===serial).catch(e=>{console.warn('人脸定位不可用',e);return []});
  if(id!==serial)return;
  original=photo;pending=null;faces=result;
  fitSelected(faces.length===1?faces[0]:null);
  if(faces.length!==1)pickPerson(!faces.length);
 }catch(err){if(id===serial){pending=null;$('#loading').hidden=true;$('#reselect').hidden=!original;toast('无法读取，请使用 32MB 以内的 JPG、PNG 或 WebP 照片')}}
}
all('[data-file]').forEach(el=>el.onclick=()=>$('#file').click());
$('#file').onchange=e=>{const file=e.target.files[0];e.target.value='';if(file)tryPhoto(file)};
let stream,request=0;
function stopCamera(){request++;stream?.getTracks().forEach(t=>t.stop());stream=null}
dialog.onclose=()=>{if(dialog.open)return;stopCamera();content.replaceChildren()};
async function camera(){
 show('camera');const id=++request;
 content.innerHTML='<video autoplay muted playsinline></video><p>请允许使用摄像头，正对镜头并露出整个头部。</p><button class="primary" disabled>'+icon('camera')+'拍摄</button>';
 const v=$('video'),shoot=$('#content button');
 try{
  const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:1440},height:{ideal:1080}},audio:false});
  if(id!==request||!dialog.open){s.getTracks().forEach(t=>t.stop());return}
  stream=s;v.srcObject=s;await v.play();shoot.disabled=false;
  shoot.onclick=()=>{
   const w=v.videoWidth,h=v.videoHeight,size=Math.min(w,h),c=buffer(size),g=c.getContext('2d');
   g.translate(size,0);g.scale(-1,1);g.drawImage(v,(w-size)/2,(h-size)/2,size,size,0,0,size,size);
   stopCamera();dialog.close();tryPhoto(c);
  };
 }catch{
  if(id!==request)return;
  stopCamera();content.innerHTML='<p>无法打开摄像头。请在浏览器里允许使用相机，或选择一张已有的正面照片。</p><button class="primary">上传照片</button>';
  $('#content button').onclick=()=>{dialog.close();$('#file').click()};
 }
}
all('[data-camera]').forEach(el=>el.onclick=camera);
window.onpagehide=stopCamera;
// Wait for both collections to decode before rendering a saved item or switching tabs.
const initialControls=all('header button,main button');
initialControls.forEach(button=>button.disabled=true);
loadImages().then(()=>{
 paint();drawPicker();initialControls.forEach(button=>button.disabled=false);
}).catch(e=>{console.error(e);toast('图片加载失败，请刷新页面')});
