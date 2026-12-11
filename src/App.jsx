import { useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Check, Clock3, FileText, Globe2, Link2, LoaderCircle, Sparkles, WandSparkles } from 'lucide-react';

const examples = [
  { label: 'The Verge', url: 'https://www.theverge.com/' },
  { label: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Artificial_intelligence' },
  { label: 'NASA', url: 'https://www.nasa.gov/' },
];

function App() {
  const [url, setUrl] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  async function summarize(event) {
    event.preventDefault();
    setError(''); setResult(null); setLoading(true);
    try {
      const response = await fetch('/api/summarize', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url: url.trim() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
      setResult(data);
    } catch (err) {
      setError(err.message === 'Failed to fetch' ? 'Could not connect to the server. Make sure the backend is running.' : err.message);
    } finally { setLoading(false); }
  }

  async function copySummary() {
    await navigator.clipboard.writeText(result.summary);
    setCopied(true); setTimeout(() => setCopied(false), 1800);
  }

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#top" aria-label="Pagebrief home"><span className="brand-mark"><BookOpen size={17} strokeWidth={2.2}/></span><span>pagebrief<span className="brand-period">.</span></span></a>
      <div className="topbar-right"><span className="topbar-note"><span className="live-dot"/> Your little corner of clarity</span><a className="github-link" href="https://github.com/matani24janvi-web/Web_Scraper" target="_blank" rel="noreferrer" aria-label="GitHub repository"><ArrowUpRight size={17}/></a></div>
    </header>

    <main id="top">
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={13}/> A smarter way to read</div>
          <h1>Goodbye, endless scrolling.<br/><span>Hello, the good stuff.</span></h1>
          <p className="hero-description">Drop in any article. Get the ideas that matter.<br className="desktop-break"/> All the signal, none of the scroll.</p>
        </div>

        <div className="workbench">
          <div className="workbench-top"><div className="window-dots"><i/><i/><i/></div><span className="workbench-label">YOUR READING DESK</span><span className="desk-status"><span className="live-dot"/> READY</span></div>
          <form className="url-form" onSubmit={summarize}>
            <label htmlFor="page-url" className="input-label">THE LINK YOU WANT TO UNDERSTAND</label>
            <div className={`input-wrap ${error ? 'input-error' : ''}`}>
              <span className="url-icon"><Link2 size={18}/></span>
              <input id="page-url" type="url" placeholder="https://some-interesting-article.com" value={url} onChange={(e) => setUrl(e.target.value)} required aria-describedby={error ? 'form-error' : undefined}/>
              <button className="submit-button" type="submit" disabled={loading || !url.trim()}>{loading ? <><LoaderCircle className="spin" size={16}/> Reading</> : <>Summarize <ArrowRight size={16}/></>}</button>
            </div>
            {error && <p id="form-error" className="error-message">{error}</p>}
          </form>
          <div className="examples-row"><span className="examples-label">NEED A PLACE TO START?</span><div className="example-pills">{examples.map((example) => <button type="button" key={example.label} onClick={() => {setUrl(example.url);setError('');}}>{example.label}<ArrowUpRight size={11}/></button>)}</div></div>
        </div>
        <div className="hero-footnote"><span className="hand-drawn-arrow">↘</span><span>A little more time for the things you love.</span></div>
      </section>

      {loading && <section className="loading-card" aria-live="polite"><div className="loading-orbit"><WandSparkles size={23}/></div><div><strong>Reading between the lines…</strong><p>Gathering the good bits and putting them together.</p></div><div className="loading-bars"><i/><i/><i/><i/><i/></div></section>}

      {result && <section className="result-card" aria-live="polite"><div className="result-header"><div className="result-kicker"><span className="result-check"><Check size={13}/></span> THE SHORT VERSION</div><button className="copy-button" onClick={copySummary}>{copied ? <Check size={14}/> : <FileText size={14}/>} {copied ? 'Copied!' : 'Copy summary'}</button></div><h2>{result.title}</h2><a className="source-link" href={result.url} target="_blank" rel="noreferrer"><Globe2 size={13}/>{new URL(result.url).hostname}<ArrowUpRight size={12}/></a><div className="summary-text">{result.summary.split('\n').filter(Boolean).map((line, i) => <p key={i}>{line.replace(/^[-*•]\s*/, '')}</p>)}</div><div className="result-meta"><span><FileText size={13}/>{result.wordCount.toLocaleString()} words scanned</span><span><Clock3 size={13}/> Made for the curious</span></div></section>}

      {!loading && !result && <section className="how-section"><div className="section-heading"><span className="eyebrow muted"><span className="tiny-star">✳</span> A SMALL THING THAT MAKES A BIG DIFFERENCE</span><h2>From “I’ll read that later”<br/><em>to “now I get it.”</em></h2></div><div className="steps-grid"><article className="step-card"><div className="step-top"><span className="step-number">01</span><div className="step-icon mint"><Link2 size={18}/></div></div><h3>Drop in a link</h3><p>That article you've had open in a tab since Tuesday? Start there.</p><span className="step-scribble">easy as that ↗</span></article><article className="step-card"><div className="step-top"><span className="step-number">02</span><div className="step-icon peach"><WandSparkles size={18}/></div></div><h3>Let us do the reading</h3><p>Our AI finds the main ideas hiding between all the paragraphs.</p><span className="step-scribble">the good stuff ✳</span></article><article className="step-card"><div className="step-top"><span className="step-number">03</span><div className="step-icon lavender"><BookOpen size={18}/></div></div><h3>Get back to your day</h3><p>A thoughtful little summary. No scrolling marathon required.</p><span className="step-scribble">ah, clarity ☺</span></article></div></section>}

      <div className="bottom-note"><span className="bottom-star">✳</span> Made for the people with 47 tabs open. <ArrowDown size={13}/></div>
    </main>
    <footer><span>pagebrief<span className="brand-period">.</span></span><span>Less noise. More knowing.</span><span className="footer-free"><span className="live-dot"/> Free to use</span></footer>
  </div>;
}

export default App;
