// Same-origin gateway for the Vercel frontend. The destination is fixed by the operator.
export default async function handler(req,res) {
  const origin=process.env.API_ORIGIN;
  let base;
  try {
    base=new URL(origin);
    if(base.protocol!=='https:' || !base.hostname.endsWith('.onrender.com') || base.pathname!=='/' || base.username || base.password) throw new Error();
  } catch {return res.status(503).json({error:'API gateway is not configured.'});}
  const segments=Array.isArray(req.query.path)?req.query.path:[req.query.path];
  if(!segments.length || segments.some(s=>typeof s!=='string' || !/^[a-zA-Z0-9_-]+$/.test(s))) return res.status(400).json({error:'Invalid API path.'});
  if(!['GET','HEAD','POST','PUT','PATCH','DELETE'].includes(req.method)) return res.status(405).end();
  const headers={};
  for(const key of ['content-type','cookie','origin','accept']) if(req.headers[key]) headers[key]=req.headers[key];
  try {
    const body=['GET','HEAD'].includes(req.method)?undefined:typeof req.body==='string'?req.body:JSON.stringify(req.body??{});
    const upstream=await fetch(base.origin+'/api/'+segments.map(encodeURIComponent).join('/'),{
      method:req.method,headers,body,redirect:'error',signal:AbortSignal.timeout(20000)
    });
    res.status(upstream.status);
    for(const key of ['content-type','cache-control','x-content-type-options']) if(upstream.headers.has(key)) res.setHeader(key,upstream.headers.get(key));
    const cookies=upstream.headers.getSetCookie();
    if(cookies.length) res.setHeader('Set-Cookie',cookies);
    if(req.method==='HEAD') return res.end();
    return res.send(Buffer.from(await upstream.arrayBuffer()));
  } catch {return res.status(502).json({error:'The portfolio API is temporarily unavailable.'});}
}
