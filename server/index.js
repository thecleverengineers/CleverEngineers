import './env.js';
import { connectDatabase } from './db.js';
import { createApp } from './app.js';
try {
  const {db,client} = await connectDatabase(process.env.MONGODB_URI, process.env.MONGODB_DB || 'cleverengineers_portfolio');
  const app = createApp(db,{staticRoot:process.argv.includes('--source') ? '.' : 'dist'});
  const server = app.listen(Number(process.env.PORT || 3000),'0.0.0.0',() => console.log('Portfolio server is listening'));
  for (const signal of ['SIGTERM','SIGINT']) process.on(signal,() => server.close(async () => {await client.close(); process.exit(0);}));
} catch (error) {
  console.error('Portfolio startup failed:',error.name, error.message === 'MONGODB_URI is required' ? 'MONGODB_URI is required' : 'Check database and bootstrap configuration');
  process.exit(1);
}
