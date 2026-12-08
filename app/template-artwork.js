function Sparkle({ className = "" }) {
  return (
    <span className={`sparkle ${className}`} aria-hidden="true">
      ✳
    </span>
  );
}

export default function TemplateArtwork({ style }) {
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
