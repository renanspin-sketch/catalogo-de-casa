const crypto = require('crypto');
const { readItems, writeItems } = require('./_store');

module.exports = async (req, res) => {
  try {
    if (req.method === 'GET') {
      const items = await readItems();
      res.status(200).json(items);
      return;
    }

    if (req.method === 'POST') {
      const body = req.body || {};
      const url = (body.url || '').trim();
      if (!url) {
        res.status(400).json({ error: 'URL é obrigatória.' });
        return;
      }
      const item = {
        id: crypto.randomUUID(),
        title: (body.title || '').trim(),
        url,
        img: body.img || '',
        price: (body.price || '').trim(),
        notes: (body.notes || '').trim(),
        addedAt: Date.now(),
      };
      const items = await readItems();
      items.push(item);
      await writeItems(items);
      res.status(201).json(item);
      return;
    }

    if (req.method === 'PUT') {
      const id = req.query.id;
      if (!id) {
        res.status(400).json({ error: 'id é obrigatório.' });
        return;
      }
      const body = req.body || {};
      const items = await readItems();
      const idx = items.findIndex((it) => it.id === id);
      if (idx === -1) {
        res.status(404).json({ error: 'Item não encontrado.' });
        return;
      }
      items[idx] = {
        ...items[idx],
        title: (body.title || '').trim(),
        url: (body.url || '').trim(),
        img: body.img || '',
        price: (body.price || '').trim(),
        notes: (body.notes || '').trim(),
      };
      await writeItems(items);
      res.status(200).json(items[idx]);
      return;
    }

    if (req.method === 'DELETE') {
      const id = req.query.id;
      if (!id) {
        res.status(400).json({ error: 'id é obrigatório.' });
        return;
      }
      const items = await readItems();
      const next = items.filter((it) => it.id !== id);
      await writeItems(next);
      res.status(200).json({ ok: true });
      return;
    }

    res.status(405).json({ error: 'Método não permitido.' });
  } catch (e) {
    res.status(500).json({ error: 'Erro interno.', detail: String(e && e.message || e) });
  }
};
