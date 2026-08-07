const { put, head } = require('@vercel/blob');

const DATA_PATH = 'data/items.json';

async function readItems() {
  try {
    const info = await head(DATA_PATH);
    const res = await fetch(info.url + '?v=' + Date.now(), { cache: 'no-store' });
    if (!res.ok) return [];
    return await res.json();
  } catch (e) {
    return [];
  }
}

async function writeItems(items) {
  await put(DATA_PATH, JSON.stringify(items, null, 2), {
    access: 'public',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json',
    cacheControlMaxAge: 0,
  });
}

module.exports = { readItems, writeItems };
