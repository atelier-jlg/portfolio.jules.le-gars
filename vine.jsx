/* === Lianes ============================================================
   Des racines fixes s'agrippent à la barre, à droite de « Contact ». Plusieurs brins en partent,
   rejoignent le bord droit en s'entremêlant, puis descendent à mesure que
   le temps passe. La pousse repart de zéro à chaque chargement.
   ==================================================================== */
const VINE_DURATION = 100;     // secondes pour une pousse complète
const VINE_HALF = VINE_DURATION * (1 - Math.pow(0.5, 1 / 1.6)); // instant où le brin principal est à mi-longueur
const VINE_LEAF_GAP = 1.05;    // écart entre feuilles, en longueurs de feuille (plus petit = plus dense)

/* Brins. offset : départ autour du pied, en px.
   delay : part de la pousse totale avant que le brin démarre. */
const VINE_STRANDS = [
  { offset: 0,  reach: 1.00, delay: 0.00, tone: 0, trunk: 5 },
  { offset: 6,  reach: 0.97, delay: 0.03, tone: 1, trunk: 4 },
  { offset: -5, reach: 0.86, delay: 0.10, tone: 2, trunk: 3 },
  { offset: 10, reach: 0.70, delay: 0.18, tone: 1, trunk: 2.5 },
  { offset: -9, reach: 0.48, delay: 0.26, tone: 2, trunk: 2.5 },
];

/* Racines couchées le long de la barre : longueur (négatif = vers la gauche),
   décalage vertical au bout, épaisseur au départ */
const VINE_ROOTS = [
  [-104, 3, 4], [-78, -5, 3], [-56, 9, 3], [-30, 15, 2.4], [26, -4, 2.4],
];

/* Variation fixe d'un rang à l'autre : les racines gardent toujours la même forme */
const vary = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

/* Hasard des lianes : nouveau tracé à chaque chargement, conservé au redimensionnement */
const VINE_SEED = Math.random() * 1000;
const rand = (n) => vary(n + VINE_SEED);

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

/* Feuille de glycine : une tige arquée, des folioles pointues par paires et une au bout.
   Dessinée le long de x, sur 100 unités. */
function wisteriaLeaf({ pairs, bend, len, wide, open, tip, stagger }) {
  const f = (n) => n.toFixed(1);
  const stem = 70;
  const at = (t) => [stem * t, bend * t * t];
  const slope = (t) => Math.atan2(2 * bend * t, stem);
  const ranks = []; // une paire de folioles par rang, de la base vers le bout
  const leaflet = (t, turn, len, wide, rank) => {
    const [x0, y0] = at(t), a = slope(t) + turn;
    const x = x0 - rank.x, y = y0 - rank.y; // repère local : la foliole grandit depuis la tige
    const p = (u, v) => `${f(x + len * (u * Math.cos(a) - v * Math.sin(a)))} ${f(y + len * (u * Math.sin(a) + v * Math.cos(a)))}`;
    rank.blades += `M${p(0.03, 0)}C${p(0.2, -wide)} ${p(0.58, -wide)} ${p(1, 0)}C${p(0.58, wide)} ${p(0.2, wide)} ${p(0.03, 0)}Z`;
    rank.veins += `M${p(0.1, 0)}L${p(0.8, 0)}`;
  };
  const newRank = (t) => {
    const [x, y] = at(t);
    ranks.push({ x, y, blades: '', veins: '' });
    return ranks[ranks.length - 1];
  };
  for (let i = 0; i < pairs; i++) {
    const u = i / (pairs - 1), t = 0.24 + 0.62 * u;
    const size = len * (0.8 + 0.25 * Math.sin(Math.PI * (0.25 + 0.6 * u))); // plus longues au milieu
    const turn = open * (1 - 0.34 * u);                                     // plus fermées vers le bout
    const rank = newRank(t);
    leaflet(t, -turn, size, wide, rank);
    leaflet(t + stagger, turn, size * 0.95, wide, rank);
  }
  leaflet(1, 0, tip, wide, newRank(1));
  return { stem: `M0 0Q${f(stem / 2)} 0 ${stem} ${f(bend)}`, ranks };
}
/* Quatre modèles, répartis au hasard */
const LEAVES = [
  wisteriaLeaf({ pairs: 4, bend: 18, len: 40, wide: 0.26, open: 1.12, tip: 36, stagger: 0.03 }), // classique, bien arquée
  wisteriaLeaf({ pairs: 3, bend: 10, len: 47, wide: 0.31, open: 1.05, tip: 44, stagger: 0.02 }), // large, folioles rondes
  wisteriaLeaf({ pairs: 5, bend: 24, len: 34, wide: 0.21, open: 1.2,  tip: 30, stagger: 0.02 }), // fine et élancée
  wisteriaLeaf({ pairs: 3, bend: 28, len: 40, wide: 0.27, open: 0.85, tip: 46, stagger: 0.13 }), // souple, folioles décalées
];

/* Couleur d'une feuille selon son âge (0 : elle s'ouvre, 1 : adulte).
   Vert tendre au départ, vert profond ensuite, avec une nuance propre à chaque feuille. */
const LEAF_STEPS = 24;
const leafColor = (age, tint) => {
  const mix = (a, b) => a + (b - a) * age;
  return `hsl(${(mix(80, 104) + tint.h).toFixed(0)} ${(mix(36, 15) + tint.s).toFixed(0)}% ${(mix(66, 37) + tint.l).toFixed(0)}%)`;
};

/* Mesure un tracé et y répartit les feuilles, qui retombent en alternant les côtés */
function growLeaves(d, size, seed, bare = 0) {
  const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  probe.setAttribute('d', d);
  const total = probe.getTotalLength();
  const leaves = [];
  let side = 1, n = seed;
  for (let l = bare + size * 0.6; l < total; l += size * VINE_LEAF_GAP * (0.7 + 0.6 * rand(n))) {
    n += 1;
    const p = probe.getPointAtLength(l);
    /* Écart à la verticale, plus faible à gauche pour ne pas gagner sur le contenu */
    const lean = side > 0 ? 8 + 20 * rand(n + 0.7) : -(20 + 45 * rand(n + 0.7));
    leaves.push({
      x: p.x, y: p.y, at: l / total,
      s: size * (0.75 + 0.35 * rand(n + 0.3)),
      r: 90 + lean,
      flip: side > 0 ? -1 : 1, // la pointe se courbe vers le bas
      shape: Math.floor(rand(n + 0.5) * LEAVES.length) % LEAVES.length,
      tint: { h: 20 * rand(n + 0.15) - 10, s: 10 * rand(n + 0.25) - 5, l: 13 * rand(n + 0.85) - 5 },
    });
    side = -side;
  }
  return leaves;
}

/* Départ en bois d'un brin : courts tronçons de plus en plus fins,
   qui apparaissent l'un après l'autre avec la pousse */
function growBark(d, width, length) {
  const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  probe.setAttribute('d', d);
  const total = probe.getTotalLength(), step = 4, bark = [];
  for (let l = 0; l < length; l += step) {
    const p = probe.getPointAtLength(l), q = probe.getPointAtLength(l + step);
    bark.push({
      d: `M${p.x.toFixed(1)} ${p.y.toFixed(1)}L${q.x.toFixed(1)} ${q.y.toFixed(1)}`,
      at: (l + step) / total,
      w: (width + (1.4 - width) * Math.pow(l / length, 0.7)).toFixed(1),
    });
  }
  return bark;
}

/* Forme qui s'affine de w0 à w1 le long d'un tracé (racine, tronc) */
function taper(d, w0, w1) {
  const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  probe.setAttribute('d', d);
  const total = probe.getTotalLength();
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

/* Grappes de fleurs, qui poussent une fois la liane complète, de haut en bas.
   Brin porteur et hauteur sur la page (0 en haut, 1 en bas), par ordre de priorité :
   avec 3 grappes, on garde les 3 premières. */
const VINE_FLOWERS = [
  { strand: 4, y: 0.30 }, { strand: 2, y: 0.59 }, { strand: 1, y: 0.86 }, { strand: 0, y: 0.73 },
  { strand: 3, y: 0.45 }, { strand: 4, y: 0.14 }, { strand: 0, y: 0.80 }, { strand: 3, y: 0.38 },
  { strand: 4, y: 0.22 }, { strand: 0, y: 0.92 }, { strand: 3, y: 0.52 }, { strand: 2, y: 0.66 },
];
const FLOWER_COUNT = 3;
const FLOWER_SPREAD = 8;        // secondes entre la première et la dernière grappe
const VINE_END = VINE_DURATION + FLOWER_SPREAD;

/* Une grappe de glycine : axe pendant de 100 unités, fleurs ouvertes en haut, boutons au bout */
function growRaceme(seed) {
  const bend = 12 * rand(seed) - 6;
  const count = 26;
  const florets = [];
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1), r = seed + i * 1.7;
    const y = 12 + 86 * t;
    const spread = 13 * Math.pow(1 - t, 0.75) + 1;
    const lane = [-1, 0.55, -0.35, 1][i % 4];
    florets.push({
      x: bend * (y / 100) ** 2 + lane * spread * (0.75 + 0.4 * rand(r)),
      y: y + 4 * rand(r + 0.3) - 2,
      s: (1 - 0.6 * t) * (0.85 + 0.3 * rand(r + 0.6)),
      a: -lane * 38 * (1 - 0.5 * t) + 16 * rand(r + 0.9) - 8,
      bud: t > 0.72,
      tone: Math.min(2, Math.floor(t * 2.2 + 0.8 * rand(r + 0.45))), // plus violettes vers le bout
      i,
    });
  }
  return { axis: `M0 0Q0 50 ${bend.toFixed(1)} 100`, florets: florets.reverse() }; // celles du haut passent devant
}

function buildVines() {
  const w = document.documentElement.clientWidth;
  const h = window.innerHeight;
  const header = document.querySelector('.header');
  const top = header.getBoundingClientRect().bottom - 1;
  const gutter = parseFloat(getComputedStyle(header).paddingRight); // marge libre de la page
  const small = w < 700;
  const inset = gutter * (small ? 0.27 : 0.33);  // ligne moyenne des lianes, depuis le bord
  const amp = gutter * (small ? 0.18 : 0.19);    // ampleur maximale des ondulations
  const size = small ? 17 : Math.min(40, 18 + gutter * 0.19); // longueur des feuilles
  const k = small ? 0.6 : 1;

  /* Le pied se place au bout de « Contact », ou du bouton Menu sur petit écran */
  const anchor = [document.querySelector('.nav a:last-child'), document.querySelector('.nav-toggle')]
    .map((el) => el.getBoundingClientRect()).find((r) => r.width > 0);
  const base = { x: anchor.right - 8 * k, y: top };
  const edge = w - inset;

  const vines = [];
  (small ? VINE_STRANDS.slice(0, 4) : VINE_STRANDS).forEach((s, n) => {
    const start = base.x + s.offset * k;
    const pts = [[start, top]];
    const flat = Math.max(2, Math.round((edge - start) / 38));
    for (let i = 1; i < flat; i++) {
      pts.push([start + ((edge - start) * i) / flat, top + (7 + 13 * rand(n * 40 + i)) * k]);
    }
    /* Descente : virages d'ampleur et d'espacement irréguliers */
    const end = top + (h - top) * s.reach - 10;
    let y = top + 28 * k, turn = rand(n * 60) < 0.5 ? -1 : 1, i = 0;
    while (y < end) {
      const r = n * 70 + i * 3;
      pts.push([edge + turn * amp * (0.3 + 0.7 * rand(r)), y]);
      if (rand(r + 1) < 0.85) turn = -turn; // parfois deux courbes du même côté
      y += Math.min(gutter, 72) * (0.8 + 1.1 * rand(r + 2));
      i += 1;
    }
    const d = smoothPath(pts);
    vines.push({
      d, tone: s.tone, delay: s.delay, flowers: [],
      leaves: growLeaves(d, size, n * 100, (26 + 9 * n) * k),
      bark: growBark(d, s.trunk * k, (edge - start) * 1.5),
    });
  });

  const roots = VINE_ROOTS.map(([dx, dy, width], n) => {
    const x = dx * k, y = dy * k;
    const pts = [[base.x + 4 * k, top + 2]];
    for (let i = 1; i <= 5; i++) {
      const f = i / 5;
      pts.push([base.x + x * f, top + 1 + y * f * f + (vary(n * 9 + i) - 0.5) * 5 * k]);
    }
    return taper(smoothPath(pts), width * k, 0.5);
  });

  /* Fleurs : accrochées aux brins, elles pendent à la verticale */
  const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  VINE_FLOWERS.forEach((spot, n) => {
    const strand = Math.min(spot.strand, vines.length - 1); // un brin de moins sur petit écran
    const vine = vines[strand];
    const at = Math.min(0.96, spot.y / VINE_STRANDS[strand].reach + 0.05 * rand(n + 700) - 0.025);
    probe.setAttribute('d', vine.d);
    const p = probe.getPointAtLength(probe.getTotalLength() * at);
    vine.flowers.push({
      x: p.x, y: p.y, n, start: VINE_DURATION + spot.y * FLOWER_SPREAD,
      s: (small ? 30 : Math.min(66, 38 + gutter * 0.22)) * (0.85 + 0.3 * rand(n + 710)),
      ...growRaceme(n * 90 + 720),
    });
  });

  return { vines, base, wood: roots };
}

/* === TEMPORAIRE : panneau de vérification, à retirer avant la mise en ligne ===
   Les valeurs retenues iront dans styles.css (section Brise). */
const BREEZE = [
  { key: 'grow',      label: 'Pousse, vitesse', min: 20, max: 1000, def: 100 },
  { key: 'flowers',   label: 'Fleurs, nombre de grappes', max: 12, step: 1, unit: '', def: FLOWER_COUNT },
  { key: 'flower',    label: 'Fleurs, taille', min: 40, max: 200, def: 100 },
  { key: 'sway',      label: 'Balancement des brins, force', max: 800, def: 100 },
  { key: 'swaySpeed', label: 'Balancement des brins, vitesse', min: 20, max: 500, def: 100 },
  { key: 'leaf',      label: 'Frémissement des feuilles, force', max: 800, def: 100 },
  { key: 'leafSpeed', label: 'Frémissement des feuilles, vitesse', min: 20, max: 500, def: 100 },
  { key: 'gust',      label: "Rafales d'ensemble, force", max: 400, def: 100 },
  { key: 'gustSpeed', label: "Rafales d'ensemble, vitesse", min: 20, max: 500, def: 100 },
];
const growTime = (percent) => { // durée totale de la pousse
  const s = Math.round((VINE_DURATION * 100) / percent);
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
        <button type="button" onClick={() => jump(VINE_HALF, true)}>Liane à la moitié</button>
        <button type="button" onClick={() => jump(VINE_DURATION, false)}>Mettre la liane au complet</button>
        <button type="button" onClick={() => jump(VINE_END, false)}>Liane en fleurs</button>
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

function Vine() {
  const [plant, setPlant] = React.useState(null);
  const svgRef = React.useRef(null);
  const elapsedRef = React.useRef(0); // conservé si la fenêtre est redimensionnée
  const pausedRef = React.useRef(false);
  const speedRef = React.useRef(1); // vitesse de pousse, réglée par le panneau
  const jumpRef = React.useRef(() => {});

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
    const groups = [...svgRef.current.querySelectorAll('.vine-strand')].map((g, i) => ({
      stem: g.querySelector('.vine-stem'),
      /* tronçons de bois et feuilles, chacun révélé quand la tige l'atteint */
      sets: [
        { els: [...g.querySelectorAll('.vine-bark')], at: vines[i].bark.map((b) => b.at), opened: 0 },
        { els: [...g.querySelectorAll('.vine-leaf')], at: vines[i].leaves.map((l) => l.at), opened: 0,
          tints: vines[i].leaves.map((l) => l.tint), steps: [] },
      ],
      flowers: [...g.querySelectorAll('.vine-flower')].map((el, j) => ({ el, start: vines[i].flowers[j].start })),
      delay: vines[i].delay,
    }));
    const draw = (t) => {
      const p = Math.min(1, t / VINE_DURATION);
      groups.forEach((g) => {
        const local = Math.max(0, (p - g.delay) / (1 - g.delay));
        const grown = 1 - Math.pow(1 - local, 1.6); // départ vif, fin lente
        g.stem.style.strokeDashoffset = 1 - grown;
        g.stem.style.visibility = grown > 0 ? 'visible' : 'hidden';
        g.flowers.forEach((fl) => fl.el.classList.toggle('open', t >= fl.start));
        g.sets.forEach((set) => {
          while (set.opened > 0 && set.at[set.opened - 1] > grown) {
            set.opened -= 1;
            set.els[set.opened].classList.remove('open');
            if (set.tints) { // prête à renaître en vert tendre
              set.steps[set.opened] = undefined;
              set.els[set.opened].style.color = leafColor(0, set.tints[set.opened]);
            }
          }
          while (set.opened < set.at.length && set.at[set.opened] <= grown) {
            set.els[set.opened].classList.add('open');
            set.opened += 1;
          }
          if (!set.tints) return;
          for (let k = 0; k < set.opened; k++) { // les feuilles foncent en vieillissant
            const step = Math.round(LEAF_STEPS * Math.min(1, (grown - set.at[k]) / 0.55));
            if (set.steps[k] === step) continue;
            set.steps[k] = step;
            set.els[k].style.color = leafColor(step / LEAF_STEPS, set.tints[k]);
          }
        });
      });
    };

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let last, frame;
    const tick = (now) => {
      elapsedRef.current += speedRef.current * Math.min(0.1, Math.max(0, now - last) / 1000); // en pause si l'onglet est masqué
      last = now;
      draw(elapsedRef.current);
      if (elapsedRef.current < VINE_END) frame = requestAnimationFrame(tick);
    };
    const run = () => {
      cancelAnimationFrame(frame);
      draw(elapsedRef.current);
      if (still || pausedRef.current) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    /* Place la pousse à un instant donné (boutons de vérification) */
    jumpRef.current = (seconds, paused) => {
      svgRef.current.style.setProperty('--rush', seconds > 0 ? 0.15 : 1); // rattrapage rapide
      elapsedRef.current = seconds;
      pausedRef.current = paused;
      run();
    };
    if (still && elapsedRef.current === 0) elapsedRef.current = VINE_END;
    run();
    /* Après un redimensionnement, referme ce qui n'est pas encore atteint */
    groups.forEach((g) => g.sets.forEach((set) => set.els.slice(set.opened).forEach((el) => el.classList.remove('open'))));
    return () => cancelAnimationFrame(frame);
  }, [plant]);

  return (
    <>
    <svg className="vine" ref={svgRef} aria-hidden="true">
      <g className="vine-gust" style={plant && { transformOrigin: `${plant.base.x}px ${plant.base.y}px` }}>
      {plant && plant.vines.map((v, i) => (
        <g key={i} className={`vine-strand vine-tone-${v.tone}`}
          style={{
            transformOrigin: `${plant.base.x}px ${plant.base.y}px`,
            animationDuration: `${4.7 + 3.3 * rand(i + 900)}s`,
            animationDelay: `${-12 * rand(i + 910)}s`,
          }}>
          <path className="vine-stem" d={v.d} pathLength="1" />
          {v.bark.map((b, j) => <path key={`b${j}`} className="vine-bark" d={b.d} strokeWidth={b.w} />)}
          {v.leaves.map((l, j) => (
            <g key={j} transform={`translate(${l.x.toFixed(1)} ${l.y.toFixed(1)}) rotate(${l.r.toFixed(0)}) scale(${(l.s / 100).toFixed(3)} ${((l.s * l.flip) / 100).toFixed(3)})`}>
              <g className="vine-leaf" style={{
                color: leafColor(0, l.tint),
                animationDuration: `${2.9 + 2.5 * rand(j + 0.4)}s`,
                animationDelay: `${-6 * rand(j + 0.8)}s`,
              }}>
                <path className="leaf-stem" d={LEAVES[l.shape].stem} pathLength="1" />
                {LEAVES[l.shape].ranks.map((r, m) => (
                  <g key={m} className="leaf-rank" style={{ '--x': `${r.x}px`, '--y': `${r.y}px`, '--i': m }}>
                    <path className="blade" d={r.blades} />
                    <path className="vein" d={r.veins} />
                  </g>
                ))}
              </g>
            </g>
          ))}
          {v.flowers.map((fl, j) => (
            <g key={`f${j}`} transform={`translate(${fl.x.toFixed(1)} ${fl.y.toFixed(1)}) scale(${(fl.s / 100).toFixed(3)})`}>
              <g className="vine-flower" data-n={fl.n} style={{ animationDuration: `${(5 + 2 * rand(j + i + 0.6)).toFixed(1)}s` }}>
                <path className="flower-axis" d={fl.axis} pathLength="1" />
                {fl.florets.map((b) => (
                  <g key={b.i} transform={`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${b.a.toFixed(0)}) scale(${b.s.toFixed(2)})`}>
                    <g className={`floret floret-${b.tone}`} style={{ '--i': b.i }}>
                      {b.bud
                        ? <path className="keel" d="M0 -5C4 -4 5 2 1 7C-3 5 -4 -3 0 -5Z" />
                        : <>
                            <path className="banner" d="M0 -8C5 -12 12 -8 11 -1C10 5 4 6 0 4C-4 6 -10 5 -11 -1C-12 -8 -5 -12 0 -8Z" />
                            <path className="spot" d="M0 -5C2.5 -4 3 0 0 3C-3 0 -2.5 -4 0 -5Z" />
                            <path className="keel" d="M0 1C2 1 4 4 6 8C4 12 1 11 0 8C-1 11 -4 12 -6 8C-4 4 -2 1 0 1Z" />
                          </>}
                    </g>
                  </g>
                ))}
              </g>
            </g>
          ))}
        </g>
      ))}
      </g>
    </svg>
    {/* Racines : fixes, posées par-dessus le bord de la barre */}
    <svg className="vine vine-base" aria-hidden="true">
      {plant && plant.wood.map((d, i) => <path key={i} className="wood" d={d} />)}
    </svg>
    <VineDebug svgRef={svgRef} plant={plant} speedRef={speedRef} jump={(t, paused) => jumpRef.current(t, paused)} />
    </>
  );
}

Object.assign(window, { Vine });
