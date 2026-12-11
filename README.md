# Pagebrief

**Repository:** [github.com/matani24janvi-web/Web_Scraper](https://github.com/matani24janvi-web/Web_Scraper)

Pagebrief is a small full-stack webpage summarizer. Paste a public webpage URL, and the Express API fetches its HTML, extracts readable text, and asks Google Gemini 3.5 Flash-Lite to return a short summary. The React interface shows the summary, source, and word count.

## Requirements

- Node.js 20 or newer
- A Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey). Google offers a free tier for eligible models and usage; rate limits and availability depend on the account and region.

## Run locally

1. Clone this repository and open a terminal in its root folder.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a file named `.env` in the **repository root** (the same folder as `package.json`) and add your key:

   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key
   PORT=3001
   ```

   Keep `.env` private; it is ignored by Git. The backend loads it automatically.

4. Open the Vite URL shown in the terminal (usually [http://localhost:5173](http://localhost:5173)). The frontend proxies `/api` requests to the backend on port 3001.


## Production build

```bash
npm install
npm run build
```

Set `GEMINI_API_KEY` in the environment, then run `npm start`. Express serves the built frontend and API from the same port. Set `PORT` if your hosting provider supplies one.

## Deploy to Render

1. Push this repository to your public GitHub account.
2. In Render, create a **Web Service** and connect the repository.
3. Use these settings:
   - **Build command:** `npm install && npm run build`
   - **Start command:** `npm start`
   - **Environment:** Node
4. Add `GEMINI_API_KEY` under the service's environment variables. Do not commit the key or put it in frontend code.
5. Deploy. Render will provide a public `https://...onrender.com` URL for the app.

The same build and start commands work on other Node hosting providers that support a web service. Add `GEMINI_API_KEY` as a server-side environment variable there.

## API

`POST /api/summarize`

```json
{ "url": "https://example.com/article" }
```

Returns `{ "title", "summary", "url", "wordCount" }`, or a helpful error message with an appropriate HTTP status. The scraper handles ordinary HTML pages and does not run page JavaScript.
