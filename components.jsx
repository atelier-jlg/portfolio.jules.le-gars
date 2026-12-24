/* === Composants partagés ============================================ */
const { useState, useEffect, useRef, useCallback } = React;
if (typeof pdfjsLib !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js';
}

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

/* ——— Card PDF thumb (lazy — charge seulement quand visible) ————————— */
function CardPDFThumb({ src }) {
  const canvasRef = useRef(null);
  const wrapRef   = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [active, setActive] = useState(false);

  /* IntersectionObserver : ne déclenche le rendu qu'à l'approche du viewport */
  useEffect(() => {
    if (!wrapRef.current) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setActive(true); obs.disconnect(); } },
      { rootMargin: '300px' }
    );
    obs.observe(wrapRef.current);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!active || !src || typeof pdfjsLib === 'undefined') return;
    let cancelled = false;
    pdfjsLib.getDocument(src).promise
      .then(pdf => pdf.getPage(1))
      .then(page => {
        if (cancelled) return;
        const w   = wrapRef.current ? wrapRef.current.clientWidth : 240;
        const vp0 = page.getViewport({ scale: 1 });
        const vp  = page.getViewport({ scale: w / vp0.width });
        const canvas = canvasRef.current;
        if (!canvas) return;
        canvas.width  = vp.width;
        canvas.height = vp.height;
        return page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
      })
      .then(() => { if (!cancelled) setLoaded(true); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [active, src]);

  return (
    <div ref={wrapRef} style={{ position: 'absolute', inset: 0 }}>
      <canvas ref={canvasRef} className={`card-pdf-canvas${loaded ? ' loaded' : ''}`} />
    </div>);
}

/* ——— SAÉ Card (réduit) ————————————————————————————————————————— */
function SAECard({ sae, onOpen }) {
  const firstPdf = sae.livrables.find(l => l.path && l.ext === 'PDF');
  return (
    <article className="sae-card" onClick={() => onOpen(sae)}>
      <div className="num">
        <span className="sem">S{sae.sem}</span>SAÉ {sae.num}
      </div>
      <h3>{sae.title}</h3>
      <p className="blurb">{sae.short}</p>
      <div className="preview">
        {firstPdf && <CardPDFThumb src={firstPdf.path} />}
        <span className="label">Aperçu — {sae.previewLabels[0]}</span>
      </div>
      <div className="more">Voir plus</div>
    </article>);

}

function PDFThumb({ src, label }) {
  const canvasRef = useRef(null);
  const wrapRef  = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [error,  setError]  = useState(false);

  useEffect(() => {
    if (!src || typeof pdfjsLib === 'undefined') { setError(true); return; }
    let cancelled = false;

    pdfjsLib.getDocument(src).promise
      .then(pdf => pdf.getPage(1))
      .then(page => {
        if (cancelled) return;
        /* Scale pour remplir exactement la largeur du conteneur */
        const w   = wrapRef.current ? wrapRef.current.clientWidth : 280;
        const vp0 = page.getViewport({ scale: 1 });
        const vp  = page.getViewport({ scale: w / vp0.width });
        const canvas = canvasRef.current;
        if (!canvas) return;
        canvas.width  = vp.width;
        canvas.height = vp.height;
        return page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
      })
      .then(() => { if (!cancelled) setLoaded(true); })
      .catch(() => { if (!cancelled) setError(true); });

    return () => { cancelled = true; };
  }, [src]);

  return (
    <div className="preview-tile">
      <div className="preview-canvas-wrap" ref={wrapRef}>
        {error
          ? <span className="preview-na">Aperçu indisponible</span>
          : <canvas ref={canvasRef} className={loaded ? 'loaded' : ''} />}
      </div>
      <span className="label">{label}</span>
    </div>);
}

/* ——— SAÉ Modal (développé) ——————————————————————————————————————— */
function SAEModal({ sae, onClose }) {
  // Esc to close
  useEffect(() => {
    if (!sae) return;
    const onKey = (e) => {if (e.key === 'Escape') onClose();};
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [sae, onClose]);

  return (
    <>
      <div className={`modal-backdrop ${sae ? 'open' : ''}`} onClick={onClose} />
      <div className={`modal ${sae ? 'open' : ''}`} aria-hidden={!sae}>
        {sae &&
        <>
            <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
            <div className="modal-body">
              <div className="modal-num">
                <span className="sem">Semestre {sae.sem}</span>
                <span className="sep" />
                <span>SAÉ {sae.num}</span>
              </div>
              <h2>{sae.title}</h2>
              <p className="modal-intro">{sae.intro}</p>

              {/* Compétences */}
              <div className="modal-section">
                <h3>Compétences travaillées</h3>
                <div className="skills-table">
                  <div className="row head">
                    <span>Code</span>
                    <span>Compétence</span>
                    <span style={{ textAlign: 'right' }}>Auto-évaluation</span>
                  </div>
                  {sae.competences.map((c) =>
                <div className="row" key={c.code}>
                      <span className="code">{c.code}</span>
                      <span className="name">{COMPETENCES_LIB[c.code]}</span>
                      <span className="level">
                        {[1, 2, 3].map((n) =>
                    <span key={n} className={`pip ${n <= c.level ? 'on' : ''}`} />
                    )}
                      </span>
                    </div>
                )}
                </div>
              </div>

              {/* Livrables */}
              <div className="modal-section">
                <h3>Livrables · téléchargeables</h3>
                <div className="deliverables">
                  {sae.livrables.map((l, i) =>
                <a key={i}
                   className={`deliverable${l.path ? '' : ' deliverable-na'}`}
                   href={l.path || '#'}
                   target={l.path ? '_blank' : undefined}
                   rel={l.path ? 'noopener noreferrer' : undefined}
                   onClick={!l.path ? (e) => e.preventDefault() : undefined}>
                      <div className="meta">
                        <span className="name">{l.name}</span>
                        <span className="ext">{l.ext}</span>
                      </div>
                      <span className="dl">↓</span>
                    </a>
                )}
                </div>
              </div>

              {/* Aperçus */}
              <div className="modal-section">
                <h3>Aperçus des livrables</h3>
                <div className="previews">
                  {sae.livrables.filter(l => l.path && l.ext === 'PDF').length > 0
                    ? sae.livrables.filter(l => l.path && l.ext === 'PDF').map((l, i) =>
                      <PDFThumb key={i} src={l.path} label={l.name} />)
                    : <p style={{ color: 'var(--ink-mute)', fontSize: 'var(--step-0)' }}>
                        Aucun aperçu disponible.
                    </p>
                }
            </div>
          </div>

              {/* Bilan */}
              <div className="modal-section">
                <h3>Bilan de la SAÉ</h3>
                <div className="bilan">
                  <h4>« {sae.bilan.split('.')[0]}. »</h4>
                  <div className="quote">
                    <p>{sae.bilan}</p>
                    <p>Mise en lien avec les matières du BUT Génie Civil : étude technique, matériaux, mécanique des structures, organisation de chantier.</p>
                  </div>
                </div>
              </div>

              <button className="btn" onClick={onClose} style={{ marginTop: 24 }}>
                <span>← Voir moins</span>
              </button>
            </div>
          </>
        }
      </div>
    </>);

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
      <SectionMeta num="05" label="Contact — discutons" />
      <div className="footer-mark" aria-hidden="true">JLG</div>

      <div className="footer-body">
        <div className="footer-eyebrow">
          <span className="rule" />
          <span>Disponible pour</span>
        </div>
        <div className="availability-tags">
          <span>Alternance</span>
          <span>Bureau d'études structure</span>
          <span>Conception bois</span>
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
            <span className="v">Saint-Nazaire · Vertou</span>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="left">
          <img src="assets/logo.png" alt="" />
          <span>© 2026 Jules Le Gars · Portfolio</span>
        </div>
        <div>BUT GCCD → Cycle Ingénieur ESB · Conception Bois</div>
      </div>
    </footer>);

}

Object.assign(window, {
  GridRules, SectionMeta, Header, ScrollNext, Carousel, CardPDFThumb, SAECard, SAEModal, Footer
});
