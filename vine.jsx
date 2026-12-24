/* === Liane =============================================================
   Part de la barre de navigation, rejoint les bords de l'écran puis
   descend le long de la page à mesure que le temps passe.
   La pousse reprend où elle en était pendant toute la visite.
   ==================================================================== */
const VINE_DURATION = 90; // secondes pour une pousse complète
const VINE_KEY = 'jlg-liane';

/* Tige : longe le bas du menu, tourne au bord, puis descend en ondulant */
function vinePath(startX, edgeX, top, height, amp) {
  const dir = Math.sign(edgeX - startX) || 1;
  const pts = [[startX, top]];
  const flat = Math.abs(edgeX - startX);
  const n = Math.max(1, Math.round(flat / 60));
  for (let i = 1; i < n; i++) {
    pts.push([startX + dir * (flat * i) / n, top + 5 + (i % 2 ? 4 : -2)]);
  }
  const m = Math.max(2, Math.round((height - top) / 70));
  for (let i = 0; i <= m; i++) {
    pts.push([edgeX + (i % 2 ? amp : -amp), top + 24 + ((height - top - 40) * i) / m]);
  }
  /* Catmull-Rom vers Bézier, pour une courbe souple */
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i - 1] || pts[i], b = pts[i], c = pts[i + 1], e = pts[i + 2] || c;
    d += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c[0]} ${c[1]}`;
  }
  return d;
}

function buildVines() {
  const w = document.documentElement.clientWidth;
  const h = window.innerHeight;
  const header = document.querySelector('.header').getBoundingClientRect();
  const logo = document.querySelector('.header-logo img').getBoundingClientRect();
  const nav = document.querySelector('.nav').getBoundingClientRect();
  const small = w < 1100; // marges étroites : liane plus fine
  const inset = small ? 7 : 20;
  const size = small ? 9 : 17;
  const top = header.bottom - 1;
  const rightStart = nav.width ? nav.left + 20 : w - 90;

  return [[logo.left + logo.width / 2, inset], [rightStart, w - inset]].map(([x, edge]) => {
    const d = vinePath(x, edge, top, h, small ? 2 : 6);
    const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    probe.setAttribute('d', d);
    const total = probe.getTotalLength();
    const leaves = [];
    let side = 1;
    for (let l = 24; l < total - 6; l += small ? 30 : 34) {
      const p = probe.getPointAtLength(l), q = probe.getPointAtLength(l + 1);
      const angle = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
      const s = size * (0.75 + 0.25 * Math.abs(Math.sin(l)));
      leaves.push({ x: p.x, y: p.y, at: l / total, s, r: angle + side * 48 });
      side = -side;
    }
    return { d, leaves };
  });
}

function Vine() {
  const [vines, setVines] = React.useState([]);
  const svgRef = React.useRef(null);

  /* Recalcule le tracé quand la fenêtre change */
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
    const stems = [...svgRef.current.querySelectorAll('.vine-stem')];
    const leaves = [...svgRef.current.querySelectorAll('.vine-leaf')];
    const draw = (t) => {
      const g = 1 - Math.pow(1 - Math.min(1, t / VINE_DURATION), 1.6); // départ vif, fin lente
      stems.forEach((s) => { s.style.strokeDashoffset = 1 - g; });
      leaves.forEach((l) => l.classList.toggle('open', g > Number(l.dataset.at)));
    };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      draw(VINE_DURATION);
      return;
    }
    let elapsed = 0;
    try { elapsed = Number(sessionStorage.getItem(VINE_KEY)) || 0; } catch (_) {}
    let last = performance.now(), saved = elapsed, frame;
    const tick = (now) => {
      elapsed += Math.min(0.1, (now - last) / 1000); // en pause si l'onglet est masqué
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
        <g key={i}>
          <path className="vine-stem" d={v.d} pathLength="1" />
          {v.leaves.map((l, j) => (
            <g key={j} transform={`translate(${l.x} ${l.y}) rotate(${l.r}) scale(${l.s / 20})`}>
              <g className="vine-leaf" data-at={l.at}>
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
