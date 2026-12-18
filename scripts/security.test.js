import test from 'node:test';
import assert from 'node:assert/strict';
import {hashPassword,verifyPassword,token,digest,validPassword,normalizeEmail,validEmail} from '../server/security.js';
import {projectInput,siteInput} from '../server/validation.js';
import {defaultSite} from '../src/site-defaults.js';
import {projects,toolkit} from '../src/data.js';
import {escapeHTML,artworkUrl} from '../src/ui.js';

test('password hashes are salted and verified',async()=>{
  const a=await hashPassword('a long unique password'),b=await hashPassword('a long unique password');
  assert.notEqual(a,b);
  assert.equal(await verifyPassword('a long unique password',a),true);
  assert.equal(await verifyPassword('incorrect',a),false);
  assert.equal(await verifyPassword('anything','invalid'),false);
  assert.equal(validPassword('short'),false);
  assert.equal(validPassword('a long unique password'),true);
});
test('session tokens and email validation',()=>{
  const t=token();assert.match(t,/^[A-Za-z0-9_-]{43}$/);assert.notEqual(digest(t),t);
  assert.equal(normalizeEmail('  TEST@EXAMPLE.COM '),'test@example.com');
  assert.equal(validEmail('test@example.com'),true);assert.equal(validEmail('invalid'),false);
});
test('project and site validation reject unsafe content sources',()=>{
  const p={...projects[0],artwork:'ahibi',published:true,order:0};
  assert.ok(projectInput(p));assert.equal(projectInput({...p,domain:'javascript:alert(1)'}),null);
  assert.equal(projectInput({...p,artwork:'../../secret'}),null);
  assert.equal(projectInput({...p,id:'../bad'}),null);
  assert.ok(siteInput({...defaultSite,toolkit}));
  assert.equal(siteInput({...defaultSite,toolkit,github:'javascript:alert(1)'}),null);
  assert.equal(siteInput({...defaultSite,toolkit:[]}),null);
});
test('HTML and artwork URLs are escaped or constrained',()=>{
  assert.equal(escapeHTML('<script>"&'), '&lt;script&gt;&quot;&amp;');
  assert.equal(artworkUrl({artwork:'../../secret'}),'/assets/placeholder.svg');
});
