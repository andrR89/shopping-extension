export function findDomain(address, known) {
  let url;
  try { url = new URL(address); } catch { return null; }
  if (!['http:', 'https:'].includes(url.protocol)) return null;
  let host = url.hostname.replace(/\.$/, '');
  while (host.includes('.')) {
    if (known.has(host)) return host;
    host = host.slice(host.indexOf('.') + 1);
  }
  return null;
}
