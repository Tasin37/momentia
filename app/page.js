const featuredStyles = [
  {
    name: "A little more lovely",
    category: "Soft & romantic",
    className: "bloom",
    initials: "A",
    detail: "For your favorite person",
  },
  {
    name: "Make a wish",
    category: "Bright & playful",
    className: "confetti",
    initials: "J",
    detail: "One big day, all yours",
  },
  {
    name: "All our little moments",
    category: "Personal & nostalgic",
    className: "memory",
    initials: "M",
    detail: "A story worth celebrating",
  },
];

function Sparkle({ className = "" }) {
  return (
    <span className={`sparkle ${className}`} aria-hidden="true">
      ✳
    </span>
  );
}

function TemplateArtwork({ style }) {
  return (
    <div className={`template-artwork ${style.className}`} aria-hidden="true">
      <span className="artwork-orbit artwork-orbit-one" />
      <span className="artwork-orbit artwork-orbit-two" />
      <span className="artwork-eyebrow">A DAY JUST FOR YOU</span>
      <span className="artwork-initial">{style.initials}</span>
      <span className="artwork-title">Happy<br />Birthday</span>
      <span className="artwork-detail">{style.detail}</span>
      <Sparkle className="artwork-sparkle artwork-sparkle-one" />
      <Sparkle className="artwork-sparkle artwork-sparkle-two" />
    </div>
  );
}

export default function Home() {
  return (
    <main>
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="Momentia home">
          <span className="wordmark-mark" aria-hidden="true">m</span>
          momentia
        </a>
        <nav className="desktop-nav" aria-label="Main navigation">
          <a href="#templates">Templates</a>
          <a href="#how-it-works">How it works</a>
        </nav>
        <a className="header-link" href="#templates">
          Find your design <span aria-hidden="true">↗</span>
        </a>
      </header>

      <section className="hero-section" id="top">
        <div className="hero-copy">
          <div className="eyebrow"><span /> LITTLE PAGES, BIG FEELINGS</div>
          <h1>
            Make their day
            <br />
            <span>a little</span> <em>more</em>
            <br />
            <span className="hero-script">memorable.</span>
          </h1>
          <p className="hero-description">
            A birthday page made just for them. Fill it with your favorite
            photos, the words you mean, and all the little things that make
            them <i>them.</i>
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="#templates">
              Find a birthday design <span aria-hidden="true">↗</span>
            </a>
            <a className="text-link" href="#how-it-works">
              See how it works <span aria-hidden="true">↓</span>
            </a>
          </div>
          <div className="hero-note">
            <span className="note-avatars" aria-hidden="true">
              <span>♡</span><span>✿</span><span>✦</span>
            </span>
            <span>A little effort. A lot of heart.</span>
          </div>
        </div>

        <div className="hero-art" role="img" aria-label="A preview of a birthday page">
          <div className="hero-sunburst" aria-hidden="true" />
          <div className="hero-photo-card">
            <div className="hero-photo">
              <span className="hero-photo-sun" aria-hidden="true" />
              <span className="hero-photo-flower flower-one" aria-hidden="true">✿</span>
              <span className="hero-photo-flower flower-two" aria-hidden="true">✿</span>
              <span className="hero-photo-caption">the good days</span>
            </div>
            <div className="hero-card-copy">
              <span className="card-kicker">FOR YOUR FAVORITE HUMAN</span>
              <span className="card-headline">Today is all<br />about you.</span>
              <span className="card-signoff">Made with love, always <span aria-hidden="true">♡</span></span>
            </div>
          </div>
          <div className="floating-note note-top">
            <span className="note-icon" aria-hidden="true">✦</span>
            <span><b>Made personal</b><small>Your words, your memories</small></span>
          </div>
          <div className="floating-note note-bottom">
            <span className="note-heart" aria-hidden="true">♡</span>
            <span><b>Ready to share</b><small>A little link, a big smile</small></span>
          </div>
          <Sparkle className="hero-sparkle sparkle-top" />
          <Sparkle className="hero-sparkle sparkle-side" />
          <span className="hero-doodle" aria-hidden="true">〰</span>
        </div>
      </section>

      <div className="ticker" aria-label="Made for the people you love">
        <div className="ticker-track">
          <span>THE PEOPLE YOU LOVE</span><Sparkle />
          <span>THE DAYS YOU REMEMBER</span><Sparkle />
          <span>THE LITTLE THINGS THAT MATTER</span><Sparkle />
          <span>THE PEOPLE YOU LOVE</span><Sparkle />
        </div>
      </div>

      <section className="templates-section" id="templates">
        <div className="section-heading">
          <div>
            <div className="eyebrow"><span /> START WITH A FEELING</div>
            <h2>A good place<br />to <em>begin.</em></h2>
          </div>
          <p>
            A few birthday-page directions to get the ideas flowing. Pick a
            mood, then make it yours.
          </p>
        </div>

        <div className="template-grid">
          {featuredStyles.map((style, index) => (
            <article className="template-card" key={style.name}>
              <div className="template-preview">
                <TemplateArtwork style={style} />
                <span className="template-number">0{index + 1}</span>
              </div>
              <div className="template-meta">
                <div>
                  <span className="template-category">{style.category}</span>
                  <h3>{style.name}</h3>
                </div>
                <span className="template-arrow" aria-hidden="true">↗</span>
              </div>
            </article>
          ))}
        </div>
        <p className="template-note">
          These are style previews. The template editor is coming in the next
          build step.
        </p>
      </section>

      <section className="steps-section" id="how-it-works">
        <div className="steps-intro">
          <div className="eyebrow"><span /> SIMPLE BY DESIGN</div>
          <h2>Thoughtful doesn’t<br />have to be <em>complicated.</em></h2>
        </div>
        <div className="steps-list">
          <article className="step">
            <span className="step-number">01</span>
            <div><h3>Choose their kind of lovely</h3><p>Start with a look that feels like them.</p></div>
            <span className="step-icon" aria-hidden="true">✳</span>
          </article>
          <article className="step">
            <span className="step-number">02</span>
            <div><h3>Add the little things</h3><p>Your favorite photos, stories, and words.</p></div>
            <span className="step-icon" aria-hidden="true">♡</span>
          </article>
          <article className="step">
            <span className="step-number">03</span>
            <div><h3>Send a little happiness</h3><p>Share a link and make their day.</p></div>
            <span className="step-icon" aria-hidden="true">↗</span>
          </article>
        </div>
      </section>

      <footer className="site-footer">
        <a className="wordmark footer-wordmark" href="#top">
          <span className="wordmark-mark" aria-hidden="true">m</span>
          momentia
        </a>
        <p>For all the people who make life feel like something.</p>
        <a href="#top">Back to the top ↑</a>
      </footer>
    </main>
  );
}
