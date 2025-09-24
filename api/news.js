export default async function handler(req, res) {
  const { q } = req.query;
  const apiKey = process.env.NEWSAPI_KEY;

  if (!apiKey) {
    res.status(500).json({ error: 'Server misconfiguration: NEWSAPI_KEY not set' });
    return;
  }

  if (!q || typeof q !== 'string') {
    res.status(400).json({ error: 'Missing required query parameter: q' });
    return;
  }

  const endpoint = `https://newsapi.org/v2/everything?q=${encodeURIComponent(q)}`;
  try {
    const upstream = await fetch(endpoint, {
      headers: { 'X-Api-Key': apiKey },
    });

    const data = await upstream.json();
    if (!upstream.ok) {
      res.status(upstream.status).json({ error: data?.message || 'Upstream error', status: upstream.status });
      return;
    }

    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=60');
    res.status(200).json(data);
  } catch (err) {
    res.status(502).json({ error: 'Failed to contact News API' });
  }
}


