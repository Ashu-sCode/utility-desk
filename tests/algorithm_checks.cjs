/** Run with npm install --no-save @napi-rs/canvas, then node tests/algorithm_checks.cjs. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const canvasLib=require('@napi-rs/canvas');global.window={};require('../dist/vendor/pdf-lib.js');const PDF=global.window.PDFLib;delete global.window;
const js=p=>fs.readFileSync(path.join(__dirname,'../dist',p),'utf8');
const ctx=vm.createContext({console,Blob,File,TextEncoder,TextDecoder,Uint8Array,Int32Array,Uint32Array,DataView,document:{createElement:t=>{assert.equal(t,'canvas');const c=canvasLib.createCanvas(1,1);c.toBlob=(cb,m,q)=>{try{cb(new Blob([c.toBuffer(m,q===undefined?undefined:Math.round(q*100))],{type:m}))}catch(e){cb(null)}};return c}},lib:async()=>PDF,pjs:async()=>{throw Error('PDF.js browser check requires browser')},blob:(c,m,q)=>new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(Error('encode failed')),m,q))});
const app=js('app.js'),opt=app.slice(app.indexOf('async function optimizePdfStructure'),app.indexOf('async function process('));
vm.runInContext(js('csc.js')+'\n'+js('extras.js')+'\n'+opt,ctx);
async function go(){
 const {canvas,cappedJpeg,jpegDpi,mmPx,detectPaperCorners,projectQuad,metadataInventory,optimizePdfStructure,pdfLimit}=vm.runInContext('({canvas,cappedJpeg,jpegDpi,mmPx,detectPaperCorners,projectQuad,metadataInventory,optimizePdfStructure,pdfLimit})',ctx);
 const c=canvas(413,531),x=c.getContext('2d'),im=x.createImageData(c.width,c.height);
 let seed=17;for(let i=0;i<im.data.length;i+=4){seed=(1664525*seed+1013904223)>>>0;im.data[i]=seed&255;im.data[i+1]=(seed>>>8)&255;im.data[i+2]=(seed>>>16)&255;im.data[i+3]=255}x.putImageData(im,0,0);
 assert.equal(mmPx(35,300),413);assert.equal(mmPx(45,300),531);
 let r=await cappedJpeg(c,40000,false);assert(r.blob.size<=40000);assert.equal(r.width,413);assert.equal(r.height,531);
 let dpi=await jpegDpi(r.blob,300),a=new Uint8Array(await dpi.arrayBuffer());let found=false;for(let i=0;i<a.length-16;i++)if(a[i]===255&&a[i+1]===224&&String.fromCharCode(...a.slice(i+4,i+9))==='JFIF\0'){assert.equal(a[i+11],1);let d=new DataView(a.buffer);assert.equal(d.getUint16(i+12),300);assert.equal(d.getUint16(i+14),300);found=true;break}assert(found);
 console.log('PASS JPEG cap, preserved pixel dimensions, print density');
 const paper=canvas(800,1000),p=paper.getContext('2d');p.fillStyle='#30343c';p.fillRect(0,0,800,1000);p.fillStyle='#f8f8ef';p.beginPath();p.moveTo(145,110);p.lineTo(690,165);p.lineTo(650,860);p.lineTo(100,830);p.closePath();p.fill();p.fillStyle='#555';for(let i=0;i<8;i++)p.fillRect(180,240+i*55,390,5);
 const corners=detectPaperCorners(paper);assert(Math.abs(corners[0].x-145/800)<.04);assert(Math.abs(corners[2].y-860/1000)<.04);const straight=projectQuad(paper,corners,2400);assert(straight.width>480&&straight.width<660);assert(straight.height>650&&straight.height<820);
 const flat=canvas(200,200);flat.getContext('2d').fillStyle='white';flat.getContext('2d').fillRect(0,0,200,200);assert.throws(()=>detectPaperCorners(flat),/not clear enough/);
 console.log('PASS high-contrast corner detection, perspective geometry, ambiguous input rejected');
 const jpg=await ctx.blob(c,'image/jpeg',.8),arr=new Uint8Array(await jpg.arrayBuffer()),segment=Uint8Array.from([255,225,0,8,69,120,105,102,0,0]),tagged=new File([arr.slice(0,2),segment,arr.slice(2)],'tagged.jpg',{type:'image/jpeg'});
 assert.match(await metadataInventory(tagged),/EXIF block/);assert.doesNotMatch(await metadataInventory(jpg,'clean.jpg'),/EXIF block/);
 console.log('PASS metadata inventory detects EXIF block in original only');
 const pdf=await PDF.PDFDocument.create(),page=pdf.addPage();page.drawText('Selectable sample text');let src=await pdf.save({useObjectStreams:false});const file=new File([src],'sample.pdf',{type:'application/pdf'}),opt=await optimizePdfStructure(file);let reopened=await PDF.PDFDocument.load(opt);assert.equal(reopened.getPageCount(),1);assert(opt.length<src.length);
 const original=await pdfLimit(file,10240,()=>{},'preserve');assert.equal(original.bytes,file);console.log('PASS PDF structural re-save and already-compliant target path');
}
go().catch(e=>{console.error(e);process.exitCode=1});
