const { put, del, list, head } = require('@vercel/blob');

const PREFIX = 'data/items/';

async function fetchJson(url) {
  const res = await fetch(url + (url.includes('?') ? '&' : '?') + 'v=' + Date.now(), { cache: 'no-store' });
  if (!res.ok) return null;
  return res.json();
}

async function listItems() {
  const { blobs } = await list({ prefix: PREFIX });
  const results = await Promise.all(blobs.map((b) => fetchJson(b.url).catch(() => null)));
  return results.filter(Boolean).sort((a, b) => (a.addedAt || 0) - (b.addedAt || 0));
}

async function getItem(id) {
  try {
    const info = await head(PREFIX + id + '.json');
    return await fetchJson(info.url);
  } catch (e) {
    return null;
  }
}

async function putItem(item) {
  await put(PREFIX + item.id + '.json', JSON.stringify(item), {
    access: 'public',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json',
    cacheControlMaxAge: 0,
  });
}

async function deleteItem(id) {
  await del(PREFIX + id + '.json');
}

module.exports = { listItems, getItem, putItem, deleteItem };
