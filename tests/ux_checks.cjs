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
assert(html.includes('href="ux.css?v=clean1"'));assert(html.includes('src="app.js?v=seo1"'));assert.equal((read('sw.js').match(/"\.\/ux\.css\?v=clean1"/g)||[]).length,1);assert.equal((read('sw.js').match(/"\.\/app\.js\?v=seo1"/g)||[]).length,1);
assert.equal((read('sitemap.xml').match(/<loc>/g)||[]).length,20);assert(fs.existsSync(path.join(dist,'google75d6fa0d45def28d.html')));
console.log('PASS 58 tools, 9 categories, search synonyms, 3 workflows, 17 guides, handoff targets, offline stylesheet, static catalogue and sitemap');

// Search-facing pages: matching metadata, complete sitemap, crawlable hierarchy and valid internal links.
const baseURL='https://ashu-scode.github.io/utility-desk/',xml=read('sitemap.xml');
const urls=Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g),m=>m[1]);
assert.deepEqual(urls,read('sitemap.txt').trim().split(/\r?\n/));assert.equal(new Set(urls).size,20);
const pages=new Map(),titles=new Set(),descs=new Set();
for(const url of urls){
 const rel=url.slice(baseURL.length)||'index.html',source=read(rel);
 const title=source.match(/<title>(.*?)<\/title>/)?.[1],description=source.match(/<meta name="description" content="([^"]+)">/)?.[1];
 assert(title&&description,url);assert(!titles.has(title),'Duplicate title: '+title);assert(!descs.has(description),'Duplicate description: '+description);titles.add(title);descs.add(description);
 assert(source.includes('rel="canonical" href="'+url+'"'),url);
 assert(source.includes('property="og:title" content="'+title+'"'),url);assert(source.includes('property="og:description" content="'+description+'"'),url);
 const graph=JSON.parse(source.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
 assert(graph['@graph'].some(n=>n.url===url),url);
 assert(source.includes('rel="icon" type="image/png" sizes="192x192"'),url);
 pages.set(url,source);
}
const normalized=url=>url.href.split('#')[0].split('?')[0];
const reachable=new Set([baseURL]),pending=[baseURL];
while(pending.length){
 const url=pending.shift(),source=pages.get(url);
 for(const [,href] of source.matchAll(/<a\s+[^>]*href="([^"]+)"/g)){
  const target=new URL(href.replace(/&amp;/g,'&'),url);
  if(!target.href.startsWith(baseURL))continue;
  let t=normalized(target);if(t===baseURL+'index.html')t=baseURL;
  assert(pages.has(t),'Unlisted or broken internal page: '+href+' from '+url);
  if(target.hash.startsWith('#tool='))assert(byId[target.hash.slice(6)],'Unknown tool '+href);
  if(!reachable.has(t)){reachable.add(t);pending.push(t)}
 }
}
assert.equal(reachable.size,urls.length,'Every indexed page must be reachable through HTML links');
const hub=read('guides/index.html');
for(const slug of Object.values(guides))assert(hub.includes('href="'+slug+'.html"'),slug);
assert(hub.includes('href="online-application-files.html"'));assert(html.includes('href="guides/index.html" id="footerGuides"'));assert(read('seo.js').includes("selectView('All tools')"));
const icon=fs.readFileSync(path.join(dist,'icon-192.png'));assert.equal(icon.readUInt32BE(16),192);assert.equal(icon.readUInt32BE(20),192);
for(const name of ['guides/index.html','guides/online-application-files.html'])assert(read('sw.js').includes('"./'+name+'"'));
console.log('PASS SEO: 20 unique canonical pages, sitemap parity, all pages reachable from crawlable links, guide destinations and square favicon');
