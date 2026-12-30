(() => {
'use strict';
const $ = id => document.getElementById(id);
const q=$('query'), state=$('state'), status=$('status'), sort=$('sort'), dialog=$('dialog');
const rows=$('rows'), count=$('count'), empty=$('empty'), context=$('context');
const pagesize=10;
const byCIN=new Map(companies.map(c=>[c.company_number,c]));
const search=Directory.createIndex(companies);
const esc = s => String(s).replace(/[&<>"']/g, ch => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[ch]));
const icons={
  search:'<circle cx="10.8" cy="10.8" r="7.7"/><path d="m16.5 16.5 5 5"/>',
  'search-x':'<circle cx="10.8" cy="10.8" r="8.1"/><path d="m16.5 16.5 5 5M8.5 8.5 13 13m0-4.5L8.5 13"/>',
  x:'<path d="M6 6l12 12M6 18 18 6"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  left:'<path d="m15 6-6 6 6 6"/>',
  right:'<path d="m9 6 6 6-6 6"/>',
  pin:'<path d="M20 10c0 5.5-8 12-8 12s-8-6.5-8-12a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
  'circle-check':'<circle cx="12" cy="12" r="9.2"/><path d="m8 12 2.6 2.6L16.3 9"/>',
  bookmark:'<path d="M5 4.8C5 3.8 5.8 3 6.8 3h10.4c1 0 1.8.8 1.8 1.8V21l-7-4.6L5 21Z"/>',
  help:'<circle cx="12" cy="12" r="9.5"/><path d="M9.3 9a2.8 2.8 0 1 1 4.5 2.3c-1.3.9-1.8 1.1-1.8 2.4M12 17h.01"/>',
  sort:'<path d="M8 5h12M8 10h8M8 15h4M4 5v14m-3-3 3 3 3-3"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2.6"/><path d="M15.5 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v9.5a2 2 0 0 0 2 2h1"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  Electricals:'<path d="M13.8 2 3.6 13.5h7.2L10 22 20.4 10h-7.5Z"/>',
  Healthcare:'<path d="M19.4 13.7c5.7-6.9-1.8-13.3-7.4-7.8C6.4.4-1.1 6.8 4.6 13.7L12 21Z"/><path d="M3.4 12h5l1.9-3.4 3.2 6.3 1.9-3H21"/>',
  Software:'<path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/>',
  Foods:'<path d="M4 3v5a3.5 3.5 0 0 0 7 0V3M7.5 3v18M19.5 3c-3.5 1.7-5 4.6-5 10h5m0-10v18"/>',
  Agro:'<path d="M4 16C1 3 15 7 20.8 3c.4 16-8.2 18.5-14.8 15m-3 3 12.5-11M10 14v-4m0 4h4"/>',
  Trading:'<path d="M3 3v18h18M7 16v-3m5 3V9m5 7V7M6 9l5-5 4 2 5-4"/>',
  Packaging:'<path d="m3 7 9-5 9 5v10l-9 5-9-5Zm0 0 9 5 9-5M12 12v10m-4.5-17.5 9 5v4"/>',
  Chemicals:'<path d="M9 3h6m-5 0v7L4.2 19a1.5 1.5 0 0 0 1.3 2.2h13a1.5 1.5 0 0 0 1.3-2.2L14 10V3M7 15h10M12 18h.01"/>',
  Logistics:'<path d="M3 17H2V5h12v12H8m6-9h4l4 5v4h-2m-4 0h-3m2-4h6"/><circle cx="5.5" cy="17.5" r="2.5"/><circle cx="18" cy="17.5" r="2.5"/>',
  Infra:'<path d="M3 21h18M5 21V3h10v18m0-12h5v12M8.5 7h3m-3 4h3m-3 4h3"/>',
  Steels:'<path d="m12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5"/>',
  Textiles:'<path d="m9 3-7 4.5L5 13l2-1v9h10v-9l2 1 3-5.5L15 3a3 3 0 0 1-6 0Z"/>'
};
const colors={
  Electricals:['#255ed2','#e8f1ff'],Healthcare:['#077d70','#ddf6f0'],Software:['#7251d4','#f0ebff'],
  Foods:['#bc671d','#fff0dd'],Agro:['#36833f','#e4f5e5'],Trading:['#2261bc','#e4efff'],
  Packaging:['#b06520','#fff1de'],Chemicals:['#246eaa','#e5f4ff'],Logistics:['#335cce','#e7f0ff'],
  Infra:['#0c847b','#dff4f0'],Steels:['#4f61bd','#e9edff'],Textiles:['#bc4e83','#fce8f2']
};
function icon(type,filled=false) {
  return `<svg width="20" height="20" viewBox="0 0 24 24" fill="${filled?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[type]}</svg>`;
}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const statusStyles={'Active':'active-pill','Strike Off':'strike','Under Liquidation':'liquidation','Amalgamated':'amalgamated'};
function badge(c){return `<span class="pill ${statusStyles[c.status]}">${esc(c.status)}</span>`;}
function industry(c) {
  const sector=c.name.split(' ')[1];
  const [tone,wash]=colors[sector]||colors.Infra;
  return `<span class="industry" style="--tone:${tone};--wash:${wash}">${icon(icons[sector]?sector:'Infra')}</span>`;
}
const rupees = v=>'₹'+v.toLocaleString('en-IN');
const capital = v => v>=1e7 ? '₹'+(v/1e7).toLocaleString('en-IN')+' Cr' : '₹'+(v/1e5).toLocaleString('en-IN')+' Lakh';
const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
function date(str) {
  const [y,m,d]=str.split('-');
  return d+' '+months[Number(m)-1]+' '+y;
}
for (const select of [state,status]) {
  const values = [...new Set(companies.map(c=>c[select.id]))].sort();
  values.forEach(v=>select.add(new Option(v,v)));
}
const storedKey='filesure:saved:v1';
let saved=new Set(), showingSaved=false, page=1, prior='', lastHits=[], activeDialog='';
function loadSaved(){
  try {
    saved=new Set(JSON.parse(localStorage.getItem(storedKey)||'[]').filter(cin=>byCIN.has(cin)));
  }catch{ saved=new Set(); }
}
loadSaved();
const isFiltered=()=>!!(state.value||status.value);
const query=()=>q.value.trim();
const plural=n=>n===1?'company':'companies';
const onlySaved=()=>showingSaved?saved:null;
const defaultSort=()=>query()?'match':'newest';
function choose(select,value,fallback=''){
  select.value=value;
  if (select.selectedIndex<0) select.value=fallback;
}
function readURL(){
  const params=new URLSearchParams(location.search);
  q.value=params.get('q')||'';
  choose(state,params.get('state')||''); choose(status,params.get('status')||'');
  showingSaved=params.has('saved');
  page=Math.max(1,parseInt(params.get('page'),10)||1);
  choose(sort,params.get('sort')||defaultSort(),defaultSort());
  const cin=params.get('cin');
  if(dialog.open) dialog.close();
  render(false);
  if (byCIN.has(cin)) showDetails(cin);
}
function writeURL(push=false){
  const url=new URL(location.href);
  url.search='';
  const params=url.searchParams;
  if (query()) params.set('q',query().slice(0,121));
  if (state.value) params.set('state',state.value);
  if (status.value) params.set('status',status.value);
  if (showingSaved) params.set('saved','1');
  if (sort.value!==defaultSort()) params.set('sort',sort.value);
  if (page>1) params.set('page',page);
  if (activeDialog && byCIN.has(activeDialog)) params.set('cin',activeDialog);
  try{history[push?'pushState':'replaceState'](push?{details:true}:history.state,'',url);}catch{}
}
function cinLine(c){
  return `<div class="cin"><span>${esc(c.company_number)}</span><button class="icon-btn copy" data-copy="${esc(c.company_number)}" title="Copy CIN" aria-label="Copy CIN ${esc(c.company_number)}">${icon('copy')}</button></div>`;
}
function saveButton(c,full=false){
  const selected=saved.has(c.company_number), label=selected?'Remove from saved':'Save company';
  return `<button class="${full?'primary':'icon-btn'} save" data-save="${esc(c.company_number)}" aria-label="${label}, ${esc(c.name)}, ${esc(c.state)}" title="${label}" aria-pressed="${selected}">${icon('bookmark',selected)}${full?(selected?'Saved':'Save company'):''}</button>`;
}
function row({company:c,byFormer}){
  const former=c.old_name && byFormer ? `<span class="former matched">Formerly ${esc(c.old_name)}</span>`:'';
  return `<tr data-cin="${esc(c.company_number)}">
    <td><div class="company">${industry(c)}<div class="company-info">
    <button class="company-name" aria-haspopup="dialog">${esc(c.name)}</button>
    ${cinLine(c)}${former}</div></div></td>
    <td data-label="State">${esc(c.state)}</td><td data-label="Incorporated"><time datetime="${esc(c.incorporated)}">${date(c.incorporated)}</time></td>
    <td data-label="Paid-up capital"><span title="${rupees(c.paid_up_capital_inr)}">${capital(c.paid_up_capital_inr)}</span></td>
    <td>${badge(c)}</td><td>${saveButton(c)}</td></tr>`;
}
function renderPages(total,pages,start){
  const el=$('pagination');
  el.hidden=pages<=1;
  if (el.hidden) return;
  const keys=[1,2,page-1,page,page+1,pages];
  if(page<=3) keys.push(3,4);
  if(page>=pages-2) keys.push(pages-3,pages-2);
  let prev=0, links='';
  for (const p of [...new Set(keys)].filter(x=>x>=1&&x<=pages).sort((a,b)=>a-b)){
    if (p-prev>1) links+='<span aria-hidden="true">…</span>';
    links+=`<button ${p===page?'aria-current="page"':''} data-page="${p}" aria-label="Page ${p}">${p}</button>`;
    prev=p;
  }
  el.innerHTML=`<span>Showing ${start+1}–${Math.min(total,start+pagesize)} of ${total}</span>
   <nav class="pager" aria-label="Results pages"><button aria-label="Previous page" data-page="${page-1}" ${page===1?'disabled':''}>${icon('left')}</button>${links}<button aria-label="Next page" data-page="${page+1}" ${page===pages?'disabled':''}>${icon('right')}</button></nav>`;
}
function showEmpty(hits){
  const term=query(), unfiltered=Directory.select(hits,{saved:onlySaved()}).length;
  let title='No companies found', advice='Check the spelling, try part of a name, or enter a company number (CIN).', label='Clear search', action='clear-query', symbol='search-x';
  if (term.length>120){
    title='Search is too long';
    advice='Use up to 120 characters. Try just the distinctive part of the name or a 21-character CIN.';
  }else if (showingSaved && !saved.size) {
    title='No saved companies yet'; symbol='bookmark';
    advice='Use the bookmark beside any company to save it on this device.';label='Browse companies';action='all';
  }else if (isFiltered() && unfiltered) {
    title='No companies match these filters';
    advice=`Clear the state and status filters to see ${unfiltered} matching ${plural(unfiltered)}.`;
    label='Clear filters'; action='clear-filters';
  }else if (showingSaved) {
    title='No matches in saved companies';
    advice='Try another name or search the full directory.'; label='Search all companies';action='all';
  }else if (term) {
    title=Array.from(term).length>21?'No matches found':'No matches for “'+term+'”';
    if (!/[a-z0-9]/i.test(term)) advice='Enter a name using English letters or try the company number (CIN).';
    else if (/\d/.test(term)) advice='Check the letters and digits of the CIN, try its last six digits, or use the company name.';
  }else{
    label='Clear filters';action='clear-filters';advice='Try another state or company status.';
  }
  empty.innerHTML=`<div class="empty-icon">${icon(symbol)}</div><h3>${esc(title)}</h3><p>${esc(advice)}</p><button data-action="${action}" class="secondary">${label}</button>`;
}
const homeSummary=$('summary').textContent;
function updateSavedNav(){
  $('browse').setAttribute('aria-pressed',String(!showingSaved));
  $('lead').textContent=showingSaved?'Saved':'Find the right';
  $('accent').textContent=showingSaved?'companies.':'company.';
  $('summary').textContent=showingSaved?'Search the companies you’ve bookmarked in this browser.':homeSummary;
  $('examples').hidden=showingSaved;
  document.title=showingSaved?'Saved companies · FileSure':'Company search · FileSure';
  $('saved-count').hidden=!saved.size;
  $('saved-count').textContent=saved.size;
  $('saved').setAttribute('aria-pressed',String(showingSaved));
  $('saved').querySelector('[data-icon]').innerHTML=icon('bookmark',showingSaved);
}
function render(sync=true){
  const term=query();
  if (term!==prior||!lastHits.length){lastHits=search(term);prior=term;}
  if (!term && sort.value==='match') sort.value='newest';
  sort.options[0].hidden=!term;
  const matches=Directory.select(lastHits,{state:state.value,status:status.value,sort:sort.value,saved:onlySaved()});
  const total=matches.length, pages=Math.max(1,Math.ceil(total/pagesize));
  page=Math.min(page,pages);
  const start=(page-1)*pagesize;
  count.textContent=total+' '+plural(total);
  $('clear').hidden=!q.value;
  $('reset').hidden=!isFiltered();
  $('announcer').textContent=total?count.textContent+' found. Page '+page+' of '+pages+'.':'No matches. '+(term.length>120?'Search is too long.':'Try a different search or change the filters.');
  for(const el of [state,status]) el.parentElement.classList.toggle('active',!!el.value);
  updateSavedNav();
  const notes=[];
  if (showingSaved) notes.push('<span>Saved on this device</span><button class="link" data-action="all">Show all companies</button>');
  if (total && matches.every(hit=>hit.approximate)) notes.push('<span>Showing close matches. Check the CIN before choosing a company.</span>');
  context.hidden=!notes.length;
  context.innerHTML=notes.join('');
  $('table-frame').hidden=!total;
  sort.parentElement.hidden=!total;
  empty.hidden=!!total;
  rows.innerHTML=matches.slice(start,start+pagesize).map(row).join('');
  if (total) renderPages(total,pages,start);
  else showEmpty(lastHits);
  if(sync) writeURL();
}
let timer,notifyTimer;
function changeQuery(term,reset=false){
  clearTimeout(timer);
  if(reset) {state.value='';status.value='';showingSaved=false;}
  q.value=term;
  page=1;
  sort.value=defaultSort();
  render();
}
function notify(text){
  const message=$('message');
  (dialog.open?dialog:document.body).append(message);
  message.textContent=text;message.hidden=false;
  clearTimeout(notifyTimer);
  notifyTimer=setTimeout(()=>{message.hidden=true;},2200);
}
async function copy(text,button,what){
  try{
    try {await navigator.clipboard.writeText(text);}
    catch{
      const area=document.createElement('textarea');
      area.value=text;area.style.position='fixed';area.style.opacity='0';
      (dialog.open?dialog:document.body).append(area);
      area.select();
      const ok=document.execCommand('copy');
      area.remove();button.focus({preventScroll:true});
      if(!ok) throw Error();
    }
    const glyph=button.querySelector('svg');
    glyph.outerHTML=icon('check');
    setTimeout(()=>{if(button.isConnected)button.querySelector('svg').outerHTML=icon('copy');},1600);
    notify(what+' copied');
  }catch{notify('Copy unavailable. Select and copy the text manually.');}
}
function toggleSaved(cin,button){
  const was=saved.has(cin);
  if(was) saved.delete(cin);else saved.add(cin);
  try{localStorage.setItem(storedKey,JSON.stringify([...saved]));notify(was?'Removed from saved':'Company saved on this device');}
  catch{notify('Changes will last until you reload this page.');}
  const hadFocus=document.activeElement===button;
  const inDialog=dialog.contains(button);
  if(showingSaved) render();
  else{
    updateSavedNav();
    const rowButton=rows.querySelector('[data-save="'+cin+'"]');
    if(rowButton) rowButton.outerHTML=saveButton(byCIN.get(cin));
  }
  if(inDialog) button.outerHTML=saveButton(byCIN.get(cin),true);
  if (hadFocus){
    const target=(inDialog?dialog:rows).querySelector('[data-save="'+cin+'"]')||count;
    target.focus({preventScroll:true});
  }
}
function popup(content){
  if(dialog.contains($('message'))) document.body.append($('message'));
  dialog.innerHTML=`<div class="popup"><button aria-label="Close" class="icon-btn close" data-action="close" autofocus>${icon('x')}</button>${content}</div>`;
  dialog.showModal();
}
function showDetails(cin){
  const c=byCIN.get(cin);
  activeDialog=cin;
  popup(`${industry(c)}
    <h2 id="dialog-title">${esc(c.name)}</h2>${cinLine(c)}
    <dl>
     ${c.old_name?`<div class="full"><dt>Former name</dt><dd>${esc(c.old_name)}</dd></div>`:''}
     <div><dt>State</dt><dd>${esc(c.state)}</dd></div>
     <div><dt>Status</dt><dd>${badge(c)}</dd></div>
     <div><dt>Incorporated</dt><dd>${date(c.incorporated)}</dd></div>
     <div><dt>Paid-up capital</dt><dd>${rupees(c.paid_up_capital_inr)}</dd></div>
    </dl>
    <div class="actions"><button class="secondary" data-details="${esc(cin)}">${icon('copy')}Copy details</button>${saveButton(c,true)}</div>`);
}
function tips(){
  activeDialog='tips';
  popup(`<div class="tips"><h2 id="dialog-title">Search tips</h2>
  <h3>Start with a name</h3><p>Try just <button class="link" data-example="Kaveriya">Kaveriya</button>. You can leave out “Private Limited” or use “Pvt Ltd”. Small spelling mistakes are fine.</p>
  <h3>Use a former name</h3><p>Search <button class="link" data-example="Harbourly Electricals">Harbourly Electricals</button> to see both current and former names. Look for “Formerly” under the CIN.</p>
  <h3>Check the company number</h3><p>A Corporate Identification Number (CIN) identifies one company. Try <button class="link" data-example="U63241UP2023PTC100000">U63241UP2023PTC100000</button> or its last six digits.</p>
  <h3>Narrow the results</h3><p>Choose a state or status, then open a company to see its details. Bookmarks stay in this browser.</p>
  <button class="primary" data-action="close">Got it</button></div>`);
}
function closePopup(){
  if(!dialog.open) return;
  dialog.close();
  const details=byCIN.has(activeDialog);
  activeDialog='';
  if(details && history.state?.details) history.back();
  else if(details) writeURL();
}
dialog.addEventListener('cancel',e=>{e.preventDefault();closePopup();});
dialog.addEventListener('click',e=>{if(e.target===dialog)closePopup();});
window.addEventListener('popstate',()=>{clearTimeout(timer);activeDialog='';readURL();});
window.addEventListener('storage',e=>{if(e.key===storedKey){loadSaved();render();}});
function scrollToResults(){
  count.focus({preventScroll:true});
  $('results').scrollIntoView({block:'start'});
}
function clearQuery(){changeQuery('');q.focus();}
q.addEventListener('input',()=>{
  $('clear').hidden=!q.value;
  clearTimeout(timer);
  timer=setTimeout(()=>changeQuery(q.value),95);
});
q.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();clearQuery();}});
$('clear').onclick=clearQuery;
$('search').addEventListener('submit',e=>{
  e.preventDefault();clearTimeout(timer);
  if(query()!==prior)sort.value=defaultSort();
  page=1;render();
  count.focus({preventScroll:true});
  $('search').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
});
for(const el of [state,status,sort]) el.onchange=()=>{page=1;render();};
function clearFilters(){state.value='';status.value='';page=1;render();}
$('reset').onclick=clearFilters;
$('tips').onclick=tips;
$('browse').onclick=()=>{
  if(showingSaved){showingSaved=false;page=1;render();}
  q.focus();q.select();
};
$('saved').onclick=()=>{showingSaved=!showingSaved;page=1;render();};
document.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(!btn && !e.target.closest('tr[data-cin]')) return;
  const data=btn?.dataset||{};
  if(data.copy) return copy(data.copy,btn,'CIN');
  if(data.details){
    const c=byCIN.get(data.details);
    const text=[c.name,c.company_number,c.old_name&&('Formerly '+c.old_name),c.state,c.status,'Incorporated '+date(c.incorporated),'Paid-up capital '+rupees(c.paid_up_capital_inr)].filter(Boolean).join('\n');
    return copy(text,btn,'Company details');
  }
  if(data.save) return toggleSaved(data.save,btn);
  if(data.page){page=Number(data.page);render();scrollToResults();return;}
  if(data.example){
    closePopup();changeQuery(data.example,true);
    if(matchMedia('(max-width:690px)').matches) q.blur();
    return;
  }
  if(data.action==='close') return closePopup();
  if(data.action==='clear-query') return clearQuery();
  if(data.action==='clear-filters') return clearFilters();
  if(data.action==='all'){showingSaved=false;page=1;render();return;}
  const tr=e.target.closest('tr[data-cin]');
  if(tr && !window.getSelection()?.toString()){showDetails(tr.dataset.cin);writeURL(true);}
});
function adaptPlaceholder(){
  const width=q.getBoundingClientRect().width;
  q.placeholder=width<186?'Name or CIN':width<253?'Name, old name or CIN':width<365?'Name, former name or CIN':'Enter a company name, former name or CIN';
}
new ResizeObserver(adaptPlaceholder).observe(q);
readURL();
})();
