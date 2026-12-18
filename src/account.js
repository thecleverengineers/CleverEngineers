import {api,json,escapeHTML as esc,artworkUrl} from './ui.js';
const main=document.querySelector('#account-main');
let user=null, portfolio=null, section='projects', editing=null, toolkitDraft=[];
const groups=['Business software','E-commerce','Consumer platforms'];
const artwork=['placeholder','ahibi','secureasset','taxsaathi','fleg','voltgrow','crmnexus','kakicrm','youthnet','flowbee','melita','ohanki'];
const pendingProject=new URLSearchParams(location.search).get('project');
const input=(label,name,value='',type='text',extra='')=>`<label class="field"><span>${esc(label)}</span><input type="${type}" name="${name}" value="${esc(value)}" ${extra}></label>`;
const area=(label,name,value='',extra='')=>`<label class="field"><span>${esc(label)}</span><textarea name="${name}" ${extra}>${esc(value)}</textarea></label>`;
const message=()=>main.querySelector('[role="status"]');
function notify(text,error=false){const el=message();if(el){el.textContent=text;el.classList.toggle('error',error);}}
function authView(mode='login') {
  main.innerHTML=`<div class="auth-card"><p class="eyebrow"><span class="blue-square"></span> Member access</p>
    <h1 class="account-title">${mode==='login'?'Sign in':'Create an account'}<span class="period">.</span></h1>
    <p class="account-intro">${pendingProject?'Sign in to save this project to your account.':'Access your saved projects or manage the portfolio.'}</p>
    <div class="auth-switch"><button type="button" data-mode="login" aria-pressed="${mode==='login'}">Sign in</button><button type="button" data-mode="register" aria-pressed="${mode==='register'}">Register</button></div>
    <form id="auth-form">
      ${mode==='register'?input('Name','name','','text','required maxlength="80" autocomplete="name"'):''}
      ${input('Email','email','','email','required autocomplete="email"')}
      ${input('Password','password','','password',`required maxlength="128" ${mode==='register'?'minlength="12" autocomplete="new-password"':'autocomplete="current-password"'}`)}
      ${mode==='register'?'<p class="field-hint">Use at least 12 characters.</p>':''}
      <button class="button button-primary" type="submit">${mode==='login'?'Sign in':'Create account'}</button>
    </form><p class="form-message" role="status"></p></div>`;
  main.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>authView(b.dataset.mode));
  main.querySelector('#auth-form').onsubmit=e=>submit(e,async data=>{
    const result=await api('/auth/'+mode,json('POST',Object.fromEntries(data)));
    user=result.user;await signedIn();
  });
}
async function submit(e,fn) {
  e.preventDefault(); const form=e.currentTarget, button=form.querySelector('[type="submit"]');
  if(button)button.disabled=true;
  try {await fn(new FormData(form));} catch(error){notify(error.message,true);} finally{if(button)button.disabled=false;}
}
async function signedIn() {
  if(user.mustChangePassword){passwordView(true);return;}
  if(pendingProject && /^[a-z0-9-]+$/.test(pendingProject)){
    try{await api('/me/saved/'+pendingProject,json('PUT',{saved:true}));location.href='/?project='+encodeURIComponent(pendingProject)+'#work';return;}catch{}
  }
  await dashboard();
}
function passwordView(forced=false) {
  main.innerHTML=`<div class="auth-card"><p class="eyebrow"><span class="blue-square"></span> Account security</p>
    <h1 class="account-title">Change password<span class="period">.</span></h1>
    <p class="account-intro">${forced?'Set a new password to activate your account.':'Use a unique password of 12–128 characters.'}</p>
    <form id="password-form">
    ${input('Current password','currentPassword','','password','required autocomplete="current-password" maxlength="128"')}
    ${input('New password','newPassword','','password','required minlength="12" maxlength="128" autocomplete="new-password"')}
    ${input('Confirm new password','confirm','','password','required minlength="12" maxlength="128" autocomplete="new-password"')}
    <button class="button button-primary" type="submit">Update password</button></form>
    ${forced?'':'<button class="button button-outline" id="back-dashboard" type="button">Back to dashboard</button>'}
    <p class="form-message" role="status"></p></div>`;
  main.querySelector('form').onsubmit=e=>submit(e,async data=>{
    if(data.get('newPassword')!==data.get('confirm'))throw new Error('New passwords do not match.');
    const result=await api('/auth/password',json('POST',{currentPassword:data.get('currentPassword'),newPassword:data.get('newPassword')}));
    user=result.user;await signedIn();
  });
  main.querySelector('#back-dashboard')?.addEventListener('click',()=>dashboard());
}
async function dashboard() {
  try {
    portfolio=await api(user.role==='admin'?'/admin/portfolio':'/portfolio');
    main.innerHTML=`<div class="dashboard-heading"><div><p class="eyebrow"><span class="blue-square"></span> ${user.role==='admin'?'Administration':'Member account'}</p><h1 class="account-title">Dashboard<span class="period">.</span></h1><p class="account-intro">Signed in as ${esc(user.name)}</p></div><button id="logout" type="button" class="button button-outline">Sign out</button></div>
      <div class="dashboard-nav" role="group" aria-label="Dashboard sections">
      ${(user.role==='admin'?[['projects','Projects'],['site','Site settings'],['users','Users'],['profile','My profile']]:[['saved','Saved projects'],['profile','My profile']]).map(([id,label])=>`<button type="button" data-section="${id}">${label}</button>`).join('')}
      </div><p class="form-message" role="status"></p><div id="dashboard-panel"></div>`;
    main.querySelector('#logout').onclick=async()=>{try{await api('/auth/logout',json('POST'));user=null;authView();}catch(e){notify(e.message,true);}};
    main.querySelectorAll('[data-section]').forEach(b=>b.onclick=()=>{editing=null;showSection(b.dataset.section);});
    showSection(section);
  }catch(error){main.innerHTML=`<p role="alert">${esc(error.message)}</p><button type="button" class="button button-outline" id="retry">Retry</button>`;main.querySelector('#retry').onclick=dashboard;}
}
function showSection(which) {
  const allowed=user.role==='admin'?['projects','site','users','profile','saved']:['saved','profile'];
  section=allowed.includes(which)?which:allowed[0];
  main.querySelectorAll('[data-section]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.section===section)));
  notify('');
  if(section==='projects') projectList();
  if(section==='site') siteEditor();
  if(section==='users') userList();
  if(section==='profile') profileView();
  if(section==='saved') savedView();
}
const panel=()=>main.querySelector('#dashboard-panel');
function projectList() {
  panel().innerHTML=`<div class="panel-heading"><h2>Projects</h2><button class="button button-primary" id="new-project" type="button">Add project</button></div>
    <div class="admin-list">${portfolio.projects.map(p=>`<div class="admin-row"><img src="${esc(artworkUrl(p))}" alt=""><div class="row-text"><strong>${esc(p.name)}</strong><small>${esc(p.category)} · ${p.published?'Published':'Draft'}</small></div><button class="small-button" data-edit="${esc(p.id)}">Edit</button><button class="small-button danger" data-delete="${esc(p.id)}">Delete</button></div>`).join('')}</div>`;
  panel().querySelector('#new-project').onclick=()=>projectEditor(null);
  panel().querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>projectEditor(portfolio.projects.find(p=>p.id===b.dataset.edit)));
  panel().querySelectorAll('[data-delete]').forEach(b=>b.onclick=async()=>{
    if(!confirm('Delete this project permanently?'))return;
    try{await api('/admin/projects/'+b.dataset.delete,json('DELETE'));portfolio=await api('/admin/portfolio');projectList();notify('Project deleted.');}catch(e){notify(e.message,true);}
  });
}
function projectEditor(p) {
  editing=p;
  const v=p||{group:groups[0],artwork:'placeholder',published:true,order:portfolio.projects.length*10,features:[]};
  panel().innerHTML=`<div class="editor-card"><h2>${p?'Edit project':'Add project'}</h2><form id="project-form">
    <div class="form-grid">${input('Project ID','id',v.id||'','text',p?'readonly':'required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxlength="60"')}
    ${input('Project name','name',v.name||'','text','required maxlength="80"')}
    ${input('Category','category',v.category||'','text','required maxlength="80"')}
    <label class="field"><span>Collection</span><select name="group">${groups.map(g=>`<option ${v.group===g?'selected':''}>${g}</option>`).join('')}</select></label>
    ${input('Website domain','domain',v.domain||'','text','placeholder="example.com" maxlength="253"')}
    ${input('Display order','order',v.order,'number','min="0" max="9999" required')}
    </div>${area('Summary','summary',v.summary||'','required maxlength="500"')}
    ${input('Platform focus','focus',v.focus||'','text','required maxlength="100"')}
    ${area('Features, one per line','features',(v.features||[]).join('\n'),'maxlength="850"')}
    <label class="field"><span>Artwork</span><select name="artwork">${[...new Set([...artwork,v.artwork])].map(a=>`<option value="${esc(a)}" ${v.artwork===a?'selected':''}>${esc(a.startsWith('media:')?'Uploaded image':a)}</option>`).join('')}</select></label>
    <label class="field"><span>Upload artwork (PNG, JPEG or WebP, up to 2 MB)</span><input id="art-upload" type="file" accept="image/png,image/jpeg,image/webp"></label>
    <label class="check-field"><input type="checkbox" name="published" ${v.published?'checked':''}> Published</label>
    <div class="form-actions"><button class="button button-primary" type="submit">Save project</button><button class="button button-outline" type="button" id="cancel-edit">Cancel</button></div></form></div>`;
  panel().querySelector('#cancel-edit').onclick=projectList;
  panel().querySelector('#art-upload').onchange=async e=>{
    const file=e.target.files[0];if(!file)return;
    if(file.size>2*1024*1024||!['image/png','image/jpeg','image/webp'].includes(file.type)){notify('Choose a supported image under 2 MB.',true);return;}
    try {
      const data=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file);});
      const result=await api('/admin/media',json('POST',{data}));
      const select=panel().querySelector('[name="artwork"]'), option=new Option('Uploaded image',result.artwork,true,true);
      select.add(option);notify('Artwork uploaded. Save the project to apply it.');
    }catch(error){notify(error.message,true);}
  };
  panel().querySelector('form').onsubmit=e=>submit(e,async data=>{
    const value=Object.fromEntries(data);value.features=value.features.split('\n').map(x=>x.trim()).filter(Boolean);value.published=data.has('published');value.order=Number(value.order);
    await api('/admin/projects'+(p?'/'+encodeURIComponent(p.id):''),json(p?'PUT':'POST',value));
    portfolio=await api('/admin/portfolio');editing=null;projectList();notify('Project saved.');
  });
}
function siteEditor() {
  const s=portfolio.site;
  toolkitDraft=(s.toolkit||[]).map(t=>({...t,skills:[...t.skills]}));
  panel().innerHTML=`<div class="editor-card"><h2>Site settings</h2><form id="site-form">
    <div class="form-grid">${input('Brand','brand',s.brand,'text','required maxlength="80"')}${input('Name','name',s.name,'text','required maxlength="100"')}${input('Role','role',s.role,'text','required maxlength="100"')}${input('Years of experience','years',s.years,'number','required min="0" max="70"')}</div>
    ${area('Hero description','heroDescription',s.heroDescription,'required maxlength="500"')}
    ${input('About heading','aboutTitle',s.aboutTitle,'text','required maxlength="100"')}
    ${area('About paragraph 1','aboutOne',s.aboutOne,'required maxlength="1000"')}${area('About paragraph 2','aboutTwo',s.aboutTwo,'required maxlength="1000"')}
    <h3>Contact information</h3><div class="form-grid">
    ${input('Email','email',s.email,'email','required')}${input('Phone, including country code','phone',s.phone,'tel','required')}${input('WhatsApp, including country code','whatsapp',s.whatsapp,'tel','required')}${input('GitHub profile URL','github',s.github,'url','required')}</div>
    <div class="panel-heading"><h3>Technical expertise</h3><button type="button" id="add-skill" class="small-button">Add category</button></div>
    <div id="skill-editor"></div><button class="button button-primary" type="submit">Save settings</button></form></div>`;
  function captureSkills(){
    toolkitDraft=[...panel().querySelectorAll('.skill-edit')].map(el=>({name:el.querySelector('[name="skillName"]').value,description:el.querySelector('[name="skillDescription"]').value,skills:el.querySelector('[name="skillItems"]').value.split(',').map(s=>s.trim()).filter(Boolean)}));
  }
  function drawSkills(){
    const container=panel().querySelector('#skill-editor');
    container.innerHTML=toolkitDraft.map((t,i)=>`<fieldset class="skill-edit"><legend>Category ${i+1}</legend>
      ${input('Name','skillName',t.name,'text','required maxlength="60"')}
      ${input('Description','skillDescription',t.description,'text','required maxlength="250"')}
      ${input('Skills, separated by commas','skillItems',t.skills.join(', '),'text','required')}
      <button type="button" class="small-button danger" data-remove-skill="${i}">Remove category</button></fieldset>`).join('');
    container.querySelectorAll('[data-remove-skill]').forEach(b=>b.onclick=()=>{captureSkills();toolkitDraft.splice(Number(b.dataset.removeSkill),1);drawSkills();});
  }
  drawSkills();
  panel().querySelector('#add-skill').onclick=()=>{if(toolkitDraft.length>=12)return;captureSkills();toolkitDraft.push({name:'',description:'',skills:[]});drawSkills();};
  panel().querySelector('form').onsubmit=e=>submit(e,async data=>{
    captureSkills();
    const value=Object.fromEntries(data);delete value.skillName;delete value.skillDescription;delete value.skillItems;
    value.years=Number(value.years);value.toolkit=toolkitDraft;
    const result=await api('/admin/site',json('PUT',value));portfolio.site=result.site;notify('Site settings saved.');
  });
}
async function userList() {
  panel().innerHTML='<p role="status">Loading users…</p>';
  try {
    const result=await api('/admin/users');
    panel().innerHTML=`<div class="panel-heading"><h2>Users</h2></div><div class="admin-list">${result.users.map(u=>`<div class="admin-row"><div class="row-text"><strong>${esc(u.name)}</strong><small>${esc(u.email)} · ${u.owner?'Owner':esc(u.role)}</small></div>
      ${user.owner&&!u.owner?`<button class="small-button" data-role-id="${u.id}" data-role="${u.role==='admin'?'user':'admin'}">${u.role==='admin'?'Make user':'Make admin'}</button>`:''}</div>`).join('')}</div>`;
    panel().querySelectorAll('[data-role-id]').forEach(b=>b.onclick=async()=>{
      try{await api('/admin/users/'+b.dataset.roleId+'/role',json('PATCH',{role:b.dataset.role}));await userList();notify('Role updated.');}catch(e){notify(e.message,true);}
    });
  }catch(e){panel().innerHTML='';notify(e.message,true);}
}
function profileView(){
  panel().innerHTML=`<div class="editor-card"><h2>My profile</h2><form id="profile-form">${input('Name','name',user.name,'text','required maxlength="80"')}
    <p class="field-hint">${esc(user.email)}</p><div class="form-actions"><button class="button button-primary" type="submit">Save profile</button>
    <button class="button button-outline" id="change-password" type="button">Change password</button></div></form></div>`;
  panel().querySelector('#change-password').onclick=()=>passwordView(false);
  panel().querySelector('form').onsubmit=e=>submit(e,async data=>{const r=await api('/me',json('PATCH',{name:data.get('name')}));user=r.user;notify('Profile saved.');});
}
function savedView(){
  const items=portfolio.projects.filter(p=>user.savedIds.includes(p.id));
  panel().innerHTML=`<div class="panel-heading"><h2>Saved projects</h2></div>${items.length?`<div class="admin-list">${items.map(p=>`<div class="admin-row"><img src="${esc(artworkUrl(p))}" alt=""><div class="row-text"><strong>${esc(p.name)}</strong><small>${esc(p.category)}</small></div><a class="small-button" href="/?project=${encodeURIComponent(p.id)}#work">View</a><button class="small-button" data-unsave="${esc(p.id)}">Remove</button></div>`).join('')}</div>`:'<p>No saved projects yet. Browse the portfolio to save one.</p>'}<a class="button button-outline" href="/#work">Browse projects</a>`;
  panel().querySelectorAll('[data-unsave]').forEach(b=>b.onclick=async()=>{try{const r=await api('/me/saved/'+b.dataset.unsave,json('PUT',{saved:false}));user=r.user;savedView();notify('Project removed.');}catch(e){notify(e.message,true);}});
}
try {
  const result=await api('/auth/me');user=result.user;
  if(user){section=user.role==='admin'?'projects':'saved';await signedIn();}else authView();
}catch(error){authView();notify(error.message,true);}
