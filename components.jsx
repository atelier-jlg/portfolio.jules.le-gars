/* === Composants partagés ============================================ */
const { useState, useEffect, useRef, useCallback } = React;

/* --- Filets de grille architecturale --- */
function GridRules({ cols = 12 }) {
  return (
    <div className="grid-rules" aria-hidden>
      {Array.from({ length: cols }).map((_, i) => <span key={i} />)}
    </div>);

}

/* --- Header --- */
/* Petite tige sous le nom : elle pousse avec la lecture de la page et fleurit à la fin */
const TWIG_LEAVES = [ // position sur la tige, x, y, angle
  [0.10, 13, 7.6, -48], [0.24, 30, 7.2, 42], [0.42, 52, 8.4, -44], [0.58, 71, 7.6, 40], [0.75, 91, 6, -46],
];
function NameTwig() {
  const ref = useRef(null);
  useEffect(() => {
    const svg = ref.current;
    const update = () => {
      const room = document.documentElement.scrollHeight - window.innerHeight;
      const read = room > 0 ? Math.min(1, window.scrollY / room) : 0;
      const grown = 0.34 + 0.66 * read; // jamais nue, même en haut de page
      svg.style.setProperty('--grown', grown.toFixed(3));
      svg.querySelectorAll('[data-at]').forEach((el) => el.classList.toggle('open', grown >= Number(el.dataset.at)));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => { window.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, []);
  return (
    <svg ref={ref} className="name-twig" viewBox="0 0 124 16" aria-hidden="true">
      <path className="twig" pathLength="1" d="M1 9C18 5 32 7 46 8.5S78 8 92 6S108 6 114 7" />
      {TWIG_LEAVES.map(([at, x, y, a]) => (
        <g key={at} transform={`translate(${x} ${y}) rotate(${a})`}>
          <path className="twig-part twig-leaf" data-at={at} d="M0 0C2 -3.4 6.5 -3.4 10 0C6.5 3.4 2 3.4 0 0Z" />
        </g>
      ))}
      <g transform="translate(115 7)">
        <g className="twig-part twig-flower" data-at="0.985">
          <circle cx="-2" cy="0" r="2.8" /><circle cx="2.4" cy="0.4" r="2.6" />
          <circle cx="0.4" cy="3.6" r="2.3" /><circle cx="0.8" cy="6.8" r="1.5" />
        </g>
      </g>
    </svg>
  );
}

function Header({ activeId, onNavClick, dark, onToggleDark }) {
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
        <img src="assets/logo.png" alt="" />
        <div>
          <div className="name">Jules Le Gars</div>
          <NameTwig />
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
        <button type="button" className="theme-toggle" onClick={onToggleDark}
                aria-label={dark ? 'Passer en mode jour' : 'Passer en mode nuit'}>
          {dark ? 'Jour' : 'Nuit'}
        </button>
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

/* --- Scroll-next button --- */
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

/* --- Carousel --- */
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
            <div className="caption">{p.caption}</div>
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

/* --- Dessin d'un bâtiment en chantier (en attendant des photos) --- */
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

/* --- Footer / Contact --- */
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
      <div className="footer-mark" aria-hidden="true">JLG</div>

      <div className="footer-body">
        <div className="footer-eyebrow">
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
              href={`mailto:${CONTACT_EMAIL}?subject=Portfolio%20%3A%20`}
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
        <a className="footer-link" href="https://www.linkedin.com/in/legarsjules/"
           target="_blank" rel="noopener noreferrer" aria-label="LinkedIn (nouvel onglet)">
          LinkedIn <span aria-hidden="true">↗</span>
        </a>
      </div>
    </footer>);

}

Object.assign(window, {
  GridRules, Header, ScrollNext, Carousel, BuildingSketch, Footer
});
