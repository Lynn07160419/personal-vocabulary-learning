// Single-process aggregate limiter: no trust in spoofable forwarded IP headers.
const windows = new Map();
export function allowRequest(write) {
  const key = write ? 'write' : 'read';
  const now = Date.now();
  let window = windows.get(key);
  if (!window || window.expires <= now) {
    window = { count: 0, expires: now + 60000 };
    windows.set(key, window);
  }
  return ++window.count <= (write ? 120 : 600);
}
export async function readLimitedBody(request, maxBytes) {
  if (!request.body) return '';
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) { await reader.cancel(); return null; }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString('utf8');
}
