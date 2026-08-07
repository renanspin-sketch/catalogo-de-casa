const crypto = require('crypto');
const { put } = require('@vercel/blob');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Método não permitido.' });
    return;
  }
  try {
    const body = req.body || {};
    const dataUrl = body.dataUrl || '';
    const match = /^data:(image\/[a-zA-Z+]+);base64,(.+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Imagem inválida.' });
      return;
    }
    const contentType = match[1];
    const ext = contentType.split('/')[1] || 'jpg';
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 8 * 1024 * 1024) {
      res.status(413).json({ error: 'Imagem muito grande.' });
      return;
    }
    const blob = await put(`images/${crypto.randomUUID()}.${ext}`, buffer, {
      access: 'public',
      contentType,
      addRandomSuffix: false,
    });
    res.status(200).json({ url: blob.url });
  } catch (e) {
    res.status(500).json({ error: 'Erro interno.', detail: String(e && e.message || e) });
  }
};
