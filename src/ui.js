export const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const artworkUrl = p => p.artwork?.startsWith('media:') ? '/api/media/' + encodeURIComponent(p.artwork.slice(6)) : '/assets/' + (/^[a-z0-9-]+$/.test(p.artwork ?? '') ? p.artwork : 'placeholder') + '.svg';
export async function api(path, options = {}) {
  const response = await fetch('/api' + path, {credentials:'same-origin', ...options, headers:{...(options.body ? {'Content-Type':'application/json'} : {}), ...options.headers}});
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Request failed. Please try again.');
  return data;
}
export const json = (method, value = {}) => ({method,body:JSON.stringify(value)});
