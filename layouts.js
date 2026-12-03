/* Layouts acadêmicos nativos. Dados locais; sem dependências ou downloads. */
(function(root){
 const esc=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
 const number=value=>new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2}).format(value);
 const color=i=>`var(--chart-${i%4+1})`;
 function mindmap(data){
  const split=Math.ceil(data.branches.length/2);
  const side=(items,which)=>`<ul class="mindmap-side mindmap-${which}" style="--branch-count:${items.length};--branch-gaps:${(items.length-1)*24}px">${items.map(x=>`<li class="mindmap-node"><h3>${esc(x.title)}</h3>${x.text?`<p>${esc(x.text)}</p>`:''}</li>`).join('')}</ul>`;
  return `<section class="academic-panel mindmap" aria-label="Mapa mental: ${esc(data.center)}"><div class="mindmap-center"><h2>${esc(data.center)}</h2>${data.text?`<p>${esc(data.text)}</p>`:''}</div>${side(data.branches.slice(0,split),'left')}${side(data.branches.slice(split),'right')}</section>`;
 }
 function timeline(data){return `<section class="academic-panel timeline-panel" aria-label="Linha do tempo"><ol class="timeline" style="--event-count:${data.events.length}">${data.events.map((e,i)=>`<li><header><span class="timeline-date">${esc(e.date)}</span><h3>${esc(e.title)}</h3></header><span class="timeline-number" aria-hidden="true">${String(i+1).padStart(2,'0')}</span><p>${esc(e.text||'')}</p></li>`).join('')}</ol><p class="academic-note">${esc(data.note||'Marcos em sequência; o espaçamento não representa a duração dos intervalos.')}</p></section>`}
 function table(data){return `<div class="academic-panel table-panel"><div class="table-scroll" tabindex="0" role="region" aria-label="${esc(data.caption)}"><table class="academic-table"><caption>${esc(data.caption)}</caption><thead><tr>${data.columns.map(c=>`<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${data.rows.map(row=>`<tr>${row.map((c,i)=>i===0&&data.rowHeaders!==false?`<th scope="row">${esc(c)}</th>`:`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${data.note?`<p class="academic-note">${esc(data.note)}</p>`:''}</div>`}
 function dataDetails(c){
  const columns=c.type==='line'?['Categoria',...c.series.map(s=>s.name)]:['Categoria',c.unit||'Valor'];
  const rows=c.labels.map((label,i)=>[label,...(c.type==='line'?c.series.map(s=>number(s.values[i])):[number(c.values[i])])]);
  return `<details class="chart-data"><summary>Consultar os dados do gráfico</summary><div class="table-scroll" tabindex="0"><table class="academic-table"><caption>Dados de ${esc(c.title)}${c.unit?` (${esc(c.unit)})`:''}</caption><thead><tr>${columns.map(x=>`<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr><th scope="row">${esc(row[0])}</th>${row.slice(1).map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;
 }
 function chart(c){
  let graphic='';const unit=c.unit||'';
  if(c.type==='bar'){
   const max=c.max??Math.max(1,...c.values);
   graphic=`<div class="bar-chart" role="list" aria-label="${esc(c.title)}">${c.labels.map((label,i)=>`<div class="bar-row" role="listitem"><span class="bar-label">${esc(label)}</span><div class="bar-track"><span class="bar-fill" style="width:${c.values[i]/max*100}%;--series-color:${color(i)}"></span></div><span class="bar-value">${number(c.values[i])}${esc(unit)}</span></div>`).join('')}</div><div class="bar-axis" aria-label="Escala linear de 0 a ${number(max)} ${esc(unit)}"><div><span>0</span><span>${number(max)}${esc(unit)}</span></div></div>`;
  }else if(c.type==='line'){
   const max=c.max??Math.max(1,...c.series.flatMap(s=>s.values)),x=i=>70+i*780/(c.labels.length-1),y=v=>220-v/max*180;
   graphic=`<svg class="line-chart" viewBox="0 0 920 280" role="img" aria-label="${esc(c.title)}. Eixo vertical de zero a ${number(max)} ${esc(unit)}. Dados completos disponíveis abaixo.">${[0,1,2,3,4].map(i=>{const v=max*i/4;return `<line x1="70" y1="${y(v)}" x2="850" y2="${y(v)}" class="chart-grid"/><text x="56" y="${y(v)+5}" text-anchor="end">${number(v)}${esc(unit)}</text>`}).join('')}${c.labels.map((label,i)=>`<text x="${x(i)}" y="255" text-anchor="middle">${esc(label)}</text>`).join('')}${c.series.map((s,i)=>`<polyline class="chart-line" points="${s.values.map((v,j)=>`${x(j)},${y(v)}`).join(' ')}" style="--series-color:${color(i)};stroke-dasharray:${i%2?'9 5':'none'}"/>${s.values.map((v,j)=>`<circle cx="${x(j)}" cy="${y(v)}" r="5" fill="${color(i)}"><title>${esc(s.name)}: ${esc(c.labels[j])}, ${number(v)}${esc(unit)}</title></circle>`).join('')}`).join('')}</svg><ul class="chart-legend">${c.series.map((s,i)=>`<li><span class="series-key ${i%2?'dashed':''}" style="--series-color:${color(i)}" aria-hidden="true"></span>${esc(s.name)}</li>`).join('')}</ul>`;
  }else if(c.type==='donut'){
   const total=c.values.reduce((a,b)=>a+b,0);let offset=0;
   graphic=`<div class="donut-layout"><svg class="donut-chart" viewBox="0 0 280 280" role="img" aria-label="${esc(c.title)}. Total: ${number(total)}${esc(unit)}. Partes e percentuais na legenda.">${c.values.map((v,i)=>{const percent=v/total*100,start=offset;offset+=percent;return `<circle cx="140" cy="140" r="100" pathLength="100" fill="none" stroke="${color(i)}" stroke-width="35" stroke-dasharray="${percent} ${100-percent}" stroke-dashoffset="${-start}" transform="rotate(-90 140 140)"><title>${esc(c.labels[i])}: ${number(v)}${esc(unit)} (${number(percent)}%)</title></circle>`}).join('')}<text class="donut-total" x="140" y="141" text-anchor="middle">${number(total)}${esc(unit)}</text><text class="donut-total-label" x="140" y="168" text-anchor="middle">${esc(c.centerLabel||'Total')}</text></svg><ul class="donut-legend">${c.labels.map((label,i)=>`<li><span class="legend-dot" style="--series-color:${color(i)}" aria-hidden="true"></span><span>${esc(label)}</span><strong>${number(c.values[i])}${esc(unit)} <small>(${number(c.values[i]/total*100)}%)</small></strong></li>`).join('')}</ul></div>`;
  }
  return `<section class="academic-panel chart-panel" aria-label="${esc(c.title)}"><h2 class="chart-heading">${esc(c.title)}</h2>${graphic}${c.note?`<p class="academic-note">${esc(c.note)}</p>`:''}${dataDetails(c)}</section>`;
 }
 function render(s){
  if(s.mindmap)return mindmap(s.mindmap);
  if(s.timeline)return timeline(s.timeline);
  if(s.chart)return chart(s.chart);
  if(s.table)return table(s.table);
  if(s.quote)return `<figure class="academic-quote"><blockquote><p>${esc(s.quote.text)}</p></blockquote><figcaption>${esc(s.quote.attribution)}</figcaption>${s.quote.note?`<p class="academic-note">${esc(s.quote.note)}</p>`:''}</figure>`;
  if(s.stats)return `<div class="stats-grid" style="--stat-count:${s.stats.length}">${s.stats.map(x=>`<article class="academic-panel stat-tile"><span class="eyebrow">${esc(x.label)}</span><p class="stat-value">${esc(x.value)}${x.unit?`<span>${esc(x.unit)}</span>`:''}</p><p>${esc(x.context||'')}</p></article>`).join('')}</div>`;
  if(s.comparison)return `<div class="comparison-grid">${s.comparison.map(x=>`<article class="academic-panel comparison-column"><h2>${esc(x.title)}</h2><ul>${x.points.map(p=>`<li>${esc(p)}</li>`).join('')}</ul></article>`).join('')}</div>`;
  if(s.badges)return `<section class="academic-panel badge-catalog" aria-label="Exemplos de badges">${s.badges.map(x=>`<div><span class="ms-badge badge-example ${x.tone&&x.tone!=='neutral'?`ms-badge--${esc(x.tone)}`:''} ${x.kind==='counter'?'badge-counter':''}">${esc(x.label)}</span>${x.description?`<p>${esc(x.description)}</p>`:''}</div>`).join('')}</section>`;
  return '';
 }
 const api={render,mindmap,timeline,table,chart};root.academicLayouts=api;
})(typeof window==='undefined'?globalThis:window);
