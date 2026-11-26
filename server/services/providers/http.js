export async function getJson(url, options = {}) {
  const res = await fetch(url, options);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = body?.error?.message || body?.message || body?.error?.code || res.statusText;
    throw new Error(`${res.status}: ${msg}`);
  }
  return body;
}

export const isoDay = (d) => d.toISOString().slice(0, 10);
export const daysAgo = (n) => new Date(Date.now() - n * 86400000);
