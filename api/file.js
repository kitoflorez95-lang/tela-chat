import { get } from '@vercel/blob';

export default async function handler(req, res) {
  const pathname = req.query?.pathname;
  if (!pathname || pathname.includes('..') || pathname.startsWith('http')) {
    return res.status(400).send('Arquivo inválido');
  }
  try {
    const result = await get(pathname, { access: 'private' });
    if (!result || result.statusCode !== 200) return res.status(404).send('Arquivo não encontrado');
    res.setHeader('Content-Type', result.blob.contentType || 'video/webm');
    res.setHeader('Cache-Control', 'private, no-cache');
    const reader = result.stream.getReader();
    res.statusCode = 200;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      res.write(Buffer.from(value));
    }
    return res.end();
  } catch (error) {
    return res.status(500).send(error.message || 'Falha ao ler a gravação');
  }
}
