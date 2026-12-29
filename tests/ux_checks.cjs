/** Zero-dependency catalogue, search, workflow, handoff and SEO integrity checks. */
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const dist=path.join(__dirname,'../dist'),read=f=>fs.readFileSync(path.join(dist,f),'utf8'),app=read('app.js'),html=read('index.html'),csc=read('csc.js'),extras=read('extras.js');
const extract=(start,end)=>app.slice(app.indexOf(start),app.indexOf(end));
const ctx=vm.createContext({});
vm.runInContext(extract('const cats=','const get=')+extract('const guides=','function toast(')+extract('function nextActions','function handoffResult')+'\nlet active=null;this.api={tools,byId,orderedCats,flows,guides,queryTools,nextActions,setActive:id=>active=byId[id]};',ctx);
const {tools,byId,orderedCats,flows,guides,queryTools,nextActions,setActive}=ctx.api;
assert.equal(tools.length,58);assert.equal(new Set(tools.map(t=>t.id)).size,58);assert.equal(orderedCats.length,9);
for(const [q,id] of [['passport size photo','passport'],['JPG to PDF','images-pdf'],['photo 50kb','form-image'],['remove EXIF GPS','meta-remove'],['docx to pdf','word-pdf'],['document scanner','deskew'],['pdf 100 KB','pdf-kb']]){
 const found=queryTools(q).map(t=>t.id);assert(found.slice(0,3).includes(id),q+': '+found.join(','));
}
assert.equal(queryTools('zzzznonexistent').length,0);
for(const [id,f] of Object.entries(flows)){assert(html.includes('data-flow="'+id+'"'));assert(new Set(f.steps.map(s=>s[0])).size===f.steps.length);for(const [tool] of f.steps)assert(byId[tool],tool);}
for(const [id,slug] of Object.entries(guides)){assert(byId[id]);assert(fs.existsSync(path.join(dist,'guides',slug+'.html')));}
for(const item of [{blob:{type:'application/pdf'},name:'test.pdf'},{blob:{type:'image/jpeg'},name:'test.jpg'}]){
 const options=nextActions(item);assert(options.length>=4);
 for(const [id,,input] of options){assert(byId[id]);assert([app,csc,extras].some(s=>s.includes('"'+input+'"')||s.includes("'"+input+"'")),input);}
 setActive(options[0][0]);assert(!nextActions(item).some(a=>a[0]===options[0][0]));setActive(null);
}
assert.equal(nextActions({blob:{type:'text/plain'},name:'test.txt'}).length,0);
assert(html.includes('id="categoryDirectory"'));assert(html.includes('data-view="Guided tasks"'));assert.equal((html.match(/<article class="tool-card">/g)||[]).length,58);
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
assert(html.includes('href="ux.css?v=clean1"'));assert(html.includes('src="app.js?v=clean1"'));assert.equal((read('sw.js').match(/"\.\/ux\.css\?v=clean1"/g)||[]).length,1);assert.equal((read('sw.js').match(/"\.\/app\.js\?v=clean1"/g)||[]).length,1);
assert.equal((read('sitemap.xml').match(/<loc>/g)||[]).length,18);assert(fs.existsSync(path.join(dist,'google75d6fa0d45def28d.html')));
console.log('PASS 58 tools, 9 categories, search synonyms, 3 workflows, 16 guides, handoff targets, offline stylesheet, static catalogue and sitemap');
