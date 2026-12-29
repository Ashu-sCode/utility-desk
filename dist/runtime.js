'use strict';
// Operation lifecycle: keep the current dialog alive until work has settled.
// All work stays local; cancellation is cooperative at bounded checkpoints.
const MAX_FILE_BYTES=150*1024*1024,MAX_BATCH_BYTES=300*1024*1024,MAX_BATCH_FILES=200;
const MAX_IMAGE_PIXELS=64e6,MAX_RASTER_PAGES=100;
let currentJob=null;
function validateBatch(items,{allowEmpty=false}={}){
 if(!items.length)return;
 if(items.length>MAX_BATCH_FILES)throw Error('Choose at most 200 files at once.');
 let total=0;for(const f of items){if(!allowEmpty&&f.size===0)throw Error('An empty file was selected. Choose a non-empty file.');if(f.size>MAX_FILE_BYTES)throw Error('Each file must be under 150 MB.');total+=f.size}
 if(total>MAX_BATCH_BYTES)throw Error('Combined files exceed 300 MB. Process smaller batches.');
}
const extensions={'application/pdf':['pdf'],'image/jpeg':['jpg','jpeg'],'image/png':['png'],'image/webp':['webp'],'image/gif':['gif'],'image/bmp':['bmp'],'application/zip':['zip'],'text/csv':['csv','tsv'],'text/plain':['txt','csv','tsv'],'application/vnd.openxmlformats-officedocument.wordprocessingml.document':['docx'],'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':['xlsx'],'application/vnd.openxmlformats-officedocument.presentationml.presentation':['pptx']};
function matchesFile(f,accept){let type=(f.type||'').toLowerCase(),name=f.name.toLowerCase(),suffix=name.split('.').pop();return !accept||accept.split(',').some(s=>{s=s.trim().toLowerCase();return s==='*/*'||s.startsWith('.')&&name.endsWith(s)||s.endsWith('/*')&&type.startsWith(s.slice(0,-1))||s===type||extensions[s]?.includes(suffix)})}
function checkedBitmap(im){if(!im.width||!im.height||im.width>16000||im.height>16000||im.width*im.height>MAX_IMAGE_PIXELS){im.close?.();throw Error('Image is too large to process safely. Use a smaller image (at most 64 megapixels).')}return im}
function pageBudget(count,limit=MAX_RASTER_PAGES){if(count>limit)throw Error('This operation supports up to '+limit+' pages per run. Extract or process a smaller page range.')}
function cancelError(){return new DOMException('Operation cancelled.','AbortError')}
function checkJob(job=currentJob){if(job?.cancelled)throw cancelError()}
function idleTick(){return new Promise(resolve=>setTimeout(resolve,0))}
async function checkpoint(job=currentJob){checkJob(job);await idleTick();checkJob(job)}
function beginJob(label,{cancellable=true}={}){
 if(currentJob)return null;
 let controls=$$('input,select,textarea,button',dialog).filter(e=>e.id!=='cancelJob').map(e=>[e,e.disabled]),job={label,cancellable,cancelled:false,controls,onCancel:new Set(),started:performance.now()};
 currentJob=job;controls.forEach(([e])=>e.disabled=true);
 $('#body').setAttribute('aria-busy','true');$('#body').classList.add('processing-tool');dialog.classList.add('job-running');
 let panel=$('#jobPanel');panel.hidden=false;$('#jobMessage').textContent=label;$('#jobProgress').removeAttribute('value');$('#cancelJob').hidden=!cancellable;$('#cancelJob').disabled=false;
 $('#cancelJob').onclick=()=>cancelJob(job);
 return job;
}
function reportJob(message){let j=currentJob;if(!j||j.cancelled||!message)return;$('#jobMessage').textContent=message;let progress=$('#jobProgress'),p=String(message).match(/(\d+(?:\.\d+)?)\s*%/),n=String(message).match(/(?:page|image|document|file|caching)\s+(\d+)\s*(?:of|\/)\s*(\d+)/i);if(p){progress.max=100;progress.value=Math.min(100,Number(p[1]))}else if(n&&Number(n[2])>0){progress.max=Number(n[2]);progress.value=Math.max(0,Number(n[1])-(/caching/i.test(message)?0:1))}else progress.removeAttribute('value')}
function cancelJob(job=currentJob){
 if(!job||job!==currentJob||!job.cancellable||job.cancelled)return;
 job.cancelled=true;$('#jobMessage').textContent='Stopping at the next safe point…';$('#cancelJob').disabled=true;$('#jobProgress').removeAttribute('value');
 for(const fn of job.onCancel){try{Promise.resolve(fn()).catch(()=>{})}catch{}}
}
function onJobCancel(fn,job=currentJob){if(!job)return ()=>{};if(job.cancelled){try{Promise.resolve(fn()).catch(()=>{})}catch{}}else job.onCancel.add(fn);return ()=>job.onCancel.delete(fn)}
function finishJob(job){if(!job||currentJob!==job)return;currentJob=null;job.onCancel.clear();job.controls.forEach(([e,disabled])=>{if(e.isConnected)e.disabled=disabled});$('#jobPanel').hidden=true;$('#body').removeAttribute('aria-busy');$('#body').classList.remove('processing-tool');dialog.classList.remove('job-running');}
function friendlyError(e){
 let s=e?.message||String(e||'Processing failed.');if(e?.name==='AbortError')return 'Cancelled. Your original files are unchanged.';
 if(/password|encrypted/i.test(s)&&/pdf|password|encrypted/i.test(s))return 'This file is password-protected or encrypted. Use an authorised, unlocked copy. ('+s.slice(0,240)+')';
 if(/invalid pdf|no pdf header|failed to parse pdf/i.test(s))return 'Could not read this PDF. Check that the file is complete and not corrupted.';
 if(/out of memory|allocation failed/i.test(s))return 'Not enough browser memory. Close other tabs or process smaller files.';
 return s.slice(0,500);
}
// Await an interruptible worker call; worker shutdown may not settle the original promise.
async function interruptible(promise,job=currentJob){if(!job)return promise;checkJob(job);let off;try{return await Promise.race([promise,new Promise((_,reject)=>{off=onJobCancel(()=>reject(cancelError()),job)})])}finally{off?.()}}
