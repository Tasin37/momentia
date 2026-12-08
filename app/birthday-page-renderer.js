const themeClassByPreset = {
  "rose-garden": "birthday-theme-rose",
  "garden-party": "birthday-theme-party",
  "golden-hour": "birthday-theme-golden",
};

function renderSection(section) {
  const { config } = section;

  switch (section.type) {
    case "birthday-hero":
      return (
        <header className="birthday-render-hero" key={section.id}>
          <span className="birthday-render-kicker">A DAY JUST FOR YOU</span>
          <span className="birthday-render-recipient">{config.recipientName}</span>
          <h1>{config.heading}</h1>
          <p>{config.subtitle}</p>
        </header>
      );
    case "personal-letter":
      return (
        <section className="birthday-render-letter" key={section.id}>
          <span aria-hidden="true">♡</span>
          <h2>{config.heading}</h2>
          <p>{config.body}</p>
        </section>
      );
    case "closing-message":
      return (
        <footer className="birthday-render-closing" key={section.id}>
          <span aria-hidden="true">✳</span>
          <p>{config.message}</p>
        </footer>
      );
    case "birthday-cake":
      return (
        <section className="birthday-render-feature birthday-render-cake" key={section.id}>
          <span aria-hidden="true">🎂</span>
          <h2>{config.heading}</h2>
          <p>{config.message}</p>
        </section>
      );
    case "wishes":
      return (
        <section className="birthday-render-feature birthday-render-wishes" key={section.id}>
          <span aria-hidden="true">✦</span>
          <h2>{config.heading}</h2>
          <p>{config.message}</p>
        </section>
      );
    case "memory-timeline":
      return (
        <section className="birthday-render-memories" key={section.id}>
          <h2>{config.heading}</h2>
          {config.memories.length > 0 ? (
            <ol>
              {config.memories.map((memory) => (
                <li key={memory.id}>
                  <h3>{memory.title}</h3>
                  <p>{memory.body}</p>
                </li>
              ))}
            </ol>
          ) : (
            <p className="birthday-render-placeholder">Your favorite moments will find a home here.</p>
          )}
        </section>
      );
    default:
      return null;
  }
}

export default function BirthdayPageRenderer({ title, content }) {
  const themeClass =
    themeClassByPreset[content?.theme?.preset] || themeClassByPreset["rose-garden"];
  const sections = Array.isArray(content?.sections) ? content.sections : [];

  return (
    <article className={`birthday-page-renderer ${themeClass}`} aria-label={title}>
      {sections
        .filter((section) => section?.enabled === true)
        .map((section) => renderSection(section))}
    </article>
  );
}
