/* === Composants partagés ============================================ */
const { useState, useEffect, useRef, useCallback } = React;

/* ——— Filets de grille architecturale ————————————————————————————— */
function GridRules({ cols = 12 }) {
  return (
    <div className="grid-rules" aria-hidden>
      {Array.from({ length: cols }).map((_, i) => <span key={i} />)}
    </div>);

}

/* ——— Section meta (numéro + label monospace) ——————————————————————— */
function SectionMeta({ num, label }) {
  return (
    <div className="section-meta">
      <span className="dot" />
      <span>{num} — {label}</span>
    </div>);

}

/* ——— Header ————————————————————————————————————————————————————— */
function Header({ activeId, onNavClick }) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => {if (e.key === 'Escape') setMenuOpen(false);};
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const go = (id) => {setMenuOpen(false);onNavClick(id);};

  return (
    <header className="header">
      <a href="#accueil" className="header-logo" onClick={(e) => {e.preventDefault();go('accueil');}}>
        <img src="assets/logo.png" alt="Jules Le Gars" />
        <div>
          <div className="name">Jules Le Gars</div>
          <div className="role">Génie Civil · Construction Durable</div>
        </div>
      </a>
      <button
        type="button"
        className="nav-toggle"
        aria-expanded={menuOpen}
        aria-controls="nav-principale"
        onClick={() => setMenuOpen((o) => !o)}>
        {menuOpen ? 'Fermer' : 'Menu'}
      </button>
      <nav id="nav-principale" className={`nav ${menuOpen ? 'open' : ''}`}>
        {NAV_SECTIONS.map((s) =>
        <a key={s.id}
        href={`#${s.id}`}
        className={activeId === s.id ? 'active' : ''}
        onClick={(e) => {e.preventDefault();go(s.id);}}>
            <span className="num">{s.num}</span>{s.label}
          </a>
        )}
      </nav>
    </header>);

}

/* ——— Scroll-next button ————————————————————————————————————————— */
function ScrollNext({ targetId, label = 'Section suivante' }) {
  const handleClick = () => {
    const el = document.getElementById(targetId);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };
  return (
    <button className="scroll-next" onClick={handleClick}>
      <span className="circle">↓</span>
      {label}
    </button>);

}

/* ——— Carousel ————————————————————————————————————————————————— */
function Carousel({ photos }) {
  const [idx, setIdx] = useState(0);
  const next = () => setIdx((i) => (i + 1) % photos.length);
  const prev = () => setIdx((i) => (i - 1 + photos.length) % photos.length);

  /* Ne charge que la photo affichée et ses voisines, puis garde celles déjà vues */
  const seen = useRef(new Set());
  [idx, idx + 1, idx - 1 + photos.length].forEach((i) => seen.current.add(i % photos.length));

  return (
    <div className="carousel">
      <div className="carousel-stage">
        {photos.map((p, i) =>
        <div key={i} className={`carousel-slide ${i === idx ? 'active' : ''}`}>
            {seen.current.has(i) && <img src={p.src} alt={p.caption} loading="lazy" />}
            <div className="caption">{String(i + 1).padStart(2, '0')} — {p.caption}</div>
          </div>
        )}
      </div>
      <div className="carousel-controls">
        <span>{String(idx + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}</span>
        <div className="carousel-dots">
          {photos.map((_, i) =>
          <span key={i}
          className={`dot ${i === idx ? 'active' : ''}`}
          onClick={() => setIdx(i)} />
          )}
        </div>
        <div className="arrows">
          <button className="arrow-btn" onClick={prev} aria-label="Précédent">←</button>
          <button className="arrow-btn" onClick={next} aria-label="Suivant">→</button>
        </div>
      </div>
    </div>);

}

/* ——— Dessin d'un bâtiment en chantier (en attendant des photos) ———— */
function BuildingSketch() {
  const floors = [0, 1, 2, 3, 4];
  const bays = [0, 1, 2, 3, 4];
  return (
    <figure className="sketch">
      <svg viewBox="0 0 800 600" role="img" aria-label="Dessin d'un bâtiment en construction avec une grue à tour">
        {/* sol et fondations */}
        <path className="s-strong" d="M40 520H760" />
        <path className="s-thin" d="M200 520v26h40v-26M380 520v26h40v-26M560 520v26h40v-26" />
        {/* étages : les deux derniers restent en ossature */}
        {floors.map((f) => {
          const y = 520 - (f + 1) * 66;
          return (
            <g key={f}>
              <rect className="s-slab" x="180" y={y} width="440" height="8" />
              {[0, 1, 2, 3, 4, 5].map((p) =>
                <path key={p} className="s-line" d={`M${190 + p * 84} ${y + 8}v58`} />)}
              {f < 3 && bays.map((b) =>
                <rect key={b} className={(b + f) % 3 === 0 ? 's-fill' : 's-win'}
                  x={204 + b * 84} y={y + 20} width="56" height="34" />)}
              {f === 3 && bays.slice(0, 3).map((b) =>
                <path key={b} className="s-thin" d={`M${190 + b * 84} ${y + 66}l84 -58M${190 + b * 84} ${y + 8}l84 58`} />)}
            </g>);
        })}
        {/* grue à tour */}
        <path className="s-line" d="M676 520V96M700 520V96" />
        <path className="s-thin" d={Array.from({ length: 17 }, (_, n) =>
          `M676 ${520 - n * 24}L700 ${496 - n * 24}M700 ${520 - n * 24}L676 ${496 - n * 24}`).join('')} />
        <path className="s-line" d="M230 96H770M230 82H700M688 40L676 96M688 40L700 96" />
        <path className="s-thin" d={Array.from({ length: 23 }, (_, n) =>
          `M${230 + n * 20} 96l10 -14l10 14`).join('')} />
        <path className="s-thin" d="M688 40L330 82M688 40L766 96" />
        <rect className="s-slab" x="736" y="96" width="30" height="30" />
        {/* poutre levée */}
        <path className="s-accent" d="M400 96V140M400 140L350 162M400 140L450 162" />
        <rect className="s-beam" x="336" y="162" width="128" height="10" />
      </svg>
    </figure>);

}

/* ——— Footer / Contact ———————————————————————————————————————————— */
const CONTACT_EMAIL = 'jules.le-gars.contact@pm.me';

function Footer() {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
    } catch (e) {
      // fallback : selection-based
      const ta = document.createElement('textarea');
      ta.value = CONTACT_EMAIL;
      document.body.appendChild(ta);
      ta.select();
      try {document.execCommand('copy');} catch (_) {}
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2400);
  };

  return (
    <footer className="footer section" id="contact">
      <GridRules />
      <SectionMeta num="04" label="Contact — discutons" />
      <div className="footer-mark" aria-hidden="true">JLG</div>

      <div className="footer-body">
        <div className="footer-eyebrow">
          <span className="rule" />
          <span>Ce qui m'anime</span>
        </div>
        <div className="availability-tags">
          <span>Bureau d'études structure</span>
          <span>Conception bois</span>
          <span>Construction durable</span>
        </div>

        <h2 className="footer-cta">
          Bâtissons<br />
          quelque chose<br />
          <em>ensemble.</em>
        </h2>

        <button
          type="button"
          className={`email-card ${copied ? 'is-copied' : ''}`}
          onClick={copyEmail}
          aria-label={`Copier l'adresse email ${CONTACT_EMAIL}`}>
          
          <div className="email-card-top">
            <span className="lbl">Écrivez-moi</span>
            <span className="hint">
              <span className="hint-dot" />
              {copied ? 'Copié dans le presse-papier' : 'Cliquez pour copier'}
            </span>
          </div>
          <div className="email-card-value">{CONTACT_EMAIL}</div>
          <div className="email-card-bottom">
            <span className="sub">…ou ouvrir directement votre client mail</span>
            <a
              href={`mailto:${CONTACT_EMAIL}?subject=Portfolio%20%E2%80%94%20`}
              className="mail-btn"
              onClick={(e) => e.stopPropagation()}>
              
              <span>Envoyer un mail</span>
              <span className="arr">↗</span>
            </a>
          </div>
        </button>

        <div className="contact-chips">
          <div className="chip">
            <span className="k">Basé à</span>
            <span className="v">Nantes · Saint-Herblain</span>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="left">
          <img src="assets/logo.png" alt="" />
          <span>© 2026 Jules Le Gars · Portfolio</span>
        </div>
        <div>Cycle Ingénieur ESB · Conception Bois</div>
      </div>
    </footer>);

}

Object.assign(window, {
  GridRules, SectionMeta, Header, ScrollNext, Carousel, BuildingSketch, Footer
});
