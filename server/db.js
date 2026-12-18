import { MongoClient } from 'mongodb';
import { projects, toolkit } from '../src/data.js';
import { defaultSite } from '../src/site-defaults.js';
import { hashPassword, normalizeEmail, validEmail, validPassword } from './security.js';
export async function connectDatabase(uri, dbName = 'cleverengineers_portfolio') {
  if (!uri) throw new Error('MONGODB_URI is required');
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 12000 });
  await client.connect();
  const db = client.db(dbName);
  await db.command({ ping: 1 });
  await Promise.all([
    db.collection('users').createIndex({ email: 1 }, { unique: true }),
    db.collection('users').createIndex({ owner: 1 }, { unique: true, partialFilterExpression: { owner: true } }),
    db.collection('projects').createIndex({ id: 1 }, { unique: true }),
    db.collection('sessions').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection('limits').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 })
  ]);
  await db.collection('site').updateOne({ _id: 'main' }, { $setOnInsert: { ...defaultSite, toolkit, seedState: 'pending' } }, { upsert: true });
  const site = await db.collection('site').findOne({ _id: 'main' });
  if (site.seedState === 'pending') {
    await db.collection('projects').bulkWrite(projects.map((p,i) => ({
      updateOne: { filter: { id: p.id }, update: { $setOnInsert: { ...p, artwork: p.id, published: true, order: i * 10 } }, upsert: true }
    })));
    await db.collection('site').updateOne({ _id: 'main' }, { $set: { seedState: 'ready' } });
  }
  const email = normalizeEmail(process.env.ADMIN_EMAIL);
  const password = process.env.ADMIN_BOOTSTRAP_PASSWORD;
  if (email && password && !(await db.collection('users').findOne({ owner: true }))) {
    if (!validEmail(email) || !validPassword(password)) throw new Error('Invalid admin bootstrap configuration');
    const existing = await db.collection('users').findOne({ email });
    if (existing) throw new Error('Bootstrap email already exists without owner access');
    await db.collection('users').insertOne({ email, name: 'Portfolio Admin', passwordHash: await hashPassword(password), role: 'admin', owner: true, mustChangePassword: true, savedIds: [], createdAt: new Date() });
  }
  return { db, client };
}
