import { list, del } from '@vercel/blob';
export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const { blobs } = await list({ prefix: 'recordings/' });
      return res.status(200).json({ recordings: blobs.map(({ pathname, size, uploadedAt }) => ({ pathname, url: '/api/file?pathname=' + encodeURIComponent(pathname), size, uploadedAt })) });
    }
    if (req.method === 'DELETE') {
      const pathname = req.body?.pathname;
      if (!pathname) return res.status(400).json({ error: 'Gravação inválida' });
      await del(pathname);
      return res.status(200).json({ ok: true });
    }
    return res.status(405).json({ error: 'Método não permitido' });
  } catch (error) { return res.status(500).json({ error: error.message || 'Falha nas gravações' }); }
}
