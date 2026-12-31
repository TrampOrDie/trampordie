/* Outside Construction Transition Guide. Keep original anchor and task keys
   stable, even when adjacent sections are read together as chapters. */
'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const esc = text => text.replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const key = (s,i) => s.slug+'::'+i;
const num = n => String(n).padStart(2,'0');
const LS_KEY = 'outside_guide_checkmarks_v1';
const PLACE = 'outside_guide_place_v1';
const chapters = [
  {first:1, name:'Leaving the power company'},
  {first:5, name:'Cards, tools & paperwork'},
  {first:12, name:'Benefits & your ticket'},
  {first:18, name:'Signing the books'},
  {first:22, name:'Finding work & taking a call'},
  {first:31, name:'Life on the road'}
];
// Each entry in content is one paragraph. Keep the section IDs stable for
// bookmarks, saved reading positions and checklist progress.
function paragraphs(s) {
  const ink = s.slug === "36-lets-drag" ? '<img class="drag-art" src="/assets/draggin-up.webp" width="1536" height="1024" alt="A dragonfly hauling a Tramp or Die bag full of cash." loading="lazy">' : "";
  return ink + s.content.map((p,i)=>{
    const style = s.n===1 && i===0 ? 'lead' : i===s.pull ? 'pull' : '';
    return '<p class="'+style+'">'+esc(p)+'</p>';
  }).join('');
}
const reader=$('#content'), tools=$('.tools'), search=$('#search'), sheet=$('#checklistDialog');
let sections=[], tasks=[], state={}, currentChapter=0, active=null, storageOK=true;
function load(name){
  try { return localStorage.getItem(name); }
  catch { unavailable(); return null; }
}
function save(name,value){
  try { localStorage.setItem(name,value); } catch { unavailable(); }
}
function unavailable(){
  storageOK=false;
  $('#storageInfo').textContent='This browser can’t save your progress. It’ll reset if you leave or reload the page.';
}
function readChecks(){
  try{
    const stored=JSON.parse(load(LS_KEY));
    return stored && typeof stored==='object' && !Array.isArray(stored) ? stored : {};
  } catch { return {}; }
}
function setChecks(keys,checked){
  if(storageOK) state=readChecks();
  for(const k of keys){
    if(checked) state[k]=true;
    else delete state[k];
  }
  save(LS_KEY,JSON.stringify(state));
  refreshCounts();
}
function refreshCounts(){
  const done = tasks.filter(k=>state[k]).length;
  for(const el of all('progress')) { el.max=tasks.length; el.value=done; }
  for(const el of all('[data-count]')) el.textContent=done+' / '+tasks.length;
  for(const input of all('[data-task]')) input.checked=!!state[input.dataset.task];
  for(const block of all('.task-group')){
    const inputs=block.querySelectorAll('input');
    const count=block.querySelectorAll(':checked').length;
    block.querySelector('.task-count').textContent=count+' / '+inputs.length;
    if(block.querySelector('.bulk')){
      block.querySelector('[data-action=markSection]').disabled=count===inputs.length;
      block.querySelector('[data-action=clearSection]').disabled=!count;
    }
  }
  $('#markAll').disabled=done===tasks.length;
  $('#clearAll').disabled=!done;
}
function checklist(s,master=false){
  if(!s.checklist.length) return '';
  const title=master ? '<a href="#'+s.slug+'">'+esc(s.title)+'</a>' : 'Checklist';
  const items=s.checklist.map((t,i)=>
    '<label class="task"><input type="checkbox" data-task="'+key(s,i)+'"><span>'+esc(t)+'</span></label>').join('');
  return '<div class="task-group"><h3 class="task-title">'+title+'<span class="task-count"></span></h3>'+items+
    (master?'':'<div class="bulk"><button data-action="markSection">Mark section</button><button data-action="clearSection">Clear section</button></div>')+'</div>';
}
function buildChapters(){
  chapters.forEach((ch,i)=>{
    ch.sections=sections.slice(ch.first-1,chapters[i+1] ? chapters[i+1].first-1 : sections.length);
    ch.sections.forEach(s=>s.chapter=i);
    ch.slug=ch.sections[0].slug;
  });
  all('.chapters').forEach((nav,index)=>{
    nav.innerHTML=chapters.map((c,i)=>{
      const id='chapter-nav-'+index+'-'+i;
      return '<div class="entry"><button class="chapter-row" data-index="'+i+'" aria-expanded="false" aria-controls="'+id+'"><span>'+num(i+1)+'</span><span>'+esc(c.name)+'</span><i class="expand" aria-hidden="true"></i></button>'+
        '<div class="section-links" id="'+id+'" hidden>'+c.sections.map(s=>'<a href="#'+s.slug+'">'+esc(s.title)+'</a>').join('')+'</div></div>';
    }).join('');
  });
  reader.innerHTML=chapters.map((c,i)=>{
    const prev=chapters[i-1],next=chapters[i+1];
    const links=(prev?'<a href="#'+prev.slug+'"><span>Previous chapter</span>'+esc(prev.name)+'</a>':'')+
      (next?'<a href="#'+next.slug+'"><span>Next chapter</span>'+esc(next.name)+'</a>':'<a href="#top"><span>End of the guide</span>Back to top</a>');
    return '<article class="chapter" aria-label="'+esc(c.name)+'" hidden>'+
      '<div class="flash" style="--x:'+(i%3*50)+'%;--y:'+(i<3?0:100)+'%" aria-hidden="true"></div>'+
      '<p class="chapter-name"><svg aria-hidden="true"><use href="#bolt"/></svg>Chapter '+num(i+1)+'</p>'+
      c.sections.map((s,j)=>{
        const title='<span class="section-title">'+esc(s.title)+'</span>';
        const id='body-'+s.n;
        return '<section class="topic" id="'+s.slug+'" tabindex="-1"><h2>'+
          (j?'<button class="topic-toggle" aria-expanded="true" aria-controls="'+id+'">'+title+'<span aria-hidden="true" class="expand"></span></button>':title)+
          '</h2><div class="topic-body" id="'+id+'"><div class="copy">'+paragraphs(s)+'</div>'+checklist(s)+'</div></section>';
      }).join('')+'<nav class="pager" aria-label="Continue reading">'+links+'</nav></article>';
  }).join('');
  $('#masterChecklist').innerHTML=sections.map(s=>checklist(s,true)).join('');
}
function expand(button,open){
  button.setAttribute('aria-expanded',String(open));
  document.getElementById(button.getAttribute('aria-controls')).hidden=!open;
}
function startAt(s){
  $('#start').href='#'+s.slug;
  $('#start span').textContent=s.n===1?'Start reading':'Keep reading';
  $('#start').title=s.title;
}
function selectSection(s){
  if(active===s) return;
  active=s;
  all('.section-links [aria-current]').forEach(link=>link.removeAttribute('aria-current'));
  all('.section-links a[href="#'+s.slug+'"]').forEach(link=>link.setAttribute('aria-current','location'));
}
function showChapter(s,jump=false){
  currentChapter=s.chapter;
  all('.chapter').forEach((el,i)=>el.hidden=i!==currentChapter);
  all('.chapter-row').forEach(b=>{
    const chosen=Number(b.dataset.index)===currentChapter;
    b.classList.toggle('selected',chosen);
    expand(b,chosen);
  });
  const target=document.getElementById(s.slug);
  const toggle=target.querySelector('.topic-toggle');
  if(toggle) expand(toggle,true);
  selectSection(s);
  if(jump){
    const position=s===chapters[currentChapter].sections[0]?reader:target;
    target.focus({preventScroll:true});
    position.scrollIntoView({block:'start'});
    $('#sidebar').scrollTop=0;
    const shown=$('#sidebar .selected');
    if(shown.offsetTop>$('#sidebar').clientHeight/2) $('#sidebar').scrollTop=shown.offsetTop-50;
    remember(s);
  }
}
function remember(s){
  if($('#start').hash!=='#'+s.slug) { save(PLACE,s.slug); startAt(s); }
}
function track(){
  const offset=tools.offsetHeight+70;
  if(reader.getBoundingClientRect().top>offset) return;
  let found=chapters[currentChapter].sections[0];
  for(const s of chapters[currentChapter].sections){
    if(document.getElementById(s.slug).getBoundingClientRect().top<=offset) found=s;
  }
  selectSection(found);
  remember(found);
}
function follow(hash,query=''){
  const s=sections.find(s=>hash==='#'+s.slug);
  if(!s) return;
  removeHighlights();
  showChapter(s,true);
  if(query) highlightMatch(s,query);
}
function move(hash,query=''){
  if(hash!==location.hash) history.pushState(null,'',hash);
  follow(hash,query);
}
function highlight(text,q){
  if(!q) return esc(text);
  const needle=q.toLowerCase(),haystack=text.toLowerCase();
  let html='',from=0,pos=haystack.indexOf(needle);
  while(pos>=0){
    html+=esc(text.slice(from,pos))+'<mark>'+esc(text.slice(pos,pos+q.length))+'</mark>';
    from=pos+q.length;
    pos=haystack.indexOf(needle,from);
  }
  return html+esc(text.slice(from));
}
function removeHighlights(){
  all('.topic mark').forEach(m=>m.replaceWith(m.textContent));
}
function highlightMatch(s,q){
  const topic=document.getElementById(s.slug);
  for(const el of topic.querySelectorAll('.section-title,.copy p,.task span')) el.innerHTML=highlight(el.textContent,q);
  const match=topic.querySelector('mark');
  if(match && match.getBoundingClientRect().bottom>innerHeight-32) match.scrollIntoView({block:'center'});
}
function updateResults(){
  const q=search.value.trim(),needle=q.toLowerCase();
  $('#matches').hidden=!q;
  $('#clearSearch').hidden=!search.value&&!tools.classList.contains('searching');
  if(!q) { $('#results').replaceChildren(); return; }
  const hits=[];
  for(const s of sections){
    const fields=[s.title,...s.content,...s.checklist];
    const field=fields.findIndex(t=>t.toLowerCase().includes(needle));
    if(field<0) continue;
    const source=field===0?s.content[0]:fields[field];
    const pos=Math.max(0,source.toLowerCase().indexOf(needle));
    const start=Math.max(0,pos-42),end=Math.min(source.length,pos+q.length+70);
    const sample=(start?'…':'')+source.slice(start,end)+(end<source.length?'…':'');
    hits.push({s,field,html:'<a href="#'+s.slug+'"><strong>'+highlight(s.title,q)+'</strong><span>'+highlight(sample,q)+'</span></a>'});
  }
  hits.sort((a,b)=>Number(a.field>0)-Number(b.field>0));
  $('#searchSummary').textContent=hits.length ? hits.length+(hits.length===1?' section':' sections') : 'No matching sections. Try another search.';
  $('#results').innerHTML=hits.map(hit=>hit.html).join('');
  $('#matches').scrollTop=0;
}
function closeSearch(){
  tools.classList.remove('searching');
  search.value='';
  updateResults();
  search.blur();
}
function searchFocus(){
  if(getComputedStyle($('#openSearch')).display!=='none') tools.classList.add('searching');
  updateResults();
  search.focus({preventScroll:true});
}
function closeNav(){ $('#navToggle').setAttribute('aria-expanded','false'); }
function printPage(tasksOnly){
  if(tasksOnly){
    // Paginate the whole list in normal document flow, outside the scrolling modal.
    const copy=$('#taskCopy');
    copy.innerHTML='<h1>Tramp Or Die</h1><p>Outside Construction Transition Guide · My checklist</p>';
    for(const group of $('#masterChecklist').children) copy.append(group.cloneNode(true));
    copy.querySelectorAll('input').forEach(el=>{
      el.checked=!!state[el.dataset.task];
      el.removeAttribute('data-task');
    });
  }
  document.body.classList.toggle('print-tasks',tasksOnly);
  window.print();
}
function bindUI(){
  $('#navToggle').onclick=e=>{
    const btn=e.currentTarget;
    btn.setAttribute('aria-expanded',String(btn.getAttribute('aria-expanded')!=='true'));
  };
  document.addEventListener('click',e=>{
    const el=e.target;
    const query=el.closest('#results a')?search.value.trim():'';
    if(!el.closest('.mast')) closeNav();
    if(!el.closest('.search-wrap,#openSearch') && (!$('#matches').hidden||tools.classList.contains('searching'))) closeSearch();
    if(el.closest('[data-close]')){el.closest('dialog').close();return;}
    const a=el.closest('a[href^="#"]');
    if(a&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey){
      const hash=a.hash;
      if(hash==='#top'){removeHighlights();return;}
      if(sections.some(s=>'#'+s.slug===hash)){
        e.preventDefault();
        a.closest('dialog')?.close();
        closeSearch();
        move(hash,query);
        return;
      }
    }
    const row=el.closest('.chapter-row');
    if(row){
      const i=Number(row.dataset.index);
      if(i===currentChapter){
        expand(row,row.getAttribute('aria-expanded')!=='true');
      }else{
        row.closest('dialog')?.close();
        move('#'+chapters[i].slug);
      }
    }
    const btn=el.closest('.topic-toggle');
    if(btn) expand(btn,btn.getAttribute('aria-expanded')!=='true');
    const bulk=el.closest('[data-action]');
    if(bulk){
      const keys=[...bulk.closest('.task-group').querySelectorAll('input')].map(el=>el.dataset.task);
      setChecks(keys,bulk.dataset.action==='markSection');
    }
  });
  document.addEventListener('change',e=>{
    if(e.target.matches('[data-task]')) setChecks([e.target.dataset.task],e.target.checked);
  });
  $('#toggleChecklist').onclick=()=>sheet.showModal();
  $('#openContents').onclick=()=>$('#contents').showModal();
  $('#markAll').onclick=()=>setChecks(tasks,true);
  $('#clearAll').onclick=()=>{
    const confirm=$('#confirm');
    confirm.returnValue='';
    confirm.showModal();
    confirm.addEventListener('close',()=>{ if(confirm.returnValue==='ok') setChecks(tasks,false); },{once:true});
  };
  for(const dialog of all('dialog')){
    dialog.addEventListener('click',e=>{
      if(e.target!==dialog)return;
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dialog.close();
    });
  }
  $('#print').onclick=()=>printPage(false);
  $('#printTasks').onclick=()=>printPage(true);
  window.addEventListener('afterprint',()=>{
    document.body.classList.remove('print-tasks');
    $('#taskCopy').replaceChildren();
  });
  $('#openSearch').onclick=searchFocus;
  search.oninput=updateResults;
  search.onfocus=updateResults;
  $('#clearSearch').onclick=()=>{
    if(search.value){search.value='';updateResults();search.focus();}
    else{closeSearch();$('#openSearch').focus({preventScroll:true});}
  };
  document.addEventListener('keydown',e=>{
    if($('dialog[open]')) return;
    if(e.key==='Escape'){ closeSearch();closeNav();removeHighlights(); }
    if(e.key==='/'&&e.target!==search&&!e.metaKey&&!e.altKey&&!e.ctrlKey){ e.preventDefault();searchFocus(); }
    if(e.target===search&&e.key==='Enter'){e.preventDefault();$('#results a')?.click();}
    if(e.target===search&&e.key==='ArrowDown'){e.preventDefault();$('#results a')?.focus();}
  });
  document.addEventListener('focusin',e=>{
    if(!e.target.closest('.search-wrap,#openSearch')&&!$('#matches').hidden) closeSearch();
  });
  window.addEventListener('hashchange',()=>{
    if(!location.hash) showChapter(sections[0]);
    else follow(location.hash);
  });
  window.addEventListener('storage',e=>{if(e.key===LS_KEY||!e.key){state=readChecks();refreshCounts();}});
  let pending=false;
  window.addEventListener('scroll',()=>{
    if(!pending) requestAnimationFrame(()=>{pending=false;track();});
    pending=true;
  },{passive:true});
}
async function main(){
  const res=await fetch('/data.json');
  if(!res.ok) throw Error('Guide not available');
  const data=await res.json();
  sections=data.sections.map((s,i)=>({...s,n:i+1}));
  tasks=sections.flatMap(s=>s.checklist.map((_,i)=>key(s,i)));
  state=readChecks();
  buildChapters();
  refreshCounts();
  bindUI();
  const saved=load(PLACE);
  startAt(sections.find(s=>s.slug===saved)||sections[0]);
  showChapter(sections[0]);
  if(location.hash){
    await document.fonts.ready;
    follow(location.hash);
  }
}
main().catch(error=>{
  console.error(error);
  reader.innerHTML='<h2>Couldn’t load the guide.</h2><p>Check your connection and <a href="/guides/">try again</a>.</p>';
});
