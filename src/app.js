import { api, json, escapeHTML as esc, artworkUrl } from './ui.js';
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#${name}"/></svg>`;
const grid = document.querySelector('#project-grid');
const dialog = document.querySelector('#project-dialog');
const dialogContent = document.querySelector('#dialog-content');
let projects = [], user = null, currentFilter = 'All projects', activeProject = null;
function renderProjects() {
  grid.innerHTML = projects.map((p,i) => {
    if (currentFilter !== 'All projects' && p.group !== currentFilter) return '';
    return `<article class="project-card"><button class="project-open" type="button" data-project="${esc(p.id)}" aria-label="View ${esc(p.name)} project details">
      <span class="project-image"><img src="${esc(artworkUrl(p))}" alt="" width="680" height="410" loading="lazy"></span>
      <span class="project-meta"><span>${esc(p.category)}</span><span>${String(i+1).padStart(2,'0')}</span></span>
      <span class="project-title"><span>${esc(p.name)}</span><span class="project-arrow">${icon('arrow-up')}</span></span>
      <span class="project-summary">${esc(p.summary)}</span></button></article>`;
  }).join('') || '<p class="empty-state">No projects in this category yet.</p>';
}
const filters = [...document.querySelectorAll('[data-filter]')];
filters.forEach(button => button.addEventListener('click', () => {
  currentFilter = button.dataset.filter;
  filters.forEach(item => item.setAttribute('aria-pressed',String(item===button)));
  renderProjects();
}));
function openProject(id) {
  const p = projects.find(item => item.id === id);
  if (!p) return;
  activeProject = p;
  const saved = user?.savedIds?.includes(p.id);
  dialogContent.innerHTML = `<img class="dialog-image" src="${esc(artworkUrl(p))}" alt="" width="680" height="410">
    <div class="dialog-copy"><span class="illustration-label">Project illustration</span>
    <p class="eyebrow"><span class="blue-square"></span> ${esc(p.category)}</p>
    <h2 id="dialog-title">${esc(p.name)}<span class="period">.</span></h2><p>${esc(p.summary)}</p>
    ${p.features?.length ? `<h3>Platform focus</h3><ul>${p.features.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>` : ''}
    <div class="dialog-actions">
      ${p.domain ? `<a class="button button-primary" href="https://${esc(p.domain)}" target="_blank" rel="noopener noreferrer">Visit website ${icon('arrow-up')}</a>` : ''}
      ${user && !user.mustChangePassword ? `<button class="button button-outline" id="save-project" type="button">${saved ? 'Remove from saved' : 'Save project'}</button>` : `<a class="button button-outline" href="/account.html?project=${encodeURIComponent(p.id)}">Sign in to save</a>`}
    </div><p class="form-message" id="save-message" role="status"></p></div>`;
  if (!dialog.open) dialog.showModal();
  document.body.classList.add('dialog-open');
  document.querySelector('#save-project')?.addEventListener('click', async e => {
    const button=e.currentTarget, message=document.querySelector('#save-message');
    button.disabled=true;
    try {
      const result=await api('/me/saved/'+encodeURIComponent(p.id),json('PUT',{saved:!user.savedIds.includes(p.id)}));
      user=result.user;
      button.textContent=user.savedIds.includes(p.id) ? 'Remove from saved' : 'Save project';
      message.textContent='Saved projects updated.';
    } catch(error) {message.textContent=error.message;}
    finally {button.disabled=false;}
  });
}
grid.addEventListener('click', e => {const b=e.target.closest('[data-project]'); if(b) openProject(b.dataset.project);});
document.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog) dialog.close();});
dialog.addEventListener('close',()=>{document.body.classList.remove('dialog-open');dialogContent.innerHTML='';activeProject=null;});

const toolkitElement=document.querySelector('#toolkit');
function renderToolkit(toolkit) {
  toolkitElement.innerHTML=`<div class="toolkit-tabs" role="tablist" aria-label="Technical expertise">${toolkit.map((t,i)=>`<button type="button" role="tab" id="tab-${i}" aria-controls="toolkit-panel" aria-selected="${i===0}" tabindex="${i===0?0:-1}"><span class="tab-number">${String(i+1).padStart(2,'0')}</span> ${esc(t.name)}</button>`).join('')}</div><div class="toolkit-panel" id="toolkit-panel" role="tabpanel" aria-labelledby="tab-0" tabindex="0"></div>`;
  const panel=document.querySelector('#toolkit-panel'), tabs=[...toolkitElement.querySelectorAll('[role="tab"]')];
  function select(i,focus=false) {
    const t=toolkit[i];
    tabs.forEach((tab,j)=>{tab.setAttribute('aria-selected',String(i===j));tab.tabIndex=i===j?0:-1;});
    panel.setAttribute('aria-labelledby','tab-'+i);
    panel.innerHTML=`<div><span class="panel-label">Expertise / ${String(i+1).padStart(2,'0')}</span><h3>${esc(t.name)}</h3><p>${esc(t.description)}</p></div><div class="skill-list">${t.skills.map(s=>`<span class="skill-chip">${esc(s)}</span>`).join('')}</div>`;
    if(focus) tabs[i].focus();
  }
  tabs.forEach((tab,i)=>{
    tab.addEventListener('click',()=>select(i));
    tab.addEventListener('keydown',e=>{
      const next=e.key==='ArrowRight'?(i+1)%tabs.length:e.key==='ArrowLeft'?(i+tabs.length-1)%tabs.length:e.key==='Home'?0:e.key==='End'?tabs.length-1:undefined;
      if(next!==undefined){e.preventDefault();select(next,true);}
    });
  });
  if(toolkit.length) select(0);
}
function applySite(s) {
  if(!s) return;
  document.title=s.name+' — '+s.brand;
  document.querySelectorAll('.brand:not(.footer-brand) > span:last-child, .footer-brand > span:last-child').forEach(el=>{el.textContent=s.brand;});
  const title=document.querySelector('#hero-title');
  title.replaceChildren();
  s.name.split(/\s+/).forEach((word,i)=>{if(i) title.append(document.createElement('br'));title.append(document.createTextNode(word));});
  const dot=document.createElement('span');dot.className='period';dot.textContent='.';title.append(dot);
  document.querySelector('.hero-description').textContent=s.heroDescription;
  document.querySelector('.hero-copy .eyebrow').lastChild.textContent=' '+s.role;
  document.querySelector('.credential-value').firstChild.textContent=String(s.years).padStart(2,'0');
  document.querySelectorAll('.credential-value')[1].firstChild.textContent=String(projects.length).padStart(2,'0');
  const about=document.querySelector('#about-title');
  about.textContent=s.aboutTitle;
  const period=document.createElement('span');period.className='period';period.textContent='.';about.append(period);
  const paragraphs=document.querySelectorAll('.about-copy p');
  paragraphs[0].textContent=s.aboutOne;paragraphs[1].textContent=s.aboutTwo;
  const links=document.querySelectorAll('.contact-details a');
  const formatPhone=v=>v.replace(/^(\+\d{2})(\d{5})(\d{5})$/,'$1 $2 $3');
  links[0].href='mailto:'+s.email;links[0].querySelector('strong').textContent=s.email;
  links[1].href='tel:'+s.phone;links[1].querySelector('strong').textContent=formatPhone(s.phone);
  links[2].href='https://wa.me/'+s.whatsapp.replace(/\D/g,'');links[2].querySelector('strong').textContent=formatPhone(s.whatsapp);
  document.querySelector('.contact-actions .contact-button').href='mailto:'+s.email;
  document.querySelector('.contact-github').href=s.github;
  document.querySelector('.site-footer > span').textContent='© '+new Date().getFullYear()+' '+s.name;
  renderToolkit(s.toolkit || []);
}
async function init() {
  grid.innerHTML='<p class="empty-state" role="status">Loading projects…</p>';
  try {
    const [portfolio,account]=await Promise.all([api('/portfolio'),api('/auth/me').catch(()=>({user:null}))]);
    projects=portfolio.projects;user=account.user;applySite(portfolio.site);renderProjects();
    const id=new URLSearchParams(location.search).get('project');
    if(id) openProject(id);
  } catch {
    grid.innerHTML='<p class="empty-state" role="alert">Portfolio content is temporarily unavailable. <button type="button" class="retry-load">Try again</button></p>';
    grid.querySelector('.retry-load')?.addEventListener('click',init);
  }
}
init();
const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('.navigation');
function closeMenu(){menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation');nav.classList.remove('is-open');}
menu.addEventListener('click',()=>{if(menu.getAttribute('aria-expanded')==='true')closeMenu();else{menu.setAttribute('aria-expanded','true');menu.setAttribute('aria-label','Close navigation');nav.classList.add('is-open');}});
nav.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
window.matchMedia('(min-width: 761px)').addEventListener('change',closeMenu);
let view=0;
const images=['/assets/form-one.webp','/assets/form-two.webp'];
const preload=new Image();preload.src=images[1];
document.querySelector('#change-form').addEventListener('click',()=>{view=1-view;document.querySelector('#form-image').src=images[view];document.querySelector('#form-index').textContent=`0${view+1} / 02`;});
