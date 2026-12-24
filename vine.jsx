/* === Lianes ============================================================
   Plusieurs brins partent de la barre de navigation, rejoignent les bords
   de l'écran en s'entremêlant, puis descendent à mesure que le temps passe.
   La pousse reprend où elle en était pendant toute la visite.
   ==================================================================== */
const VINE_DURATION = 90;      // secondes pour une pousse complète
const VINE_KEY = 'jlg-liane';
const VINE_LEAF_GAP = 0.8;     // écart entre feuilles, en tailles de feuille (plus petit = plus dense)

/* Brins de chaque côté. from : départ sur le menu (0 = bord, 1 = centre).
   delay : part de la pousse totale avant que le brin démarre. */
const VINE_STRANDS = [
  { from: 0.95, phase: 0.0, amp: 1.0, wave: 1.00, reach: 1.00, delay: 0.00, tone: 0 },
  { from: 0.55, phase: 2.1, amp: 1.3, wave: 0.78, reach: 0.96, delay: 0.05, tone: 1 },
  { from: 0.25, phase: 4.0, amp: 0.8, wave: 1.25, reach: 0.82, delay: 0.12, tone: 2 },
  { from: 0.12, phase: 5.3, amp: 1.5, wave: 0.62, reach: 0.60, delay: 0.22, tone: 1 },
];

/* Variation stable d'un rang à l'autre (pas de hasard au redimensionnement) */
const vary = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

/* Courbe souple passant par tous les points */
function smoothPath(pts) {
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i - 1] || pts[i], b = pts[i], c = pts[i + 1], e = pts[i + 2] || c;
    d += 'C' + [
      b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6,
      c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1],
    ].map((v) => v.toFixed(1)).join(' ');
  }
  return d;
}

/* Mesure un tracé et y répartit les feuilles, en alternant les côtés */
function growLeaves(d, size, seed) {
  const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  probe.setAttribute('d', d);
  const total = probe.getTotalLength();
  const leaves = [];
  let side = 1, n = seed;
  for (let l = size * 0.6; l < total; l += size * VINE_LEAF_GAP * (0.7 + 0.6 * vary(n))) {
    n += 1;
    const p = probe.getPointAtLength(l), q = probe.getPointAtLength(l + 1);
    const angle = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
    leaves.push({
      x: p.x, y: p.y, at: l / total,
      s: size * (0.6 + 0.5 * vary(n + 0.3)),
      r: angle + side * (32 + 42 * vary(n + 0.7)),
    });
    side = -side;
  }
  return leaves;
}

function buildVines() {
  const w = document.documentElement.clientWidth;
  const h = window.innerHeight;
  const header = document.querySelector('.header');
  const top = header.getBoundingClientRect().bottom - 1;
  const gutter = parseFloat(getComputedStyle(header).paddingLeft); // marge libre de la page
  const inset = gutter * 0.3, amp = gutter * 0.14, size = gutter * 0.3;
  const strands = w < 700 ? VINE_STRANDS.slice(0, 3) : VINE_STRANDS;
  const vines = [];

  [0, 1].forEach((right) => {
    const px = (x) => (right ? w - x : x);
    strands.forEach((s, k) => {
      const seed = right * 500 + k * 100;
      const start = (w / 2) * s.from;
      const pts = [];
      const flat = Math.max(1, Math.round((start - inset) / 55));
      for (let i = 0; i < flat; i++) {
        const x = start + ((inset - start) * i) / flat;
        pts.push([px(x), top + 3 + amp * 0.7 * (1 + Math.sin(x / 34 + s.phase))]);
      }
      const end = top + (h - top) * s.reach - 10;
      const steps = Math.max(3, Math.round((end - top) / 38));
      for (let i = 0; i <= steps; i++) {
        const y = top + 20 + ((end - top - 20) * i) / steps;
        pts.push([px(inset + amp * s.amp * Math.sin((y / 48) * s.wave + s.phase + right)), y]);
      }
      const d = smoothPath(pts);
      vines.push({ d, tone: s.tone, delay: s.delay, leaves: growLeaves(d, size, seed) });
    });

    /* Petites retombées sous le menu */
    const drops = Math.round(w / 2 / 95);
    for (let i = 1; i < drops; i++) {
      const n = right * 50 + i;
      const x = px((w / 2) * ((i + 0.6 * vary(n)) / drops));
      const len = 16 + 20 * vary(n + 0.5);
      const sway = 5 * (vary(n + 0.2) - 0.5);
      const d = smoothPath([[x, top + 2], [x + sway, top + len / 2], [x - sway, top + len]]);
      vines.push({ d, tone: i % 3, delay: 0.25 + 0.5 * vary(n + 0.9), leaves: growLeaves(d, size * 0.7, n * 7) });
    }
  });
  return vines;
}

function Vine() {
  const [vines, setVines] = React.useState([]);
  const svgRef = React.useRef(null);

  /* Recalcule les tracés quand la fenêtre change */
  React.useEffect(() => {
    let timer;
    const build = () => setVines(buildVines());
    const onResize = () => { clearTimeout(timer); timer = setTimeout(build, 150); };
    build();
    window.addEventListener('resize', onResize);
    return () => { clearTimeout(timer); window.removeEventListener('resize', onResize); };
  }, []);

  React.useEffect(() => {
    if (!vines.length) return;
    const groups = [...svgRef.current.children].map((g, i) => ({
      stem: g.querySelector('.vine-stem'),
      leaves: [...g.querySelectorAll('.vine-leaf')],
      at: vines[i].leaves.map((l) => l.at),
      delay: vines[i].delay,
      opened: 0,
    }));
    const draw = (t) => {
      const p = Math.min(1, t / VINE_DURATION);
      groups.forEach((g) => {
        const local = Math.max(0, (p - g.delay) / (1 - g.delay));
        const grown = 1 - Math.pow(1 - local, 1.6); // départ vif, fin lente
        g.stem.style.strokeDashoffset = 1 - grown;
        g.stem.style.visibility = grown > 0 ? 'visible' : 'hidden';
        while (g.opened < g.at.length && g.at[g.opened] <= grown) {
          g.leaves[g.opened].classList.add('open');
          g.opened += 1;
        }
      });
    };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      draw(VINE_DURATION);
      return;
    }
    let elapsed = 0;
    try { elapsed = Number(sessionStorage.getItem(VINE_KEY)) || 0; } catch (_) {}
    let last = performance.now(), saved = elapsed, frame;
    const tick = (now) => {
      elapsed += Math.min(0.1, Math.max(0, now - last) / 1000); // en pause si l'onglet est masqué
      last = now;
      draw(elapsed);
      if (elapsed - saved > 1) {
        saved = elapsed;
        try { sessionStorage.setItem(VINE_KEY, elapsed.toFixed(1)); } catch (_) {}
      }
      if (elapsed < VINE_DURATION) frame = requestAnimationFrame(tick);
    };
    draw(elapsed);
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [vines]);

  return (
    <svg className="vine" ref={svgRef} aria-hidden="true">
      {vines.map((v, i) => (
        <g key={i} className={`vine-tone-${v.tone}`}>
          <path className="vine-stem" d={v.d} pathLength="1" />
          {v.leaves.map((l, j) => (
            <g key={j} transform={`translate(${l.x.toFixed(1)} ${l.y.toFixed(1)}) rotate(${l.r.toFixed(0)}) scale(${(l.s / 20).toFixed(2)})`}>
              <g className="vine-leaf">
                <path className="blade" d="M0 0C4 -8 13 -8 20 0C13 8 4 8 0 0Z" />
                <path className="vein" d="M2 0H15" />
              </g>
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}

Object.assign(window, { Vine });
