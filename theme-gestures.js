(()=>{
 const html=document.documentElement,button=document.getElementById('themeButton');
 function apply(dark){html.dataset.msMode=dark?'dark':'base';if(button){button.textContent=dark?'Claro':'Escuro';button.setAttribute('aria-pressed',dark);button.setAttribute('aria-label',dark?'Ativar tema claro':'Ativar tema escuro')}}
 let saved;try{saved=localStorage.getItem('inconfidencias-theme')}catch{}
 apply(saved==='dark');
 if(button)button.onclick=()=>{const dark=html.dataset.msMode!=='dark';apply(dark);try{localStorage.setItem('inconfidencias-theme',dark?'dark':'base')}catch{}};
 const stage=document.getElementById('stage');if(!stage)return;
 let start;
 stage.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'||e.target.closest('button,a,input,summary,details,.table-scroll'))return;start={x:e.clientX,y:e.clientY}});
 stage.addEventListener('pointercancel',()=>{start=null});
 stage.addEventListener('pointerup',e=>{if(!start)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;if(Math.abs(dx)<90||Math.abs(dy)>60||document.querySelector('dialog[open]'))return;if(dx<0)advance();else previous()});
})();
