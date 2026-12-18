const groups = ['Business software', 'E-commerce', 'Consumer platforms'];
export const artworkIds = ['ahibi','secureasset','taxsaathi','fleg','voltgrow','crmnexus','kakicrm','youthnet','flowbee','melita','ohanki','placeholder'];
export const cleanText = (v, max = 250) => typeof v === 'string' ? v.trim().slice(0, max) : '';
export function projectInput(data) {
  const id = cleanText(data.id, 60);
  const name = cleanText(data.name, 80);
  const category = cleanText(data.category, 80);
  const summary = cleanText(data.summary, 500);
  const group = cleanText(data.group, 40);
  const focus = cleanText(data.focus, 100);
  const domain = cleanText(data.domain, 253).replace(/^https:\/\//i, '').replace(/\/$/, '').toLowerCase();
  const artwork = cleanText(data.artwork, 100) || 'placeholder';
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || !name || !category || !summary || !groups.includes(group) || !focus) return null;
  if (domain && !/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,63}$/.test(domain)) return null;
  if (!artworkIds.includes(artwork) && !/^media:[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(artwork)) return null;
  const features = Array.isArray(data.features) ? data.features.map(x => cleanText(x, 100)).filter(Boolean).slice(0, 8) : [];
  return { id, name, category, summary, group, focus, domain: domain || null, features, artwork, published: data.published === true, order: Math.max(0, Math.min(9999, Number.isFinite(Number(data.order)) ? Math.floor(Number(data.order)) : 100)) };
}
export function siteInput(data) {
  const fields = {brand:80,name:100,role:100,heroDescription:500,aboutTitle:100,aboutOne:1000,aboutTwo:1000,email:254,phone:25,whatsapp:25,github:250};
  const site = Object.fromEntries(Object.entries(fields).map(([key,max]) => [key,cleanText(data[key],max)]));
  if (Object.values(site).some(x => !x) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(site.email) || !/^\+[1-9]\d{7,14}$/.test(site.phone) || !/^\+[1-9]\d{7,14}$/.test(site.whatsapp) || !/^https:\/\/github\.com\/[a-zA-Z0-9-]+\/?$/.test(site.github)) return null;
  const years = Number(data.years);
  if (!Number.isInteger(years) || years < 0 || years > 70) return null;
  if (!Array.isArray(data.toolkit) || data.toolkit.length < 1 || data.toolkit.length > 12) return null;
  const toolkit = data.toolkit.map(t => ({
    name:cleanText(t?.name,60), description:cleanText(t?.description,250),
    skills:Array.isArray(t?.skills) ? t.skills.map(s => cleanText(s,50)).filter(Boolean).slice(0,30) : []
  }));
  if (toolkit.some(t => !t.name || !t.description || !t.skills.length)) return null;
  return {...site, years, toolkit};
}
