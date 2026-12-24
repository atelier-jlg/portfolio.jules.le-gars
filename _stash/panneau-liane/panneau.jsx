/* ============================================================
   Panneau de réglage de la liane (archivé)
   Pour le rebrancher, voir LISEZMOI.md dans ce dossier.
   ============================================================ */
const BREEZE = [
  { key: 'grow',      label: 'Pousse, vitesse', min: 20, max: 1000, def: 100 },
  { key: 'flowers',   label: 'Fleurs, nombre de grappes', max: 12, step: 1, unit: '', def: VINE_INFO.flowers },
  { key: 'flower',    label: 'Fleurs, taille', min: 40, max: 200, def: 100 },
  { key: 'sway',      label: 'Balancement des brins, force', max: 800, def: 100 },
  { key: 'swaySpeed', label: 'Balancement des brins, vitesse', min: 20, max: 500, def: 100 },
  { key: 'leaf',      label: 'Frémissement des feuilles, force', max: 800, def: 100 },
  { key: 'leafSpeed', label: 'Frémissement des feuilles, vitesse', min: 20, max: 500, def: 100 },
  { key: 'gust',      label: "Rafales d'ensemble, force", max: 400, def: 100 },
  { key: 'gustSpeed', label: "Rafales d'ensemble, vitesse", min: 20, max: 500, def: 100 },
];
const growTime = (percent) => { // durée totale de la pousse
  const s = Math.round((VINE_INFO.duration * 100) / percent);
  return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min${s % 60 ? ` ${String(s % 60).padStart(2, '0')}` : ''}`;
};
const BREEZE_KEY = 'jlg-brise-5';
const BREEZE_DEFAULTS = Object.fromEntries(BREEZE.map((b) => [b.key, b.def]));

function VineDebug({ svgRef, plant, jump, speedRef }) {
  const [v, setV] = React.useState(() => {
    try { return { ...BREEZE_DEFAULTS, ...JSON.parse(sessionStorage.getItem(BREEZE_KEY)) }; }
    catch (_) { return BREEZE_DEFAULTS; }
  });
  const [copied, setCopied] = React.useState(false);
  const summary = BREEZE.map((b) => `${b.label} : ${v[b.key]}${b.unit ?? ' %'}${b.key === 'grow' ? ` (${growTime(v.grow)})` : ''}`).join('\n');

  React.useEffect(() => {
    const svg = svgRef.current;
    speedRef.current = v.grow / 100;
    svg.style.setProperty('--pace', Math.max(0.1, Math.min(2, 100 / v.grow))); // les feuilles suivent le rythme
    svg.querySelectorAll('.vine-flower').forEach((el) => { el.style.display = Number(el.dataset.n) < v.flowers ? '' : 'none'; });
    ['sway', 'leaf', 'gust', 'flower'].forEach((k) => svg.style.setProperty(`--${k}`, v[k] / 100));
    /* La vitesse passe par playbackRate : aucun à-coup pendant le réglage.
       Répété, car de nouvelles feuilles s'ouvrent pendant la pousse. */
    const rates = { 'vine-sway': v.swaySpeed, 'vine-flutter': v.leafSpeed, 'vine-gust': v.gustSpeed };
    const apply = () => svg.getAnimations({ subtree: true }).forEach((a) => {
      const rate = rates[a.animationName] / 100;
      if (rate && a.playbackRate !== rate) a.playbackRate = rate;
    });
    apply();
    const timer = setInterval(apply, 500);
    try { sessionStorage.setItem(BREEZE_KEY, JSON.stringify(v)); } catch (_) {}
    return () => clearInterval(timer);
  }, [v, plant]);

  const copy = async () => {
    try { await navigator.clipboard.writeText(summary); }
    catch (_) { // presse-papiers bloqué, par exemple dans un aperçu intégré
      const ta = document.createElement('textarea');
      ta.value = summary;
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      if (!ok) return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="vine-debug">
      <div className="vine-debug-row">
        <button type="button" onClick={() => jump(0, false)}>Remettre la liane au début</button>
        <button type="button" onClick={() => jump(VINE_INFO.half, true)}>Liane à la moitié</button>
        <button type="button" onClick={() => jump(VINE_INFO.duration, false)}>Mettre la liane au complet</button>
        <button type="button" onClick={() => jump(VINE_INFO.end, false)}>Liane en fleurs</button>
      </div>
      <details>
        <summary>Régler le mouvement</summary>
        <div className="vine-debug-sliders">
          {BREEZE.map((b) => (
            <label key={b.key}>
              <span>{b.label}</span>
              <output>{v[b.key]}{b.unit ?? ' %'}{b.key === 'grow' && ` · ${growTime(v.grow)}`}</output>
              <input type="range" min={b.min || 0} max={b.max} step={b.step || 10} value={v[b.key]}
                     onChange={(e) => { const n = Number(e.target.value); setV((o) => ({ ...o, [b.key]: n })); }} />
            </label>
          ))}
        </div>
        <div className="vine-debug-row">
          <button type="button" onClick={() => setV(BREEZE_DEFAULTS)}>Réglages actuels du site</button>
          <button type="button" onClick={copy}>{copied ? 'Copié' : 'Copier mes réglages'}</button>
        </div>
      </details>
    </div>
  );
}

Object.assign(window, { VineDebug });
