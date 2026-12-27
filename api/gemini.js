export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'Brak klucza GEMINI_API_KEY na serwerze Vercel.' });
  }

  if (!req.body || typeof req.body !== 'object' || !Array.isArray(req.body.contents) || req.body.contents.length === 0) {
    return res.status(400).json({ error: 'Nieprawidłowe dane żądania.' });
  }

  try {
    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify(req.body),
      },
    );

    const responseBody = await response.text();
    res.status(response.status);
    res.setHeader('Content-Type', response.headers.get('content-type') || 'application/json');
    return res.send(responseBody);
  } catch {
    return res.status(502).json({ error: 'Błąd połączenia z Gemini API.' });
  }
}
