(()=>{
 const dialog=document.createElement('dialog');dialog.id='bibliografia';dialog.setAttribute('aria-labelledby','referencesTitle');
 dialog.innerHTML='<header><div><small>FONTES DO TRABALHO</small><h2 id="referencesTitle">Referências e imagens</h2></div><button class="ref-close" aria-label="Fechar referências">×</button></header><nav class="reference-filters" aria-label="Filtrar referências"><button data-filter="base" aria-pressed="true">Texto-base e apoio</button><button data-filter="images" aria-pressed="false">Imagens e créditos</button></nav><div class="reference-cards"></div>';
 document.body.append(dialog);
 function list(filter){
 dialog.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===filter));
 const list=dialog.querySelector('.reference-cards');list.innerHTML='';
 window.referenceCatalog.filter(r=>filter==='base'?r.track!=='Fontes visuais':r.track==='Fontes visuais').forEach(r=>{
  const item=document.createElement('article');item.className='reference-item';
  const title=document.createElement('h3');const slide=r.url?window.deck.slides.find(s=>s.sourceUrl===r.url):null;title.textContent=r.id==='furtado-2014'?'Capítulo estudado':(slide?window.deck.owners[slide.track]?.name:'')||(r.track==='Fontes visuais'?'Fonte visual':'Fonte de apoio');
  const text=document.createElement('p');text.innerHTML=r.body;
  item.append(title,text);
  if(r.url){const a=document.createElement('a');a.href=r.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=r.track==='Fontes visuais'?'Abrir acervo original ↗':'Consultar documento ↗';item.append(a)}
  else{const note=document.createElement('p');note.className='ref-note';note.textContent=r.note||'Material de apoio consultado pelo grupo.';item.append(note)}
  if(slide){const button=document.createElement('button');button.textContent='Ver imagem no slide '+(window.deck.slides.indexOf(slide)+1);button.onclick=()=>{dialog.close();location.hash=String(window.deck.slides.indexOf(slide)+1)};item.append(button)}
  list.append(item);
 });dialog.scrollTop=0;
 }
 let previousFocus;
 function open(){previousFocus=document.activeElement;list('base');dialog.showModal();dialog.querySelector('.ref-close').focus()}
 dialog.querySelector('.ref-close').onclick=()=>{typeof closeDialog==='function'?closeDialog(dialog,()=>previousFocus?.focus()):(dialog.close(),previousFocus?.focus())};
 dialog.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>list(b.dataset.filter));
 document.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&/^referencias\.html/.test(a.getAttribute('href')||'')){e.preventDefault();open()}});
 window.openDeckReferences=open;
})();
