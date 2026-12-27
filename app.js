'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)], esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=(name,cl='')=>'<svg class="'+cl+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(ICONS[name]||ICONS.FileText).map(([t,a])=>'<'+t+' '+Object.entries(a).map(([k,v])=>k+'="'+esc(v)+'"').join(' ')+'/>').join('')+'</svg>';
const hydrate=()=>$$('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon));
const cats=[['PDF tools','pdf','FileText'],['Image tools','image','Images'],['Text tools','text','Type'],['Developer tools','dev','Code2'],['Everyday tools','daily','Calculator'],['CSC & photo','csc','IdCard'],['Documents','doc','FileType'],['Privacy & files','priv','ShieldCheck'],['Centre management','centre','Store']];
const orderedCats=[cats[5],cats[6],cats[7],cats[8],...cats.slice(0,5)];
const tools=[
['merge','Merge PDF',0,'Files','Combine multiple PDFs into one document.','pdf',1],
['split','Extract PDF pages',0,'Scissors','Save selected pages as a new PDF.','pdf'],
['compress-pdf','Compress PDF',0,'Minimize2','Make scanned or image-heavy PDFs smaller.','pdf'],
['rotate','Rotate PDF',0,'RotateCw','Rotate all or selected pages.','pdf'],
['images-pdf','Images to PDF',0,'FileImage','Turn images into a single PDF.','image',1],
['pdf-images','PDF to images',0,'ImageUp','Export PDF pages as JPG or PNG.','pdf'],
['organize','Reorder PDF',0,'ListOrdered','Rearrange, remove or duplicate pages.','pdf'],
['watermark','PDF watermark',0,'FilePenLine','Add a text watermark to every page.','pdf'],
['number','Page numbers',0,'FileDigit','Add numbered footers to a PDF.','pdf'],
['pdf-text','Extract PDF text',0,'FileSearch','Get selectable text from a PDF.','pdf'],
['compress-image','Compress image',1,'ImageDown','Reduce image sizes with quality control.','image',1],
['resize','Resize image',1,'Crop','Change image dimensions and proportions.','image',1],
['convert-image','Convert image',1,'ImagePlus','Convert between PNG, JPG and WebP.','image',1],
['word-count','Word counter',2,'CaseSensitive','Count words, characters and lines.'],
['case','Text case converter',2,'Type','Change text to upper, lower or title case.'],
['clean','Clean up text',2,'ListFilter','Remove blank or duplicate lines.'],
['json','JSON formatter',3,'Braces','Format, minify and validate JSON.'],
['base64','Base64 encoder',3,'Binary','Encode or decode UTF-8 text in Base64.'],
['url','URL encoder',3,'Link2','Encode or decode URL components.'],
['hash','Hash generator',3,'Fingerprint','Generate SHA-256, SHA-384 and SHA-512 hashes.'],
['password','Password generator',4,'KeyRound','Generate strong passwords on your device.'],
['units','Unit converter',4,'Ruler','Convert length, weight, temperature and storage.'],
['timestamp','Timestamp converter',4,'Clock','Convert Unix timestamps and dates.'],
['percent','Percentage calculator',4,'Calculator','Calculate percentages, changes and discounts.'],
['passport','Passport photo studio',5,'Camera','Crop to passport or form dimensions, create print sheets.'],
['signature','Signature maker',5,'Signature','Draw or clean your own signature; export PNG or JPG.'],
['form-image','Photo / signature to KB',5,'ImageDown','Resize to pixel dimensions and a maximum file size.'],
['pdf-kb','PDF to KB limit',5,'Minimize2','Reduce a PDF to fit a required upload limit.'],
['pdf-sign','Place signature on PDF',5,'Signature','Place your own signature image on a selected PDF page.'],
['id-print','ID card print layout',5,'IdCard','Arrange front and back images on a printable A4 PDF.'],
['scan-clean','Scan cleanup',5,'ScanLine','Improve document photos in grayscale or black and white.'],
['crop-image','Crop & rotate image',5,'Crop','Precisely crop, rotate and export an image.'],
['file-check','File size checker',5,'FileCheck2','Check exact size, format, image dimensions and PDF pages.'],
['age','Age calculator',5,'CalendarDays','Calculate age on an application cut-off date.'],
['receipt','Service receipt',5,'Receipt','Create a simple printable CSC service receipt.'],
['doc-editor','Document creator',6,'FilePlus2','Write and export a document as PDF, Word or TXT.'],
['word-pdf','Word to PDF',6,'FileOutput','Convert DOCX text to a readable PDF; layout simplified.'],
['pdf-word','PDF to Word',6,'FileType','Extract selectable PDF text into editable DOCX.'],
['word-text','Word to text',6,'FileText','Extract paragraphs and tables from DOCX.'],
['csv-xlsx','CSV to Excel',6,'FileSpreadsheet','Turn CSV or TSV data into an XLSX workbook.'],
['xlsx-csv','Excel to CSV',6,'FileSpreadsheet','Export a selected XLSX worksheet as CSV.'],
['ocr','Image / PDF OCR',6,'ScanText','Recognise English text from photos and scanned PDFs.'],
['letter','Application letter',6,'ClipboardList','Create your own application or formal letter.'],
['background','Photo background changer',5,'ImagePlus','Replace a plain photo background with white or blue.'],
['deskew','Document scanner',5,'ScanLine','Correct perspective, crop and enhance document photos.'],
['print-layout','A4 print layout maker',5,'Printer','Arrange several images on printable sheets.'],
['hindi-typing','Hindi typing',6,'Languages','Type Hindi with offline phonetic transliteration.'],
['meta-remove','Metadata remover',7,'Eraser','Strip EXIF/GPS, PDF and Office file properties.'],
['aadhaar-mask','Aadhaar privacy masking',7,'ShieldCheck','Manually hide the first eight digits on your authorised copy.'],
['redact-pdf','Permanent PDF redaction',7,'EyeOff','Permanently conceal selected areas on PDF pages.'],
['pdf-protect','Protect PDF with password',7,'LockKeyhole','Encrypt an existing PDF with AES-256.'],
['zip-manager','ZIP manager',7,'Archive','Bundle multiple files or extract ZIP entries.'],
['qr-create','QR code generator',7,'QrCode','Create a scannable QR code from text or a URL.'],
['qr-read','QR code reader',7,'ScanQrCode','Read QR code images without uploading them.'],
['register','Customer service register',8,'NotebookPen','Track local service requests and status.'],
['billing','Daily billing & expenses',8,'IndianRupee','Track local payments, expenses and balances.'],
['checklist','Application checklist',8,'ListChecks','Build and save a reusable document checklist.'],
['offline','Offline toolkit',8,'DownloadCloud','Cache toolkit files for use without internet.']
].map(([id,name,c,ic,desc,accept,multi])=>({id,name,cat:cats[c][0],tone:cats[c][1],icon:ic,desc,accept,multi}));
const byId=Object.fromEntries(tools.map(t=>[t.id,t]));
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let fav=get('ud-fav',[]).filter(id=>byId[id]),recent=get('ud-recent',[]).filter(id=>byId[id]),view='All tools',query='',active=null,files=[],urls=[],busy=false,token=0,dark=get('ud-dark',false);
const note='<div class="note">'+icon('ShieldCheck')+' Files are processed locally in your browser.</div>';
const dialog=$('#dialog');
function toast(s){let e=$('#toast');e.textContent=s;e.classList.add('on');clearTimeout(window._toast);window._toast=setTimeout(()=>e.classList.remove('on'),2500)}
function theme(){document.documentElement.classList.toggle('dark',dark);$('#theme').innerHTML=icon(dark?'Sun':'Moon')}
$('#theme').onclick=()=>{dark=!dark;save('ud-dark',dark);theme()};
function menu(on){$('#side').classList.toggle('open',on);$('#overlay').classList.toggle('show',on)}
$('#menu').onclick=()=>menu(true);$('#overlay').onclick=()=>menu(false);
function selectView(v){view=v;query='';$('#search').value='';render();menu(false);window.scrollTo({top:0,behavior:'smooth'})}
$('#home').onclick=e=>{e.preventDefault();selectView('All tools')};$('#search').oninput=e=>{query=e.target.value.trim();render()};document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#search').focus()}});
$('#explore').onclick=()=>$('#tools').scrollIntoView({behavior:'smooth'});
function render(){
 const nav=[['All tools','','LayoutGrid'],...orderedCats];$('#nav').innerHTML=nav.map(([n,t,i])=>'<button class="nav-item" data-view="'+n+'">'+icon(i)+' '+n+(t?'<span class="nav-count">'+tools.filter(x=>x.cat===n).length+'</span>':'')+'</button>').join('');
 $$('[data-view]').forEach(e=>{e.classList.toggle('active',e.dataset.view===view);e.onclick=()=>selectView(e.dataset.view)});$('#fcount').textContent=fav.length;$('#crumb').textContent=view;
 $('#hero').hidden=$('#quick').hidden=view!=='All tools'||!!query;
 $('#quickGrid').innerHTML=['passport','signature','form-image','merge'].map(id=>{let t=byId[id];return '<button class="quick-card" data-tool="'+id+'"><span class="tool-icon '+t.tone+'">'+icon(t.icon)+'</span><span><strong>'+t.name+'</strong><small>'+t.cat+'</small></span></button>'}).join('');
 let personal=['Favorites','Recent'].includes(view);
 $('#title').textContent=query?'Search results':view;$('#subtitle').textContent=query?'Matching tools for “'+query+'”':view==='Favorites'?'Tools you have saved for easy access.':view==='Recent'?'Tools you have used recently.':'Choose a tool to get started.';
 $('#filters').hidden=personal||!!query;$('#filters').innerHTML=nav.map(([n,t,i])=>'<button class="filter '+(n===view?'active':'')+'" data-filter="'+n+'">'+icon(i)+' '+n+'</button>').join('');$$('[data-filter]').forEach(e=>e.onclick=()=>selectView(e.dataset.filter));
 let list=query?tools.filter(t=>(t.name+' '+t.desc+' '+t.cat+' '+(t.id==='passport'?'passport size photo dpi print india':t.id==='form-image'?'kb 20kb 50kb exam upload photo signature':t.id==='doc-editor'?'txt to pdf docx text to word':t.id==='ocr'?'scanner ocr image to text scanned pdf':t.id==='meta-remove'?'exif gps metadata remove clean privacy author location xmp':t.id==='pdf-protect'?'encrypt password protect pdf':t.id==='background'?'remove background photo passport':t.id==='aadhaar-mask'?'aadhar aadhaar redact mask privacy':'' )).toLowerCase().includes(query.toLowerCase())):view==='Favorites'?fav.map(i=>byId[i]):view==='Recent'?recent.map(i=>byId[i]):tools.filter(t=>view==='All tools'||t.cat===view);
 $('#count').textContent=list.length+' '+(list.length===1?'tool':'tools');
 const card=t=>'<article role="button" tabindex="0" class="tool-card" data-tool="'+t.id+'" aria-label="Open '+t.name+'"><span class="tool-icon '+t.tone+'">'+icon(t.icon)+'</span><button class="star '+(fav.includes(t.id)?'selected':'')+'" data-star="'+t.id+'" aria-label="'+(fav.includes(t.id)?'Remove from':'Add to')+' favorites: '+t.name+'" aria-pressed="'+fav.includes(t.id)+'">'+icon('Star')+'</button><h4>'+t.name+'</h4><p>'+t.desc+'</p></article>';
 const grid=items=>'<div class="tool-grid">'+items.map(card).join('')+'</div>';
 $('#sections').innerHTML=!list.length?'<div class="empty"><strong>'+(query?'No matching tools':view==='Favorites'?'No favorites yet':'Nothing here yet')+'</strong>'+(query?'Try another search.':view==='Favorites'?'Star any tool to save it here.':'Open a tool to see it here.')+'</div>':personal||query?grid(list):orderedCats.map(([n,t,i])=>{let group=list.filter(x=>x.cat===n);return group.length?'<section class="category"><div class="category-title">'+icon(i,'tone-'+t)+'<h3>'+n+'</h3><small>'+group.length+'</small></div>'+grid(group)+'</section>':''}).join('');
 $$('[data-star]').forEach(b=>b.onclick=e=>{e.stopPropagation();let id=b.dataset.star;fav=fav.includes(id)?fav.filter(i=>i!==id):[...fav,id];save('ud-fav',fav);render();toast(fav.includes(id)?'Added to favorites':'Removed from favorites')});
 $$('[data-tool]').forEach(b=>{b.onclick=e=>{if(!e.target.closest('[data-star]'))openTool(b.dataset.tool)};b.onkeydown=e=>{if(e.target===b&&[' ','Enter'].includes(e.key)){e.preventDefault();openTool(b.dataset.tool)}}})
}
function clearUrls(){urls.forEach(u=>URL.revokeObjectURL(u));urls=[]}
$('#close').onclick=()=>dialog.close();dialog.onclose=()=>{if(typeof cleanupCsc==='function')cleanupCsc();token++;busy=false;clearUrls();active=null;files=[];$('#body').innerHTML=''};
function openTool(id){active=byId[id];token++;clearUrls();files=[];busy=false;recent=[id,...recent.filter(i=>i!==id)].slice(0,12);save('ud-recent',recent);render();$('#modalIcon').className='tool-icon '+active.tone;$('#modalIcon').innerHTML=icon(active.icon);$('#modalCategory').textContent=active.cat;$('#modalTitle').textContent=active.name;typeof openExtra==='function'&&EXTRA_IDS.has(id)?openExtra(id):typeof openCsc==='function'&&CSC_IDS.has(id)?openCsc(id):active.accept?fileTool():textTool();dialog.showModal();dialog.scrollTop=0}
const field=(label,control,hint='',full=false)=>{
 const id=control.match(/<(?:input|select|textarea)\b[^>]*\bid="([^"]+)"/i)?.[1]||'';
 const hintId=id?id+'-hint':'';
 if(hint&&hintId)control=control.replace(/<(?:input|select|textarea)\b[^>]*>/i,tag=>tag.includes('aria-describedby=')?tag.replace(/aria-describedby="([^"]*)"/i,(_,value)=>'aria-describedby="'+value+' '+esc(hintId)+'"'):tag.slice(0,-1)+' aria-describedby="'+esc(hintId)+'">');
 return '<div class="field '+(full?'full':'')+'"><label'+(id?' for="'+esc(id)+'"':'')+'>'+esc(label)+'</label>'+control+(hint?'<small'+(hintId?' id="'+esc(hintId)+'"':'')+'>'+esc(hint)+'</small>':'')+'</div>';
};
const inp=(id,value='',placeholder='',type='text',attrs='')=>'<input id="'+id+'" type="'+type+'" value="'+esc(value)+'" placeholder="'+esc(placeholder)+'" '+attrs+'>';
const sel=(id,items)=>'<select id="'+id+'">'+items.map(it=>typeof it==='string'?'<option>'+esc(it)+'</option>':'<option value="'+esc(it[0])+'">'+esc(it[1])+'</option>').join('')+'</select>';
const v=id=>$('#'+id)?.value??'',status=(s,kind='')=>{if($('#status')){$('#status').className='status '+kind;$('#status').textContent=s}};
const button=(id,l,primary=true)=>'<button class="'+(primary?'primary':'secondary')+'" id="'+id+'">'+esc(l)+'</button>';
const opts=id=>{
 switch(id){
 case 'split':case 'organize':return field(id==='split'?'Pages to keep':'New page order',inp('pages','','e.g. 1, 3-5, 8'),id==='split'?'Enter comma-separated page numbers and ranges.':'Unlisted pages are removed; repeated pages are allowed.',true);
 case 'rotate':return field('Rotation',sel('angle',[[90,'90° clockwise'],[180,'180°'],[270,'90° counter-clockwise']]))+field('Pages (optional)',inp('pages','','All pages'),'Leave blank to rotate all pages.');
 case 'compress-pdf':return field('Quality',sel('quality',[['balanced','Balanced'],['small','Smallest file'],['high','Higher quality']]),'Converts pages to images; text will no longer be selectable.',true);
 case 'images-pdf':return field('Page size',sel('page',[['fit','Fit image'],['a4','A4']]))+field('Orientation',sel('orientation',[['auto','Automatic'],['portrait','Portrait'],['landscape','Landscape']]));
 case 'pdf-images':return field('Format',sel('format',[['image/jpeg','JPG'],['image/png','PNG']]))+field('Resolution',sel('scale',[[1.5,'Medium (108 DPI)'],[2,'High (144 DPI)'],[3,'Very high (216 DPI)']]));
 case 'watermark':return field('Text',inp('watermark','CONFIDENTIAL'))+field('Opacity',sel('opacity',[[.2,'20%'],[.35,'35%'],[.5,'50%'],[.7,'70%']]));
 case 'number':return field('Starting number',inp('start','1','','number','min="1"'))+field('Position',sel('position',[['center','Bottom center'],['left','Bottom left'],['right','Bottom right']]));
 case 'compress-image':return field('Output format',sel('format',[['image/jpeg','JPG'],['image/webp','WebP']]))+field('Quality',inp('quality','75','','range','min="10" max="100"')+'<small id="qval">75%</small>');
 case 'resize':return field('Width (px)',inp('width','1200','','number','min="1" max="12000"'))+field('Height (px)',inp('height','','Auto','number','min="1" max="12000"'))+field('Proportions',sel('ratio',[['keep','Keep aspect ratio'],['stretch','Exact size']]))+field('Format',sel('format',[['original','Same as input'],['image/png','PNG'],['image/jpeg','JPG'],['image/webp','WebP']]));
 case 'convert-image':return field('Convert to',sel('format',[['image/png','PNG'],['image/jpeg','JPG'],['image/webp','WebP']]),'',true);
 default:return ''
 }};
function fileTool(){let t=active,o=opts(t.id);$('#body').innerHTML='<p class="intro">'+t.desc+'</p><label class="drop" id="drop">'+icon('UploadCloud')+'<strong>Choose '+(t.accept==='pdf'?'PDF':'image')+' file'+(t.multi?'s':'')+'</strong><small>or drag and drop here</small><input id="file" type="file" accept="'+(t.accept==='pdf'?'application/pdf,.pdf':'image/png,image/jpeg,image/webp,image/gif,image/bmp')+'" '+(t.multi?'multiple':'')+'></label><div class="files" id="files"></div>'+(o?'<div class="options">'+o+'</div>':'')+'<div class="actions">'+button('run',t.name)+button('clear','Clear files',false)+'</div><div id="status" class="status" role="status"></div><div id="results"></div>'+note;$('#file').onchange=e=>addFiles([...e.target.files]);$('#drop').ondragover=e=>{e.preventDefault();$('#drop').classList.add('drag')};$('#drop').ondragleave=()=>$('#drop').classList.remove('drag');$('#drop').ondrop=e=>{e.preventDefault();$('#drop').classList.remove('drag');addFiles([...e.dataTransfer.files])};$('#run').onclick=run;$('#clear').onclick=()=>{files=[];clearUrls();$('#results').innerHTML='';status('');renderFiles()};if($('#qval'))$('#quality').oninput=()=>$('#qval').textContent=v('quality')+'%';renderFiles()}
function addFiles(items){if(busy)return;const good=items.filter(f=>active.accept==='pdf'?f.type==='application/pdf'||/\.pdf$/i.test(f.name):/^image\/(png|jpeg|webp|gif|bmp)$/.test(f.type)||/\.(png|jpg|jpeg|webp|gif|bmp)$/i.test(f.name));if(!good.length)return status('Choose a supported file.','error');if(good.some(f=>f.size>150*1024*1024))return status('Files must be under 150 MB each.','error');files=active.multi?[...files,...good]:[good[0]];$('#file').value='';status(good.length<items.length?'Unsupported files were skipped.':'');renderFiles()}
const size=n=>n<1024?n+' B':n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(2)+' MB';
function renderFiles(){ $('#files').innerHTML=files.map((f,i)=>'<div class="file-row">'+icon(active.accept==='pdf'?'FileText':'Image')+'<span class="file-name">'+esc(f.name)+'</span><small>'+size(f.size)+'</small>'+(files.length>1?'<button class="ib" data-move="'+i+',-1" aria-label="Move up" '+(i===0||busy?'disabled':'')+'>'+icon('MoveUp')+'</button><button class="ib" data-move="'+i+',1" aria-label="Move down" '+(i===files.length-1||busy?'disabled':'')+'>'+icon('MoveDown')+'</button>':'')+'<button class="ib" data-remove="'+i+'" aria-label="Remove file" '+(busy?'disabled':'')+'>'+icon('Trash2')+'</button></div>').join('');$$('[data-move]').forEach(b=>b.onclick=()=>{let [i,d]=b.dataset.move.split(',').map(Number);[files[i],files[i+d]]=[files[i+d],files[i]];renderFiles()});$$('[data-remove]').forEach(b=>b.onclick=()=>{files.splice(+b.dataset.remove,1);renderFiles()});$('#run').disabled=busy||!files.length||active.id==='merge'&&files.length<2;$('#clear').disabled=busy||!files.length}
let libP,pjsP;
function lib(){return window.PDFLib?Promise.resolve(window.PDFLib):libP??=new Promise((res,rej)=>{const s=document.createElement('script');s.src='vendor/pdf-lib.js';s.onload=()=>res(window.PDFLib);s.onerror=()=>{libP=null;rej(Error('PDF engine failed to load.'))};document.head.append(s)})}
async function pjs(file){const j=await(pjsP??=import('./vendor/pdf.min.mjs').then(j=>{j.GlobalWorkerOptions.workerSrc='./vendor/pdf.worker.min.mjs';return j}).catch(e=>{pjsP=null;throw e}));return j.getDocument({data:new Uint8Array(await file.arrayBuffer()),cMapUrl:'./vendor/cmaps/',cMapPacked:true,standardFontDataUrl:'./vendor/standard_fonts/',wasmUrl:'./vendor/wasm/'}).promise}
const base=s=>s.replace(/\.[^.]+$/,''),ext=m=>m==='image/jpeg'?'jpg':m==='image/webp'?'webp':'png',result=(name,data,type,detail='')=>({name,blob:data instanceof Blob?data:new Blob([data],{type}),detail});
const blob=(c,m,q)=>new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(Error('Could not export image.')),m,q));
function pages(s,n,all=false){if(!s.trim()){if(all)return Array.from({length:n},(_,i)=>i);throw Error('Enter page numbers or ranges.')}let a=[];for(let part of s.split(',')){const m=part.trim().match(/^(\d+)\s*(?:-\s*(\d+))?$/);if(!m)throw Error('Use numbers and ranges, e.g. 1, 3-5.');let x=+m[1],y=m[2]?+m[2]:x;if(x<1||x>n||y<1||y>n)throw Error('Page numbers must be between 1 and '+n+'.');for(let j=x;;j+=x<=y?1:-1){a.push(j-1);if(j===y)break;if(a.length>5000)throw Error('Too many selected pages.')}}return a}
async function imageCanvas(f,w=0,h=0,stretch=false,white=false){const im=await createImageBitmap(f);try{let a=im.width,b=im.height;if(stretch){a=w||a;b=h||b}else if(w||h){let k=Math.min(w?w/a:Infinity,h?h/b:Infinity);a=Math.max(1,Math.round(a*k));b=Math.max(1,Math.round(b*k))}if(a*b>64e6||a>15000||b>15000)throw Error('Image output is too large.');let c=document.createElement('canvas');c.width=a;c.height=b;let x=c.getContext('2d');if(white){x.fillStyle='#fff';x.fillRect(0,0,a,b)}x.drawImage(im,0,0,a,b);return c}finally{im.close()}}
async function pageCanvas(p,scale){let view=p.getViewport({scale});if(view.width*view.height>30e6)view=p.getViewport({scale:scale*Math.sqrt(30e6/(view.width*view.height))});let c=document.createElement('canvas');c.width=Math.ceil(view.width);c.height=Math.ceil(view.height);let x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);await p.render({canvasContext:x,viewport:view}).promise;return c}
async function run(){if(busy)return;let my=++token,items=[...files],t=active,o=Object.fromEntries($$('.options input,.options select').map(e=>[e.id,e.value]));busy=true;renderFiles();clearUrls();$('#results').innerHTML='';status('Processing locally…');try{const out=await process(t,items,o,s=>{if(my!==token)throw Error('Cancelled');status(s)});if(my!==token)return;showResults(out);status('Done. Your files are ready.','success')}catch(e){if(my===token)status(e.message||'Processing failed.','error')}finally{if(my===token){busy=false;renderFiles()}}}
async function process(t,files,o,progress){
 const id=t.id,b=base(files[0].name),out=[];
 if(['compress-image','resize','convert-image'].includes(id)){
 for(let i=0;i<files.length;i++){progress('Processing image '+(i+1)+' of '+files.length+'…');const f=files[i],m=o.format==='original'?(['image/jpeg','image/png','image/webp'].includes(f.type)?f.type:'image/png'):o.format,w=+o.width||0,h=+o.height||0;if(id==='resize'&&(!w&&!h||w<0||h<0||w>12000||h>12000))throw Error('Enter valid dimensions.');if(id==='resize'&&o.ratio==='stretch'&&(!w||!h))throw Error('Exact size requires both dimensions.');const c=await imageCanvas(f,id==='resize'?w:0,id==='resize'?h:0,o.ratio==='stretch',m==='image/jpeg'),bb=await blob(c,m,id==='compress-image'?+o.quality/100:.92);c.width=c.height=0;if(id==='compress-image'&&bb.size>=f.size)out.push(result(f.name,f,f.type,'Original retained; recompression would be larger.'));else out.push(result(base(f.name)+'-'+(id==='resize'?'resized':id==='compress-image'?'compressed':'converted')+'.'+ext(bb.type||m),bb,bb.type,id==='compress-image'?Math.round((1-bb.size/f.size)*100)+'% smaller':''))}
 return out
 }
 if(['pdf-text','pdf-images','compress-pdf'].includes(id)){const d=await pjs(files[0]);try{
 if(id==='pdf-text'){let sections=[],has=false;for(let i=1;i<=d.numPages;i++){progress('Extracting page '+i+' of '+d.numPages+'…');const p=await d.getPage(i),txt=(await p.getTextContent()).items.map(x=>x.str+(x.hasEOL?'\n':' ')).join('').trim();has||=!!txt;sections.push('--- Page '+i+' ---\n'+txt);p.cleanup()}if(!has)throw Error('No selectable text found. Scanned PDFs need OCR.');return [result(b+'-text.txt',sections.join('\n\n'),'text/plain;charset=utf-8')]}
 if(id==='pdf-images'){for(let i=1;i<=d.numPages;i++){progress('Rendering page '+i+' of '+d.numPages+'…');const p=await d.getPage(i),c=await pageCanvas(p,+o.scale);out.push(result(b+'-page-'+i+'.'+ext(o.format),await blob(c,o.format,.92),o.format));c.width=c.height=0;p.cleanup()}return out}
 const {PDFDocument}=await lib(),dest=await PDFDocument.create(),[scale,q]={balanced:[1.4,.68],small:[1,.48],high:[2,.82]}[o.quality];for(let i=1;i<=d.numPages;i++){progress('Compressing page '+i+' of '+d.numPages+'…');const p=await d.getPage(i),c=await pageCanvas(p,scale),im=await dest.embedJpg(await (await blob(c,'image/jpeg',q)).arrayBuffer()),orig=p.getViewport({scale:1}),pg=dest.addPage([orig.width,orig.height]);pg.drawImage(im,{x:0,y:0,width:orig.width,height:orig.height});c.width=c.height=0;p.cleanup()}const bytes=await dest.save();return bytes.length>=files[0].size?[result(files[0].name,files[0],'application/pdf','Original retained; compression would increase size.')]:[result(b+'-compressed.pdf',bytes,'application/pdf',Math.round((1-bytes.length/files[0].size)*100)+'% smaller · image-only PDF')]
 }finally{await d.destroy()}}
 const {PDFDocument,StandardFonts,degrees,rgb}=await lib(),savePdf=async(d,n)=>[result(n,await d.save(),'application/pdf')];
 if(id==='merge'){const d=await PDFDocument.create();for(let i=0;i<files.length;i++){progress('Combining document '+(i+1)+' of '+files.length+'…');let p=await PDFDocument.load(await files[i].arrayBuffer());for(const page of await d.copyPages(p,p.getPageIndices()))d.addPage(page)}return savePdf(d,'merged.pdf')}
 if(id==='images-pdf'){const d=await PDFDocument.create();for(let i=0;i<files.length;i++){progress('Adding image '+(i+1)+' of '+files.length+'…');let c=await imageCanvas(files[i],0,0,false,true),im=await d.embedJpg(await(await blob(c,'image/jpeg',.94)).arrayBuffer()),w=c.width*.75,h=c.height*.75;if(o.page==='a4'){w=595.28;h=841.89;if(o.orientation==='landscape'||o.orientation==='auto'&&c.width>c.height)[w,h]=[h,w]}else if(o.orientation==='landscape'&&h>w||o.orientation==='portrait'&&w>h)[w,h]=[h,w];const p=d.addPage([w,h]),k=Math.min(w/im.width,h/im.height),dw=im.width*k,dh=im.height*k;p.drawImage(im,{x:(w-dw)/2,y:(h-dh)/2,width:dw,height:dh});c.width=c.height=0}return savePdf(d,'images.pdf')}
 const d=await PDFDocument.load(await files[0].arrayBuffer()),n=d.getPageCount();
 if(id==='split'||id==='organize'){const dest=await PDFDocument.create();for(let p of await dest.copyPages(d,pages(o.pages,n)))dest.addPage(p);return savePdf(dest,b+(id==='split'?'-extracted':'-reordered')+'.pdf')}
 if(id==='rotate'){for(const i of new Set(pages(o.pages,n,true))){const p=d.getPage(i);p.setRotation(degrees((p.getRotation().angle+Number(o.angle))%360))}return savePdf(d,b+'-rotated.pdf')}
 if(id==='watermark'){if(!o.watermark.trim())throw Error('Enter watermark text.');const font=await d.embedFont(StandardFonts.HelveticaBold);for(const p of d.getPages()){let {width:w,height:h}=p.getSize(),s=Math.min(w,h)*.08,tw=font.widthOfTextAtSize(o.watermark,s);s=Math.min(s,s*Math.min(w,h)*.84/tw);p.drawText(o.watermark,{x:Math.max(10,(w-font.widthOfTextAtSize(o.watermark,s)*.866)/2),y:h*.4,size:s,font,rotate:degrees(30),color:rgb(.35,.4,.48),opacity:+o.opacity})}return savePdf(d,b+'-watermarked.pdf')}
 if(id==='number'){let start=+o.start;if(!Number.isInteger(start)||start<1)throw Error('Enter a valid starting number.');const font=await d.embedFont(StandardFonts.Helvetica);d.getPages().forEach((p,i)=>{let s=String(start+i),w=font.widthOfTextAtSize(s,10),width=p.getWidth();p.drawText(s,{x:o.position==='center'?(width-w)/2:o.position==='right'?width-w-25:25,y:20,size:10,font,color:rgb(.25,.3,.37)})});return savePdf(d,b+'-numbered.pdf')}
 throw Error('Tool unavailable.')
}
const crcTable=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=(c&1)?0xedb88320^(c>>>1):c>>>1;return c>>>0});
async function zip(out){let a=[],b=[],off=0,len=0,enc=new TextEncoder(),seen=new Map();for(const f of out){let name=f.name,num=seen.get(name)||0;seen.set(name,num+1);if(num)name=base(name)+'-'+(num+1)+'.'+name.split('.').pop();let n=enc.encode(name),data=new Uint8Array(await f.blob.arrayBuffer()),crc=0xffffffff;for(let x of data)crc=crcTable[(crc^x)&255]^(crc>>>8);crc=(crc^0xffffffff)>>>0;let l=new Uint8Array(30+n.length),v=new DataView(l.buffer);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint32(14,crc,true);v.setUint32(18,data.length,true);v.setUint32(22,data.length,true);v.setUint16(26,n.length,true);l.set(n,30);a.push(l,data);let c=new Uint8Array(46+n.length),w=new DataView(c.buffer);w.setUint32(0,0x02014b50,true);w.setUint16(4,20,true);w.setUint16(6,20,true);w.setUint16(8,0x800,true);w.setUint32(16,crc,true);w.setUint32(20,data.length,true);w.setUint32(24,data.length,true);w.setUint16(28,n.length,true);w.setUint32(42,off,true);c.set(n,46);b.push(c);off+=l.length+data.length;len+=c.length}let end=new Uint8Array(22),e=new DataView(end.buffer);e.setUint32(0,0x06054b50,true);e.setUint16(8,out.length,true);e.setUint16(10,out.length,true);e.setUint32(12,len,true);e.setUint32(16,off,true);return new Blob([...a,...b,end],{type:'application/zip'})}
function download(b,n){let u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)}
function showResults(out){$('#results').innerHTML='<div class="result"><h3>Ready to download</h3>'+out.map(f=>{let u=URL.createObjectURL(f.blob);urls.push(u);return '<div class="result-row">'+icon('CheckCircle2')+'<span class="file-name">'+esc(f.name)+'<small>'+size(f.blob.size)+(f.detail?' · '+esc(f.detail):'')+'</small></span><a href="'+u+'" download="'+esc(f.name)+'">'+icon('Download')+' Download</a></div>'}).join('')+(out.length>1?'<div class="actions">'+button('zip','Download all as ZIP')+'</div>':'')+'</div>';if($('#zip'))$('#zip').onclick=async()=>{try{download(await zip(out),'utility-desk-files.zip')}catch(e){toast(e.message)}}}
const textArea='<textarea id="textInput" placeholder="Paste or type your text…" aria-label="Input text"></textarea>';
const output='<div class="actions">'+button('copy','Copy',false)+button('save','Save text',false)+'</div><pre id="output" class="output" aria-live="polite"></pre><div id="status" class="status" role="status"></div>';
function out(s){$('#output').textContent=s}
async function copy(s){if(!s)return toast('Nothing to copy');try{await navigator.clipboard.writeText(s);toast('Copied to clipboard')}catch{let t=document.createElement('textarea');t.value=s;dialog.append(t);t.select();let ok=document.execCommand('copy');t.remove();toast(ok?'Copied to clipboard':'Select and copy the text manually.')}}
function textTool(){
 const id=active.id;let h='<p class="intro">'+active.desc+'</p>';
 if(id==='word-count')h+=textArea+'<div class="stats">'+['Words','Characters','Lines','Reading time'].map((x,i)=>'<div class="stat"><b id="stat'+i+'">0</b><small>'+x+'</small></div>').join('')+'</div><div class="actions">'+button('clear','Clear',false)+'</div>';
 else if(id==='password')h+=field('Length',inp('length','20','','range','min="8" max="64"')+'<small id="lengthText">20 characters</small>','',true)+['Uppercase letters','Lowercase letters','Numbers','Symbols'].map((x,i)=>'<label class="check"><input id="pw'+i+'" type="checkbox" checked> '+x+'</label>').join('')+'<div class="actions">'+button('runText','Generate password')+'</div>'+output;
 else if(id==='units')h+='<div class="options">'+field('Measurement',sel('kind',['Length','Weight','Temperature','Digital storage','Area','Volume']),'',true)+field('Amount',inp('amount','1','','number','step="any"'),'',true)+field('From','<select id="from"></select>')+field('To','<select id="to"></select>')+'</div><div class="result"><div class="value" id="val"></div><small id="details"></small></div>';
 else if(id==='timestamp')h+='<div class="options">'+field('Unix timestamp',inp('epoch','','Seconds or milliseconds','number','step="any"'))+field('Units',sel('epochUnit',[['s','Seconds'],['ms','Milliseconds']]))+field('Local date and time',inp('date','','','datetime-local','step="1"'),'',true)+'</div><div class="actions">'+button('t2d','Timestamp to date')+button('d2t','Date to timestamp',false)+button('now','Use current time',false)+'</div>'+output;
 else if(id==='percent')h+=field('Calculation',sel('mode',[['of','What is X% of Y?'],['change','Percentage change from X to Y'],['discount','Price after X% discount on Y'],['what','X is what percent of Y?']]),'',true)+'<div class="options">'+field('X',inp('x','15','','number','step="any"'))+field('Y',inp('y','1000','','number','step="any"'))+'</div><div class="result"><div class="value" id="val"></div><small id="details"></small></div>';
 else{h+=textArea;let o='';
 if(id==='case')o=field('Convert to',sel('mode',[['upper','UPPERCASE'],['lower','lowercase'],['title','Title Case'],['sentence','Sentence case'],['camel','camelCase']]),'',true);
 if(id==='clean')h+=[['trim','Trim whitespace'],['blank','Remove empty lines'],['dup','Remove duplicate lines']].map(([i,x])=>'<label class="check"><input type="checkbox" id="'+i+'" checked> '+x+'</label>').join('');
 if(id==='json')o=field('Format',sel('mode',[['2','Indent: 2 spaces'],['4','Indent: 4 spaces'],['0','Minify']]),'',true);
 if(id==='base64'||id==='url')o=field('Operation',sel('mode',[['encode','Encode'],['decode','Decode']]),'',true);
 if(id==='hash')o=field('Algorithm',sel('mode',['SHA-256','SHA-384','SHA-512']),'Hashes are one-way.',true);
 if(o)h+='<div class="options">'+o+'</div>';h+='<div class="actions">'+button('runText',id==='json'?'Format / validate':id==='hash'?'Generate hash':id==='clean'?'Clean text':'Convert')+button('clear','Clear',false)+'</div>'+output}
 $('#body').innerHTML=h+note;if($('#copy')){$('#copy').onclick=()=>copy($('#output').textContent);$('#save').onclick=()=>{let s=$('#output').textContent;if(s)download(new Blob([s],{type:'text/plain;charset=utf-8'}),'utility-desk-output.txt');else toast('Nothing to save')}}
 if(id==='word-count'){const calc=()=>{const s=v('textInput'),n=s.trim()?s.trim().split(/\s+/u).length:0;[n,[...s].length,s?s.split(/\r?\n/).length:0,n?Math.ceil(n/220)+' min':'0 min'].forEach((x,i)=>$('#stat'+i).textContent=x)};$('#textInput').oninput=calc;$('#clear').onclick=()=>{$('#textInput').value='';calc()};calc();return}
 if(id==='password'){const pools=['ABCDEFGHIJKLMNOPQRSTUVWXYZ','abcdefghijklmnopqrstuvwxyz','0123456789','!@#$%^&*()-_=+[]{};:,.?'],rand=n=>{let cap=2**32-2**32%n,a=new Uint32Array(1);do{crypto.getRandomValues(a)}while(a[0]>=cap);return a[0]%n};const gen=()=>{let p=pools.filter((_,i)=>$('#pw'+i).checked);if(!p.length)return status('Choose at least one character type.','error');let chars=p.join(''),a=p.map(s=>s[rand(s.length)]);while(a.length<+v('length'))a.push(chars[rand(chars.length)]);for(let i=a.length-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}out(a.join(''));status('Generated securely on your device.','success')};$('#length').oninput=()=>{$('#lengthText').textContent=v('length')+' characters';gen()};$('#runText').onclick=gen;gen();return}
 if(id==='units'){wireUnits();return}
 if(id==='timestamp'){const display=d=>{if(!Number.isFinite(d.getTime()))throw Error('Invalid date or timestamp.');out('Local: '+d.toLocaleString()+'\nUTC: '+d.toISOString()+'\nUnix (seconds): '+Math.floor(d.getTime()/1000)+'\nUnix (milliseconds): '+d.getTime());status('')};const guard=f=>{try{f()}catch(e){status(e.message,'error')}};$('#t2d').onclick=()=>guard(()=>{if(v('epoch')==='')throw Error('Enter timestamp.');display(new Date(+v('epoch')*(v('epochUnit')==='s'?1000:1)))});$('#d2t').onclick=()=>guard(()=>display(new Date(v('date'))));$('#now').onclick=()=>{let d=new Date();$('#epoch').value=v('epochUnit')==='s'?Math.floor(d.getTime()/1000):d.getTime();$('#date').value=new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,19);display(d)};$('#now').onclick();return}
 if(id==='percent'){const calc=()=>{let x=+v('x'),y=+v('y'),m=v('mode'),r=m==='of'?x*y/100:m==='discount'?y*(1-x/100):m==='change'?(y-x)/Math.abs(x)*100:x/y*100;if(v('x')===''||v('y')==='')r=NaN;$('#val').textContent=Number.isFinite(r)?Number(r.toPrecision(12)).toLocaleString(undefined,{maximumFractionDigits:8})+(['change','what'].includes(m)?'%':''):'—';$('#details').textContent=Number.isFinite(r)?'Calculated from '+x+' and '+y:'Enter valid values; division by zero is undefined.'};['mode','x','y'].forEach(i=>$('#'+i).oninput=calc);calc();return}
 $('#clear').onclick=()=>{$('#textInput').value='';out('');status('')};$('#runText').onclick=async()=>{try{let s=v('textInput'),m=v('mode'),r=s;switch(id){
 case 'json':r=JSON.stringify(JSON.parse(s),null,+m);break;
 case 'case':r=m==='upper'?s.toUpperCase():m==='lower'?s.toLowerCase():m==='title'?s.toLowerCase().replace(/(^|\s)(\p{L})/gu,(_,a,b)=>a+b.toUpperCase()):m==='sentence'?s.toLowerCase().replace(/(^\s*|[.!?]\s+)(\p{L})/gu,(_,a,b)=>a+b.toUpperCase()):s.replace(/[^\p{L}\p{N}]+/gu,' ').trim().toLowerCase().replace(/\s+([\p{L}\p{N}])/gu,(_,a)=>a.toUpperCase());break;
 case 'clean':{let a=s.split(/\r?\n/);if($('#trim').checked)a=a.map(x=>x.trim());if($('#blank').checked)a=a.filter(x=>x.trim());if($('#dup').checked)a=[...new Set(a)];r=a.join('\n');break}
 case 'base64':if(m==='encode'){let bytes=new TextEncoder().encode(s),a='';for(let i=0;i<bytes.length;i+=16384)a+=String.fromCharCode(...bytes.subarray(i,i+16384));r=btoa(a)}else r=new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(s.trim()),c=>c.charCodeAt(0)));break;
 case 'url':r=m==='encode'?encodeURIComponent(s):decodeURIComponent(s);break;
 case 'hash':{let tk=token;r=Array.from(new Uint8Array(await crypto.subtle.digest(m,new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,'0')).join('');if(tk!==token)return;break}
 }out(r);status(id==='json'?'Valid JSON.':'Done.','success')}catch(e){status(e.message,'error')}};
}
const units={Length:{Meter:1,Kilometer:1000,Centimeter:.01,Millimeter:.001,Mile:1609.344,Yard:.9144,Foot:.3048,Inch:.0254},Weight:{Kilogram:1,Gram:.001,Milligram:.000001,Pound:.45359237,Ounce:.028349523125,Tonne:1000},Temperature:{Celsius:1,Fahrenheit:1,Kelvin:1},'Digital storage':{Byte:1,Kilobyte:1000,Megabyte:1e6,Gigabyte:1e9,Terabyte:1e12,Kibibyte:1024,Mebibyte:1048576,Gibibyte:1073741824},Area:{'Square meter':1,'Square kilometer':1e6,'Square foot':.09290304,'Square yard':.83612736,Acre:4046.8564224,Hectare:10000},Volume:{Liter:1,Milliliter:.001,'US gallon':3.785411784,'US cup':.2365882365,'Cubic meter':1000}};
function wireUnits(){const calc=()=>{let k=v('kind'),f=v('from'),t=v('to'),a=+v('amount'),r;if(v('amount')===''){ $('#val').textContent='—';return}if(k==='Temperature'){let c=f==='Fahrenheit'?(a-32)*5/9:f==='Kelvin'?a-273.15:a;r=t==='Fahrenheit'?c*9/5+32:t==='Kelvin'?c+273.15:c}else r=a*units[k][f]/units[k][t];$('#val').textContent=Number(r.toPrecision(12)).toLocaleString(undefined,{maximumFractionDigits:10})+' '+t;$('#details').textContent=a+' '+f+' = '+Number(r.toPrecision(10))+' '+t};const change=()=>{const keys=Object.keys(units[v('kind')]);$('#from').innerHTML=$('#to').innerHTML=keys.map(x=>'<option>'+esc(x)+'</option>').join('');$('#to').selectedIndex=1;calc()};$('#kind').onchange=change;['amount','from','to'].forEach(i=>$('#'+i).oninput=calc);change()}
hydrate();theme();render();
