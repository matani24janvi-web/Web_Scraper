import 'dotenv/config';
import express from 'express';
import * as cheerio from 'cheerio';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const port = Number(process.env.PORT) || 3001;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(express.json({ limit: '10kb' }));

function isPublicUrl(value) {
  let url;
  try { url = new URL(value); } catch { return false; }
  if (!['http:', 'https:'].includes(url.protocol)) return false;
  const host = url.hostname.toLowerCase();
  if (host === 'localhost' || host.endsWith('.localhost') || host === '::1' || host === '[::1]') return false;
  if (/^(127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(host)) return false;
  const private172 = host.match(/^172\.(\d+)\./);
  if (private172 && Number(private172[1]) >= 16 && Number(private172[1]) <= 31) return false;
  return true;
}

function extractMainText(html) {
  const $ = cheerio.load(html);
  $('script, style, noscript, svg, iframe, nav, footer, header, aside, form, button').remove();
  const main = $('main, article, [role="main"]').first();
  let text = (main.length ? main : $('body')).text();
  return text.replace(/\s+/g, ' ').trim().slice(0, 24000);
}

app.post('/api/summarize', async (req, res) => {
  const { url: inputUrl } = req.body ?? {};
  if (typeof inputUrl !== 'string' || !isPublicUrl(inputUrl)) {
    return res.status(400).json({ error: 'Enter a valid public webpage URL starting with http:// or https://.' });
  }
  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({ error: 'The AI service is not configured yet. Add GEMINI_API_KEY to the server .env file.' });
  }

  try {
    const page = await fetch(inputUrl, {
      headers: { 'User-Agent': 'PagebriefBot/1.0 (+https://github.com; webpage summarizer)', Accept: 'text/html,application/xhtml+xml' },
      signal: AbortSignal.timeout(15000),
      redirect: 'manual',
    });
    if (page.status >= 300 && page.status < 400) {
      return res.status(422).json({ error: 'This page redirects. Try the final URL shown in your browser.' });
    }
    if (!page.ok) return res.status(422).json({ error: `The page returned an error (${page.status}). Check the URL and try again.` });
    const type = page.headers.get('content-type') || '';
    if (!type.includes('text/html') && !type.includes('application/xhtml+xml')) {
      return res.status(422).json({ error: 'That link does not point to an HTML webpage.' });
    }
    const html = await page.text();
    const $ = cheerio.load(html);
    const title = $('title').first().text().trim() || new URL(inputUrl).hostname;
    const content = extractMainText(html);
    if (content.length < 80) return res.status(422).json({ error: 'There is not enough readable text on this page to summarize.' });

    const ai = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: 'You summarize webpages accurately and clearly. Write a short, useful summary in 3 to 5 concise bullet points. Preserve the main ideas and important specifics. Do not invent details.' }] },
        contents: [{ parts: [{ text: `Summarize this webpage.\n\nPage title: ${title}\n\nPage text:\n${content}` }] }],
        generationConfig: { temperature: 0.3, maxOutputTokens: 500 },
      }),
      signal: AbortSignal.timeout(30000),
    });
    const result = await ai.json();
    if (!ai.ok) {
      console.error('Gemini request failed:', result.error?.message || ai.status);
      return res.status(502).json({ error: 'The AI summary could not be generated right now. Please try again.' });
    }
    const summary = result.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('').trim();
    if (!summary) return res.status(502).json({ error: 'The AI returned an empty summary. Please try again.' });
    res.json({ title, summary, url: inputUrl, wordCount: content.split(/\s+/).length });
  } catch (error) {
    console.error('Summarize request failed:', error.message);
    const timeout = error.name === 'TimeoutError' || error.name === 'AbortError';
    res.status(502).json({ error: timeout ? 'The request took too long. Try a shorter or faster webpage.' : 'Could not reach that webpage. Check the URL and try again.' });
  }
});

const clientDist = path.resolve(__dirname, '../dist');
app.use(express.static(clientDist));
app.get('*', (_req, res) => res.sendFile(path.join(clientDist, 'index.html'), (error) => {
  if (error) res.status(404).send('Frontend not built. Run npm run build first.');
}));

app.listen(port, () => console.log(`Pagebrief server listening on http://localhost:${port}`));
