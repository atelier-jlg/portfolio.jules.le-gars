/* === App ============================================================ */
const { useState: useStateApp, useEffect: useEffectApp, useRef: useRefApp } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "direction": "organic",
  "accent": "#a45a3e",
  "density": "airy",
  "dark": false,
  "showGrid": true
}/*EDITMODE-END*/;

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [activeSection, setActiveSection] = useStateApp('accueil');

  /* Apply direction / density / theme to root */
  useEffectApp(() => {
    const root = document.documentElement;
    // 'blend' = our default mix (no specific direction)
    root.setAttribute('data-direction', t.direction);
    root.setAttribute('data-density', t.density);
    root.setAttribute('data-mode', t.dark ? 'nuit' : 'jour');
    root.style.setProperty('--accent', t.accent);
    // Generate softer accent automatically
    root.style.setProperty('--accent-soft', shadeColor(t.accent, 20));
  }, [t.direction, t.density, t.dark, t.accent]);

  /* Hide grid rules via class */
  useEffectApp(() => {
    document.body.classList.toggle('no-grid', !t.showGrid);
  }, [t.showGrid]);

  /* Track active section via IntersectionObserver */
  useEffectApp(() => {
    const sections = document.querySelectorAll('.section');
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          setActiveSection(e.target.id);
        }
      });
    }, { rootMargin: '-45% 0px -54% 0px' }); // section traversant le milieu de l'écran
    sections.forEach((s) => obs.observe(s));
    return () => obs.disconnect();
  }, []);

  /* Molette, sur ordinateur : au bord d'une section, un geste net fait passer à la suivante,
     calée pile sur l'écran. À l'intérieur d'une section plus haute que l'écran, défilement normal. */
  useEffectApp(() => {
    const desktop = window.matchMedia('(min-width: 1101px)');
    let target = null, lastWheel = 0, startedAt = 0, arrivedAt = 0, voidRun = 0, voidAt = 0, voidDown = null;
    const onWheel = (e) => {
      if (!desktop.matches || e.ctrlKey || e.shiftKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const now = performance.now(), gap = now - lastWheel;
      lastWheel = now;
      if (target !== null) {
        const arrived = Math.abs(window.scrollY - target) < 2;
        if (arrived && !arrivedAt) arrivedAt = now;
        /* trajet en cours, ou élan du pavé tactile qui continue : on absorbe */
        if ((!arrived && now - startedAt < 1500) || (arrived && gap < 160 && now - arrivedAt < 900)) {
          e.preventDefault();
          return;
        }
        target = null;
      }
      const vh = window.innerHeight;
      const boxes = [...document.querySelectorAll('.section, .footer')].map((el) => el.getBoundingClientRect());
      const down = e.deltaY > 0;
      const i = boxes.findIndex((r) => r.top <= vh / 2 && r.bottom > vh / 2);
      const next = boxes[i + (down ? 1 : -1)];
      if (i < 0 || !next) return;
      const step = Math.min(Math.abs(e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY), vh / 2);
      const left = down ? boxes[i].bottom - vh : -boxes[i].top; // ce qu'il reste à lire dans la section
      if (left > vh * 0.12) { // un reste minime ne mérite pas un arrêt
        if (left >= step) return;      // défilement normal
        e.preventDefault();            // dernier cran : on s'arrête pile au bord
        target = window.scrollY + (down ? left : -left);
      } else {
        /* Bord de section : la molette tourne d'abord dans le vide. Le saut
           ne part qu'une fois le geste clairement voulu, sinon on change de
           section sans l'avoir demandé. */
        e.preventDefault();
        if (now - voidAt > 420 || voidDown !== down) voidRun = 0;
        voidAt = now;
        voidDown = down;
        voidRun += step;
        if (voidRun < Math.max(140, vh * 0.22)) return;
        voidRun = 0;
        target = window.scrollY + (down ? next.top : next.bottom - vh);
      }
      target = Math.round(target);
      startedAt = now;
      arrivedAt = 0;
      window.scrollTo({ top: target, behavior: 'smooth' });
    };
    window.addEventListener('wheel', onWheel, { passive: false });
    return () => window.removeEventListener('wheel', onWheel);
  }, []);

  const handleNav = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <Header activeId={activeSection} onNavClick={handleNav}
              dark={t.dark} onToggleDark={() => setTweak('dark', !t.dark)} />
      <Vine />
      <main>
        <Hero />
        <CV />
        <Company />
        <Footer />
      </main>

      <TweaksPanel title="Tweaks">
        <TweakSection label="Direction visuelle" />
        <TweakSelect
          label="Style"
          value={t.direction}
          options={[
            { value: 'blend',         label: 'Mix éditorial + grille + grain' },
            { value: 'editorial',     label: 'Éditorial sobre' },
            { value: 'architectural', label: 'Architectural / technique' },
            { value: 'organic',       label: 'Organique & matière' },
          ]}
          onChange={(v) => setTweak('direction', v)}
        />

        <TweakSection label="Couleur d'accent" />
        <TweakColor
          label="Accent"
          value={t.accent}
          options={['#b87645', '#97a18b', '#c9a64a', '#7b8b6f', '#a45a3e']}
          onChange={(v) => setTweak('accent', v)}
        />

        <TweakSection label="Mise en page" />
        <TweakRadio
          label="Densité"
          value={t.density}
          options={[
            { value: 'compact', label: 'Compact' },
            { value: 'default', label: 'Standard' },
            { value: 'airy',    label: 'Aéré' },
          ]}
          onChange={(v) => setTweak('density', v)}
        />

        <TweakSection label="Affichage" />
        <TweakToggle label="Mode sombre" value={t.dark}
                     onChange={(v) => setTweak('dark', v)} />
        <TweakToggle label="Filets de grille" value={t.showGrid}
                     onChange={(v) => setTweak('showGrid', v)} />
      </TweaksPanel>
    </>
  );
}

/* - Helper : éclaircir une couleur hex */
function shadeColor(hex, percent) {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, ((num >> 16) & 0xff) + percent);
  const g = Math.min(255, ((num >> 8) & 0xff) + percent);
  const b = Math.min(255, (num & 0xff) + percent);
  return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
}

/* Add a CSS rule for hiding grid (added once) */
const style = document.createElement('style');
style.textContent = `
  body.no-grid .grid-rules { display: none !important; }
`;
document.head.appendChild(style);

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
