import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { randomUUID, randomBytes } from 'node:crypto';
import { resolve } from 'node:path';
import { digest, token, hashPassword, verifyPassword, validPassword, normalizeEmail, validEmail, safeUser } from './security.js';
import { cleanText, projectInput, siteInput } from './validation.js';

const DAY = 86400000;
export function createApp(db, options = {}) {
  const app = express();
  const production = options.production ?? process.env.NODE_ENV === 'production';
  const cookie = production ? '__Host-ce_session' : 'ce_session';
  const origins = new Set((options.origins ?? [process.env.FRONTEND_ORIGINS, process.env.RENDER_EXTERNAL_URL].filter(Boolean).join(',')).split(',').map(x => x.trim().replace(/\/$/, '')).filter(Boolean));
  const users = db.collection('users'), sessions = db.collection('sessions'), limits = db.collection('limits');
  const projects = db.collection('projects'), site = db.collection('site'), media = db.collection('media');
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(helmet({ contentSecurityPolicy: { directives: { defaultSrc: ["'self'"], scriptSrc: ["'self'"], styleSrc: ["'self'"], imgSrc: ["'self'", 'data:'], connectSrc: ["'self'"], fontSrc: ["'self'"], objectSrc: ["'none'"], frameAncestors: ["'none'"], upgradeInsecureRequests: production ? [] : null } }, strictTransportSecurity: production ? undefined : false }));
  app.use(cookieParser());
  app.use('/api', (req,res,next) => {
    res.set('Cache-Control','no-store');
    if (!['GET','HEAD','OPTIONS'].includes(req.method)) {
      const origin = req.get('origin');
      let sameOrigin = false;
      try { sameOrigin = new URL(origin).host === req.get('host') && (!production || new URL(origin).protocol === 'https:'); } catch {}
      if (!origin || (!origins.has(origin) && !sameOrigin)) return res.status(403).json({error:'Untrusted request origin'});
    }
    next();
  });
  app.use('/api', express.json({ limit:'3mb' }));
  async function rate(key, max, window = 15*60*1000) {
    const bucket = Math.floor(Date.now()/window);
    const result = await limits.findOneAndUpdate({ _id: digest(key) + ':' + bucket }, { $inc:{count:1}, $setOnInsert:{expiresAt:new Date((bucket+2)*window)} }, { upsert:true, returnDocument:'after' });
    return result.count <= max;
  }
  async function throttle(req,res,next) {
    if (!(await rate('ip:'+req.ip, 150))) return res.status(429).json({error:'Too many attempts. Try again later.'});
    next();
  }
  app.use(['/api/auth/login','/api/auth/register','/api/auth/password'], throttle);
  const cookieOptions = { httpOnly:true, secure:production, sameSite:'lax', path:'/', maxAge:7*DAY };
  async function issue(res, user) {
    const value = token();
    await sessions.insertOne({ _id:digest(value), userId:user._id, expiresAt:new Date(Date.now()+7*DAY) });
    res.cookie(cookie,value,cookieOptions);
  }
  async function current(req,res,next) {
    const value = req.cookies[cookie];
    if (typeof value === 'string' && /^[A-Za-z0-9_-]{43}$/.test(value)) {
      const session = await sessions.findOne({ _id:digest(value), expiresAt:{$gt:new Date()} });
      if (session) req.user = await users.findOne({_id:session.userId});
    }
    next();
  }
  function requireUser(req,res,next) {
    if (!req.user) return res.status(401).json({error:'Please sign in.'});
    if (req.user.mustChangePassword) return res.status(403).json({error:'Change your password to continue.'});
    next();
  }
  function admin(req,res,next) {
    if (req.user.role !== 'admin') return res.status(403).json({error:'Administrator access required.'});
    next();
  }
  app.use('/api', current);
  app.get('/api/health', async (_req,res) => {
    await db.command({ping:1});
    res.json({status:'ok'});
  });
  app.get('/api/portfolio', async (_req,res) => {
    const [settings, items] = await Promise.all([
      site.findOne({_id:'main'}, {projection:{_id:0,seedState:0}}),
      projects.find({published:true},{projection:{_id:0}}).sort({order:1,id:1}).toArray()
    ]);
    res.json({site:settings, projects:items});
  });
  app.get('/api/auth/me', (req,res) => res.json({user:safeUser(req.user)}));
  app.post('/api/auth/register', async (req,res) => {
    const email = normalizeEmail(req.body?.email), name = cleanText(req.body?.name,80), password = req.body?.password;
    if (!validEmail(email) || !name || !validPassword(password)) return res.status(400).json({error:'Enter a name, valid email and password of 12–128 characters.'});
    if (!(await rate('register:'+req.ip, 12))) return res.status(429).json({error:'Too many registrations. Try again later.'});
    const user = {email,name,passwordHash:await hashPassword(password),role:'user',savedIds:[],createdAt:new Date()};
    try { const result = await users.insertOne(user); user._id = result.insertedId; }
    catch (e) { if (e.code === 11000) return res.status(409).json({error:'An account with this email already exists.'}); throw e; }
    await issue(res,user);
    res.status(201).json({user:safeUser(user)});
  });
  const dummyHashPromise = hashPassword(randomBytes(32).toString('hex'));
  app.post('/api/auth/login', async (req,res) => {
    const email = normalizeEmail(req.body?.email), password = req.body?.password;
    if (!validEmail(email) || typeof password !== 'string' || password.length > 128) return res.status(400).json({error:'Enter a valid email and password.'});
    if (!(await rate('login:'+email, 12))) return res.status(429).json({error:'Too many sign-in attempts. Try again later.'});
    const user = await users.findOne({email});
    if (!(await verifyPassword(password,user?.passwordHash ?? await dummyHashPromise)) || !user) return res.status(401).json({error:'Invalid email or password.'});
    await issue(res,user);
    res.json({user:safeUser(user)});
  });
  app.post('/api/auth/logout', async (req,res) => {
    if (req.cookies[cookie]) await sessions.deleteOne({_id:digest(req.cookies[cookie])});
    res.clearCookie(cookie,{httpOnly:true,secure:production,sameSite:'lax',path:'/'});
    res.json({ok:true});
  });
  app.post('/api/auth/password', async (req,res) => {
    if (!req.user) return res.status(401).json({error:'Please sign in.'});
    const {currentPassword,newPassword} = req.body ?? {};
    if (!validPassword(newPassword) || typeof currentPassword !== 'string' || currentPassword.length > 128) return res.status(400).json({error:'New password must be 12–128 characters.'});
    if (!(await verifyPassword(currentPassword,req.user.passwordHash))) return res.status(401).json({error:'Current password is incorrect.'});
    if (currentPassword === newPassword) return res.status(400).json({error:'Choose a different password.'});
    const hash = await hashPassword(newPassword);
    await users.updateOne({_id:req.user._id},{$set:{passwordHash:hash,mustChangePassword:false}});
    await sessions.deleteMany({userId:req.user._id});
    await issue(res,req.user);
    res.json({user:safeUser({...req.user,mustChangePassword:false})});
  });
  app.patch('/api/me', requireUser, async (req,res) => {
    const name = cleanText(req.body?.name,80);
    if (!name) return res.status(400).json({error:'Name is required.'});
    await users.updateOne({_id:req.user._id},{$set:{name}});
    res.json({user:safeUser({...req.user,name})});
  });
  app.put('/api/me/saved/:id', requireUser, async (req,res) => {
    if (!(await projects.findOne({id:req.params.id,published:true}))) return res.status(404).json({error:'Project not found.'});
    if (typeof req.body?.saved !== 'boolean') return res.status(400).json({error:'Invalid saved state.'});
    await users.updateOne({_id:req.user._id},req.body.saved ? {$addToSet:{savedIds:req.params.id}} : {$pull:{savedIds:req.params.id}});
    const user = await users.findOne({_id:req.user._id});
    res.json({user:safeUser(user)});
  });
  app.use('/api/admin', requireUser, admin);
  app.get('/api/admin/portfolio', async (_req,res) => {
    const [settings, items] = await Promise.all([site.findOne({_id:'main'},{projection:{_id:0,seedState:0}}),projects.find({},{projection:{_id:0}}).sort({order:1,id:1}).toArray()]);
    res.json({site:settings,projects:items});
  });
  app.put('/api/admin/site', async (req,res) => {
    const value = siteInput(req.body ?? {});
    if (!value) return res.status(400).json({error:'Check all fields, email, phone numbers and GitHub URL.'});
    await site.updateOne({_id:'main'},{$set:value});
    res.json({site:value});
  });
  app.post('/api/admin/projects', async (req,res) => {
    const value = projectInput(req.body ?? {});
    if (!value) return res.status(400).json({error:'Invalid project fields or website domain.'});
    try { await projects.insertOne(value); }
    catch(e) { if(e.code === 11000) return res.status(409).json({error:'Project ID already exists.'}); throw e; }
    res.status(201).json({project:value});
  });
  app.put('/api/admin/projects/:id', async (req,res) => {
    const value = projectInput({...req.body,id:req.params.id});
    if (!value) return res.status(400).json({error:'Invalid project fields or website domain.'});
    const result = await projects.updateOne({id:req.params.id},{$set:value});
    if (!result.matchedCount) return res.status(404).json({error:'Project not found.'});
    res.json({project:value});
  });
  app.delete('/api/admin/projects/:id', async (req,res) => {
    const result = await projects.deleteOne({id:req.params.id});
    if (!result.deletedCount) return res.status(404).json({error:'Project not found.'});
    await users.updateMany({},{$pull:{savedIds:req.params.id}});
    res.json({ok:true});
  });
  app.post('/api/admin/media', async (req,res) => {
    const data = req.body?.data;
    const match = typeof data === 'string' && /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(data);
    if (!match) return res.status(400).json({error:'Use a PNG, JPEG or WebP image.'});
    const bytes = Buffer.from(match[2],'base64');
    const mime = match[1];
    const signature = mime === 'png' ? bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])) : mime === 'jpeg' ? bytes[0]===255 && bytes[1]===216 && bytes[2]===255 : bytes.toString('ascii',0,4)==='RIFF' && bytes.toString('ascii',8,12)==='WEBP';
    if (!signature || bytes.length > 2*1024*1024 || bytes.length < 12) return res.status(400).json({error:'Invalid image or image exceeds 2 MB.'});
    const id = randomUUID();
    await media.insertOne({_id:id,mime:'image/'+mime,bytes,createdAt:new Date()});
    res.status(201).json({artwork:'media:'+id});
  });
  app.get('/api/media/:id', async (req,res) => {
    const item = await media.findOne({_id:req.params.id});
    if (!item) return res.status(404).end();
    res.set({'Content-Type':item.mime,'Cache-Control':'public, max-age=31536000, immutable'});
    res.send(Buffer.isBuffer(item.bytes) ? item.bytes : Buffer.from(item.bytes.value()));
  });
  app.get('/api/admin/users', async (_req,res) => {
    const list = await users.find({}).sort({createdAt:-1}).limit(200).toArray();
    res.json({users:list.map(safeUser)});
  });
  app.patch('/api/admin/users/:id/role', async (req,res) => {
    if (!req.user.owner) return res.status(403).json({error:'Only the owner can change roles.'});
    const { ObjectId } = await import('mongodb');
    if (!ObjectId.isValid(req.params.id) || !['user','admin'].includes(req.body?.role)) return res.status(400).json({error:'Invalid user or role.'});
    const id = new ObjectId(req.params.id);
    const result = await users.updateOne({_id:id,owner:{$ne:true}},{$set:{role:req.body.role}});
    if (!result.matchedCount) return res.status(404).json({error:'User not found or protected.'});
    await sessions.deleteMany({userId:id});
    res.json({ok:true});
  });
  app.use('/api',(_req,res) => res.status(404).json({error:'Not found.'}));
  const root = resolve(options.staticRoot ?? 'dist');
  app.use('/assets',express.static(resolve(root,'assets')));
  app.use('/src',express.static(resolve(root,'src')));
  app.get(['/', '/account.html'], (req,res) => res.sendFile(resolve(root,req.path === '/' ? 'index.html' : 'account.html')));
  app.use((err,_req,res,_next) => {
    const status = err.type === 'entity.too.large' ? 413 : err instanceof SyntaxError ? 400 : 500;
    if (status === 500) console.error('Request failed:',err.name);
    res.status(status).json({error:status === 500 ? 'An unexpected error occurred.' : 'Invalid request body.'});
  });
  return app;
}
