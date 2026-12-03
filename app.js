const slides=window.deck.slides;
const trackOwners=window.deck.owners;
document.title=window.deck.meta.title;
const $=id=>document.getElementById(id),stage=$('stage'),zoom=$('zoom'),idx=$('index');
let current=Math.max(0,Math.min(slides.length-1,Number(location.hash.slice(1))-1||0)),lastFocus=null,slideTimer=null,direction=1,zoomBusy=false;
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const pad=n=>String(n).padStart(2,'0');
const stepState={},pollState={},labState={};
function interactiveMarkup(s){
 if(s.steps&&s.oneStep){const n=stepState[current]||0,c=s.steps[n];return `<div class="step-stage single-step"><div class="step-status">Eixo ${n+1} de ${s.steps.length}<span>Espaço para revelar</span></div><div class="sequence-rail">${s.steps.map((x,i)=>`<button type="button" data-step="${i}" class="ms-badge ${i===n?'ms-badge--danger':''}" ${i===n?'aria-current="step"':''}>${i+1} · ${x[0]}</button>`).join('')}</div><article class="card step-card"><h3>${c[0]}</h3><p>${c[1]}</p></article></div>`}
 if(s.steps){const n=stepState[current]||0;return `<div class="step-stage"><div class="step-status">Etapa ${n+1} de ${s.steps.length}<span>Espaço para revelar</span></div><div class="grid three">${s.steps.map((c,i)=>`<article class="card step-card ${i>n?'pending':''}" aria-hidden="${i>n}"><span class="eyebrow">${c[0]}</span><p>${c[1]}</p></article>`).join('')}</div></div>`}
 if(s.poll){const selected=pollState[current];return `<div class="question-stage"><div class="grid three">${s.poll.map((c,i)=>`<button class="choice ${selected===i?'selected':''}" data-choice="${i}" aria-pressed="${selected===i}"><span class="eyebrow">Hipótese ${i+1}</span><span>${c[0]}</span></button>`).join('')}</div><div class="reason" aria-live="polite">${selected===undefined?'Escolha uma hipótese para examinar seus argumentos.':s.poll[selected][1]}</div></div>`}
 if(s.lab){const n=labState[current]||0,f=s.lab[n],b=f.box;return `<div class="split source-lab"><div class="text-card"><div class="focus-tabs" role="group" aria-label="Detalhes da fonte">${s.lab.map((x,i)=>`<button data-scene="${i}" aria-pressed="${n===i}">${x.name}</button>`).join('')}</div><div id="labText" aria-live="polite"><h3>${f.heading}</h3><p>${f.text}</p>${f.link?`<a class="context-source" href="${f.link}" target="_blank" rel="noopener noreferrer">${f.linkLabel||"Consultar fonte"}</a>`:""}</div></div><figure class="image-card" style="margin:0"><button class="image-button lab-image" id="openZoom" aria-label="Ampliar imagem"><span class="manuscript" style="aspect-ratio:${s.labAspect||'558 / 856'}"><img src="assets/${s.img}" alt="${s.alt}"><span class="source-mark" style="left:${b[0]}%;top:${b[1]}%;width:${b[2]}%;height:${b[3]}%" aria-hidden="true"></span></span><span class="image-overlay">Ampliar imagem ↑</span></button><figcaption class="caption">${s.caption}${s.sourceUrl?` <a href="${s.sourceUrl}" target="_blank" rel="noopener noreferrer">Consultar reportagem</a>`:''}</figcaption></figure></div>`}
 return '';
}
function render(){
 const s=slides[current],track=s.track||'Tema',owner=trackOwners[track],group=window.deck.groupTracks.includes(track);
 let inner=`<div class="slide-head"><span class="eyebrow">${group?'TRABALHO':`TRILHA ${track.toUpperCase()}`} / ${s.block?`BLOCO ${s.block} / `:''}${s.label}</span><h1 class="${s.title.length>60?'long-title':''}">${s.title}</h1><div class="subtitle-row"><p class="subtitle">${s.sub||''}</p>${s.label==='Abertura'&&owner?.name?`<span class="ms-badge owner-badge ms-badge--${owner.tone}" aria-label="Responsável pela trilha: ${owner.name}">${owner.name}</span>`:''}</div></div>`;
 if(s.hero)inner+=`<div class="hero"><p>${s.hero}</p></div>${s.note?`<p class="hero-note">${s.note}</p>`:''}`;
 if(s.img&&!s.lab)inner+=`<div class="split"><div class="text-card"><h3>${s.textTitle}</h3>${s.paragraphs.map(p=>`<p>${p}</p>`).join('')}</div><figure class="image-card" style="margin:0"><button class="image-button" id="openZoom" aria-label="Ampliar imagem: ${s.alt}"><img src="assets/${s.img}" alt="${s.alt}"><span class="image-overlay">Ampliar imagem ↑</span></button><figcaption class="caption">${s.caption}${s.sourceUrl?` <a href="${s.sourceUrl}" target="_blank" rel="noopener noreferrer">${s.sourceLabel||"Consultar fonte"}</a>`:""}</figcaption></figure></div>`;
 if(s.cards){if(s.banner)inner+=`<div class="dark-banner">${s.banner}</div>`;inner+=`<div class="grid ${s.cards.length===4?'four':'three'} ${s.banner?'compact':''}">${s.cards.map(c=>`<article class="card ${c[2]?'video-card':''}"><span class="eyebrow">${c[0]}</span>${c[2]?`<a class="video-link" href="${c[2]}" target="_blank" rel="noopener noreferrer">${c[1]}<span class="video-action">Assistir no YouTube <span aria-hidden="true">↗</span></span></a>`:`<p>${c[1]}</p>`}</article>`).join('')}</div>`}
 inner+=window.academicLayouts.render(s);
 inner+=interactiveMarkup(s);
 if(s.references)inner+=`<div class="reference-list" tabindex="0" aria-label="Referências da trilha">${s.references.map(id=>{const r=window.referenceCatalog.find(x=>x.id===id);return r?`<p>${r.body} <a href="${r.url||'referencias.html#'+r.id}" target="_blank" rel="noopener noreferrer">${r.url?'Consultar documento':'Ver referência'}</a></p>`:''}).join('')}</div><p class="reference-more"><a href="referencias.html#${s.references[0]}" target="_blank" rel="noopener noreferrer">Referências completas em ABNT, endereços e notas das fontes</a></p>`;
 if(s.sources)inner+=`<div class="sources">${s.sources.map(x=>x[1]?`<a href="${x[1]}" target="_blank" rel="noopener noreferrer">${x[0]} ↗</a>`:`<span>${x[0]}</span>`).join('')}</div>`;
 if(s.details)inner+=`<button class="explore-inline" id="slideDetails">Explorar conceitos e contexto <span aria-hidden="true">↗</span></button>`;
 if(s.source)inner+=`<p class="source">${s.readingUrl?`<a href="${s.readingUrl}" target="_blank" rel="noopener noreferrer">${s.source}</a>`:s.source}</p>`;
 stage.innerHTML=`<article class="slide ${direction<0?'backwards':'forwards'} ${track==='Violência'?'violence-slide':''}">${inner}</article>`;
 document.querySelector('.brand small').textContent=group?'/ '+track:'/ Trilha '+track.toLowerCase();
 $('counter').textContent=`${pad(current+1)} / ${pad(slides.length)}`;$('label').textContent=s.label;$('progress').style.width=`${(current+1)/slides.length*100}%`;
 $('prev').disabled=current===0&&!stepState[current];$('next').disabled=current===slides.length-1;
 setupExploration(s);
 updateHint();history.replaceState(null,'','#'+(current+1));
 if(s.img)$('openZoom').addEventListener('click',openZoom);
 stage.querySelectorAll('[data-choice]').forEach(b=>b.addEventListener('click',()=>{pollState[current]=Number(b.dataset.choice);stage.querySelectorAll('[data-choice]').forEach(x=>{const selected=x===b;x.classList.toggle('selected',selected);x.setAttribute('aria-pressed',selected)});const reason=stage.querySelector('.reason');reason.textContent=s.poll[pollState[current]][1];settle(reason)}));
 stage.querySelectorAll('[data-scene]').forEach(b=>b.addEventListener('click',()=>{const n=Number(b.dataset.scene);labState[current]=n;const focus=s.lab[n];stage.querySelectorAll('[data-scene]').forEach(x=>x.setAttribute('aria-pressed',x===b));const mark=stage.querySelector('.source-mark');Object.assign(mark.style,{left:focus.box[0]+'%',top:focus.box[1]+'%',width:focus.box[2]+'%',height:focus.box[3]+'%'});$('labText').innerHTML=`<h3>${focus.heading}</h3><p>${focus.text}</p>${focus.link?`<a class="context-source" href="${focus.link}" target="_blank" rel="noopener noreferrer">${focus.linkLabel||"Consultar fonte"}</a>`:""}`;settle($('labText'))}));
}
function settle(el){if(!reduced())el.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:300,easing:'cubic-bezier(0.34, 1.56, 0.64, 1)'})}
function updateHint(){const s=slides[current];$('hint').textContent=s.steps?((stepState[current]||0)<s.steps.length-1?'Espaço ou → para revelar':'→ para continuar'):s.lab?'Selecione um detalhe · ↑ amplia':s.img?'↑ para ampliar a imagem':s.poll?'Selecione uma hipótese':'Use as setas para navegar';$('next').setAttribute('aria-label',s.steps&&(stepState[current]||0)<s.steps.length-1?'Revelar próxima etapa':'Próximo slide')}
function reveal(delta){const s=slides[current];if(!s.steps)return false;const n=stepState[current]||0,next=n+delta;if(next<0||next>=s.steps.length)return false;stepState[current]=next;if(s.oneStep){stage.querySelector('.step-stage').outerHTML=interactiveMarkup(s);setupStepNavigation();settle(stage.querySelector('.step-card'));updateHint();return true}stage.querySelectorAll('.step-card').forEach((c,i)=>{c.classList.toggle('pending',i>next);c.setAttribute('aria-hidden',i>next);if(i===next&&delta>0)settle(c)});stage.querySelector('.step-status').innerHTML=`Etapa ${next+1} de ${s.steps.length}<span>Espaço para revelar</span>`;updateHint();return true}
function advance(){if(!reveal(1))go(current+1)}function previous(){if(!reveal(-1))go(current-1)}
function go(n){const target=Math.min(slides.length-1,Math.max(0,n));if(target===current)return;direction=target>current?1:-1;clearTimeout(slideTimer);const old=stage.querySelector('.slide');old.classList.remove('backwards','forwards');old.classList.add(direction<0?'backwards':'forwards','exiting');slideTimer=setTimeout(()=>{current=target;render()},reduced()?10:150)}
function imageContentRect(img){const r=img.getBoundingClientRect();const scale=Math.min(r.width/img.naturalWidth,r.height/img.naturalHeight);const width=img.naturalWidth*scale,height=img.naturalHeight*scale;return {left:r.left+(r.width-width)/2,top:r.top+(r.height-height)/2,width,height};}
function flip(from,to){return `translate(${from.left-to.left}px, ${from.top-to.top}px) scale(${from.width/to.width}, ${from.height/to.height})`;}
async function openZoom(){const s=slides[current],source=$('openZoom')?.querySelector('img');if(!s.img||!source||zoomBusy||zoom.open)return;zoomBusy=true;zoom.dataset.transitioning='true';window.imageViewer?.reset();lastFocus=document.activeElement;const z=$('zoomImg');$('zoomTitle').textContent=s.title;z.src='assets/'+s.img;z.alt=s.alt;$('zoomCaption').textContent=s.caption;const start=imageContentRect(source);zoom.showModal();$('closeZoom').focus();try{await z.decode()}catch{};await new Promise(requestAnimationFrame);const end=z.getBoundingClientRect();if(!reduced()&&end.width&&end.height){const animation=z.animate([{transform:flip(start,end),opacity:1},{transform:'translate(0,0) scale(1,1)',opacity:1}],{duration:450,easing:'cubic-bezier(0.34, 1, 0.64, 1)',fill:'both'});try{await animation.finished}catch{}animation.cancel()}zoomBusy=false;zoom.dataset.transitioning='false';}
function closeDialog(dialog,after){if(dialog.classList.contains('closing'))return;dialog.classList.add('closing');setTimeout(()=>{dialog.close();dialog.classList.remove('closing');after?.()},reduced()?10:150)}
async function closeZoom(){if(!zoom.open||zoomBusy)return;zoomBusy=true;zoom.dataset.transitioning='true';const source=$('openZoom')?.querySelector('img'),z=$('zoomImg');zoom.classList.add('closing');if(!reduced()&&source?.isConnected&&source.naturalWidth){const start=window.imageViewer?.baseRect()||z.getBoundingClientRect(),end=imageContentRect(source);const animation=z.animate([{transform:window.imageViewer?.transform()||'translate(0,0) scale(1,1)'},{transform:flip(end,start)}],{duration:450,easing:'cubic-bezier(0.34, 1, 0.64, 1)',fill:'both'});try{await animation.finished}catch{}animation.cancel()}zoom.close();zoom.classList.remove('closing');lastFocus?.focus();zoomBusy=false;zoom.dataset.transitioning='false'}
zoom.addEventListener('cancel',e=>{e.preventDefault();closeZoom()});$('prev').onclick=previous;$('next').onclick=advance;$('closeZoom').onclick=closeZoom;
zoom.addEventListener('click',e=>{if(e.target===zoom)closeZoom()});
$('indexButton').onclick=()=>{
 const groups=[];
 slides.forEach((s,i)=>{let group=groups.find(g=>g.track===s.track);if(!group){group={track:s.track,items:[]};groups.push(group)}group.items.push({s,i})});
 $('indexList').innerHTML=groups.map(g=>{const owner=trackOwners[g.track],first=g.items[0].i,last=g.items.at(-1).i;return `<section class="index-section"><h3>${owner?owner.name:g.track}</h3><p>${owner?g.track:'Seção do trabalho'}</p><button data-i="${first}">Abrir seção <span>${pad(first+1)}–${pad(last+1)}</span></button><details ${current>=first&&current<=last?'open':''}><summary>Ver os slides</summary>${g.items.map(({s,i})=>`<button data-i="${i}" aria-current="${i===current}"><span>${pad(i+1)}</span>${s.title}</button>`).join('')}</details></section>`}).join('');idx.showModal();
};
$('closeIndex').onclick=()=>closeDialog(idx);idx.addEventListener('cancel',e=>{e.preventDefault();closeDialog(idx)});
$('indexList').onclick=e=>{const b=e.target.closest('button');if(b){go(Number(b.dataset.i));closeDialog(idx)}};
document.addEventListener('keydown',e=>{if(zoom.open){if(e.key==='ArrowDown'){e.preventDefault();closeZoom()}return}if(idx.open||$('explore').open||$('bibliografia')?.open)return;if(['ArrowRight','PageDown'].includes(e.key)){e.preventDefault();advance()}else if(['ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();previous()}else if(e.key===' '&&!e.target.closest('button,a,input,textarea,select')){e.preventDefault();advance()}else if(e.key==='ArrowUp'&&slides[current].img){e.preventDefault();openZoom()}});
render();

// Modo de apresentação disponível também na hospedagem estática.
async function togglePresentation(){
 const button=$('presentButton');
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}
 catch{button.textContent='Use F11';button.setAttribute('aria-label','Use a tecla F11 para tela cheia');}
}
$('presentButton').onclick=togglePresentation;
document.addEventListener('fullscreenchange',()=>{const active=!!document.fullscreenElement;$('presentButton').textContent=active?'Sair da tela cheia':'Apresentar';$('presentButton').setAttribute('aria-pressed',active);});
document.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='f'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest('input,textarea,select')){e.preventDefault();togglePresentation();}});

window.addEventListener('hashchange',()=>{
 const target=Number(location.hash.slice(1))-1;
 if(!Number.isInteger(target)||target<0||target>=slides.length||target===current)return;
 if(zoom.open){zoom.close();zoom.classList.remove('closing');zoomBusy=false;}
 if(idx.open)idx.close();
 go(target);
});

// Exploração contextual: conteúdo complementar, sem questionários ou envio de respostas.
function openExploration(selected=-1){
 const s=slides[current];if(!s.details)return;
 $('exploreTitle').textContent=s.title;
 const body=$('exploreBody');body.replaceChildren();
 s.details.forEach(([title,text],i)=>{
  const item=document.createElement('details');item.className='context-accordion';
  if(i===selected)item.open=true;
  const summary=document.createElement('summary');summary.textContent=title;
  const paragraph=document.createElement('p');paragraph.textContent=text;
  item.append(summary,paragraph);body.append(item);
 });
 $('explore').showModal();$('closeExplore').focus();
}
function setupStepNavigation(){
 stage.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{
  stepState[current]=Number(b.dataset.step);
  stage.querySelector('.step-stage').outerHTML=interactiveMarkup(slides[current]);
  setupStepNavigation();updateHint();
 });
}
function setupExploration(s){
 setupStepNavigation();
 $('exploreButton').disabled=!s.details;
 if(!s.details)return;
 $('slideDetails').onclick=()=>openExploration();
 stage.querySelectorAll('.grid .card').forEach((card,i)=>{
  if(i>=s.details.length)return;
  const indicator=document.createElement('span');indicator.className='context-trigger';indicator.textContent='+';indicator.setAttribute('aria-hidden','true');
  card.setAttribute('role','button');card.tabIndex=0;card.setAttribute('aria-label','Explorar '+s.details[i][0]);card.setAttribute('aria-haspopup','dialog');
  card.onclick=()=>openExploration(i);
  card.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();openExploration(i)}};
  card.append(indicator);
 });
 stage.querySelectorAll('.timeline-number').forEach((marker,i)=>{
  const button=document.createElement('button');button.className='timeline-number';
  button.textContent=marker.textContent;button.setAttribute('aria-label','Explorar '+s.details[i][0]);
  button.onclick=()=>openExploration(i);marker.replaceWith(button);
 });
}
$('exploreButton').onclick=()=>openExploration();
$('closeExplore').onclick=()=>{closeDialog($('explore'),()=>$('exploreButton').focus())};
$('explore').addEventListener('click',e=>{if(e.target===$('explore'))$('explore').close()});
// O primeiro render precede a atribuição dos controles globais; o conteúdo já foi preparado.
