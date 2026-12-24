/* === Lianes ============================================================
   Une souche s'accroche sous « Contact ». Plusieurs brins en partent,
   rejoignent le bord droit en s'entremêlant, puis descendent à mesure que
   le temps passe. La pousse reprend où elle en était pendant la visite.
   ==================================================================== */
const VINE_DURATION = 90;      // secondes pour une pousse complète
const VINE_KEY = 'jlg-liane';
const VINE_LEAF_GAP = 0.8;     // écart entre feuilles, en tailles de feuille (plus petit = plus dense)

/* Brins. offset : départ autour de la souche, en px.
   delay : part de la pousse totale avant que le brin démarre. */
const VINE_STRANDS = [
  { offset: 0,  phase: 0.0, amp: 1.0, wave: 1.00, reach: 1.00, delay: 0.03, tone: 0, trunk: 8 },
  { offset: 6,  phase: 2.1, amp: 1.3, wave: 0.78, reach: 0.97, delay: 0.05, tone: 1, trunk: 6 },
  { offset: -5, phase: 4.0, amp: 0.8, wave: 1.25, reach: 0.86, delay: 0.10, tone: 2, trunk: 5 },
  { offset: 10, phase: 5.3, amp: 1.5, wave: 0.62, reach: 0.70, delay: 0.18, tone: 1, trunk: 4 },
  { offset: -9, phase: 1.2, amp: 1.2, wave: 0.90, reach: 0.48, delay: 0.26, tone: 2, trunk: 4 },
];

/* Racines : longueur vers la gauche (négatif) ou la droite, retombée, épaisseur */
const VINE_ROOTS = [
  [-92, 5, 10], [-66, 15, 8], [-42, 28, 7], [-20, 36, 6],
  [8, 33, 6], [28, 25, 6], [48, 8, 7],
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
function growLeaves(d, size, seed, bare = 0) {
  const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  probe.setAttribute('d', d);
  const total = probe.getTotalLength();
  const leaves = [];
  let side = 1, n = seed;
  for (let l = bare + size * 0.6; l < total; l += size * VINE_LEAF_GAP * (0.7 + 0.6 * vary(n))) {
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

/* Forme qui s'affine de w0 à w1 le long d'un tracé (racine, tronc) */
function taper(d, w0, w1, maxLength = Infinity) {
  const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  probe.setAttribute('d', d);
  const total = Math.min(maxLength, probe.getTotalLength());
  const left = [], right = [], n = 16;
  for (let i = 0; i <= n; i++) {
    const l = (total * i) / n;
    const p = probe.getPointAtLength(l), q = probe.getPointAtLength(l + 0.5);
    const a = Math.atan2(q.y - p.y, q.x - p.x) + Math.PI / 2;
    const w = (w0 + (w1 - w0) * Math.pow(i / n, 0.7)) / 2;
    left.push([p.x + Math.cos(a) * w, p.y + Math.sin(a) * w]);
    right.unshift([p.x - Math.cos(a) * w, p.y - Math.sin(a) * w]);
  }
  return 'M' + [...left, ...right].map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L') + 'Z';
}

function buildVines() {
  const w = document.documentElement.clientWidth;
  const h = window.innerHeight;
  const header = document.querySelector('.header');
  const top = header.getBoundingClientRect().bottom - 1;
  const gutter = parseFloat(getComputedStyle(header).paddingRight); // marge libre de la page
  const inset = gutter * 0.32, amp = gutter * 0.14, size = gutter * 0.3;
  const small = w < 700;
  const k = small ? 0.6 : 1;

  /* La souche se place sous « Contact », ou sous le bouton Menu sur petit écran */
  const anchor = [document.querySelector('.nav a:last-child'), document.querySelector('.nav-toggle')]
    .map((el) => el.getBoundingClientRect()).find((r) => r.width > 0);
  const base = { x: anchor.left + anchor.width / 2, y: top };
  const edge = w - inset;

  const vines = [], trunks = [];
  (small ? VINE_STRANDS.slice(0, 4) : VINE_STRANDS).forEach((s, n) => {
    const start = base.x + s.offset * k;
    const pts = [[start, top]];
    const flat = Math.max(2, Math.round((edge - start) / 38));
    for (let i = 1; i < flat; i++) {
      const x = start + ((edge - start) * i) / flat;
      pts.push([x, top + 7 * k + amp * (1 + Math.sin(x / 24 + s.phase))]);
    }
    const end = top + (h - top) * s.reach - 10;
    const steps = Math.max(3, Math.round((end - top) / 38));
    for (let i = 0; i <= steps; i++) {
      const y = top + 26 * k + ((end - top - 26 * k) * i) / steps;
      pts.push([edge + amp * s.amp * Math.sin((y / 48) * s.wave + s.phase), y]);
    }
    const d = smoothPath(pts);
    vines.push({ d, tone: s.tone, delay: s.delay, leaves: growLeaves(d, size, n * 100, (26 + 9 * n) * k) });
    trunks.push(taper(d, s.trunk * k, 1.4, (edge - start) * 1.5));
  });

  const roots = VINE_ROOTS.map(([dx, dy, width], n) => {
    const x = dx * k, y = dy * k;
    const d = smoothPath([
      [base.x + x * 0.08, top + 1],
      [base.x + x * 0.4, top + y * 0.3 + 2 * vary(n)],
      [base.x + x * 0.72, top + y * 0.55 + 3 * vary(n + 5)],
      [base.x + x, top + y],
    ]);
    return taper(d, width * k, 0.6);
  });
  /* Petites radicelles */
  VINE_ROOTS.forEach(([dx, dy], n) => {
    const x = dx * k, y = dy * k, dir = Math.sign(dx);
    const from = [base.x + x * 0.55, top + y * 0.42 + 2];
    roots.push(taper(smoothPath([from, [from[0] + dir * 6 * k, from[1] + 6 * k], [from[0] + dir * (5 + 6 * vary(n)) * k, from[1] + (12 + 7 * vary(n + 2)) * k]]), 2 * k, 0.4));
  });

  const r = 21 * k;
  const stump = `M${base.x - r} ${top - 1}C${base.x - r * 0.9} ${top + r * 0.75} ${base.x - r * 0.3} ${top + r * 0.8} ${base.x} ${top + r * 0.7}`
    + `C${base.x + r * 0.4} ${top + r * 0.95} ${base.x + r} ${top + r * 0.6} ${base.x + r * 1.1} ${top - 1}Z`;
  const grain = [-0.5, -0.1, 0.35, 0.7].map((g) =>
    `M${base.x + r * g} ${top + 1}q${r * 0.12} ${r * 0.25} ${-r * 0.06} ${r * 0.5}`).join('');

  return { vines, base, wood: [...roots, ...trunks, stump], grain };
}

function Vine() {
  const [plant, setPlant] = React.useState(null);
  const svgRef = React.useRef(null);

  /* Recalcule les tracés quand la fenêtre change */
  React.useEffect(() => {
    let timer;
    const build = () => setPlant(buildVines());
    const onResize = () => { clearTimeout(timer); timer = setTimeout(build, 150); };
    build();
    window.addEventListener('resize', onResize);
    return () => { clearTimeout(timer); window.removeEventListener('resize', onResize); };
  }, []);

  React.useEffect(() => {
    if (!plant) return;
    const vines = plant.vines;
    const root = svgRef.current.querySelector('.vine-root');
    const groups = [...svgRef.current.querySelectorAll('.vine-strand')].map((g, i) => ({
      stem: g.querySelector('.vine-stem'),
      leaves: [...g.querySelectorAll('.vine-leaf')],
      at: vines[i].leaves.map((l) => l.at),
      delay: vines[i].delay,
      opened: 0,
    }));
    const draw = (t) => {
      const p = Math.min(1, t / VINE_DURATION);
      if (t > 0.3) root.classList.add('open'); // la souche sort en premier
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
  }, [plant]);

  return (
    <svg className="vine" ref={svgRef} aria-hidden="true">
      {plant && (
        <g className="vine-root" style={{ transformOrigin: `${plant.base.x}px ${plant.base.y}px` }}>
          {plant.wood.map((d, i) => <path key={i} className="wood" d={d} />)}
          <path className="grain" d={plant.grain} />
        </g>
      )}
      {plant && plant.vines.map((v, i) => (
        <g key={i} className={`vine-strand vine-tone-${v.tone}`}>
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
