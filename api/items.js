const crypto = require('crypto');
const { listItems, getItem, putItem, deleteItem } = require('./_store');

module.exports = async (req, res) => {
  try {
    if (req.method === 'GET') {
      const items = await listItems();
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
      await putItem(item);
      res.status(201).json(item);
      return;
    }

    if (req.method === 'PUT') {
      const id = req.query.id;
      if (!id) {
        res.status(400).json({ error: 'id é obrigatório.' });
        return;
      }
      const existing = await getItem(id);
      if (!existing) {
        res.status(404).json({ error: 'Item não encontrado.' });
        return;
      }
      const body = req.body || {};
      const updated = {
        ...existing,
        title: (body.title || '').trim(),
        url: (body.url || '').trim(),
        img: body.img || '',
        price: (body.price || '').trim(),
        notes: (body.notes || '').trim(),
      };
      await putItem(updated);
      res.status(200).json(updated);
      return;
    }

    if (req.method === 'DELETE') {
      const id = req.query.id;
      if (!id) {
        res.status(400).json({ error: 'id é obrigatório.' });
        return;
      }
      await deleteItem(id);
      res.status(200).json({ ok: true });
      return;
    }

    res.status(405).json({ error: 'Método não permitido.' });
  } catch (e) {
    res.status(500).json({ error: 'Erro interno.', detail: String((e && e.message) || e) });
  }
};
