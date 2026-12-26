/* === Sections ======================================================= */

/* --- 01 Accueil --- */
function Hero() {
  return (
    <section className="section" id="accueil">
      <GridRules />
      <div className="hero">
        <div className="hero-text">
          <div>
            <h1 className="hero-name">
              <span className="first">Jules</span>
              <span className="last">Le&nbsp;Gars</span>
            </h1>

            <p className="hero-bio">
              Élève ingénieur à l'<strong>École Supérieure du Bois</strong>, en alternance chez <strong>VINCI Construction</strong>. J'ai la conviction que l'on peut construire et réhabiliter de manière plus responsable, sans sacrifier le confort ni la qualité d'usage. Je pense qu'un bâtiment mérite que l'on trouve un équilibre entre sobriété, technique et habitabilité. Je cherche à mettre cette pensée au cœur de ma pratique.
            </p>
          </div>

          <div className="hero-bottom">
            <div className="hero-stats">
              <div>
                Année
                <span className="v">1 / 3</span>
              </div>
              <div>
                Formation
                <span className="v">
                  <a href="https://www.esb-campus.fr/" target="_blank" rel="noopener noreferrer">École Supérieure du Bois</a>
                </span>
              </div>
              <div>
                Entreprise
                <span className="v">
                  <a href="https://france.vinci-construction.com/fr/expertises/batiment/" target="_blank" rel="noopener noreferrer">VINCI Construction</a>
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="hero-photo">
          <div className="hero-photo-frame">
            <img src="assets/portrait.webp" alt="Jules Le Gars" />
          </div>
        </div>
      </div>

      <ScrollNext targetId="cv" label="Mon parcours" />
    </section>
  );
}

/* --- 02 CV --- */
const SHOW_TAGS = false; // mots-clés masqués pour le moment, ils restent dans data.jsx
const Tags = ({ list }) => (
  <div className="tags">{list.map((t) => <span key={t} className="tag">{t}</span>)}</div>
);

function CV() {
  return (
    <section className="section cv" id="cv">
      <GridRules />
      <div className="cv-head">
        <h2 className="cv-title">
          Un parcours <em>concret,</em><br />pensé pour bâtir.
        </h2>
        <p className="cv-intro">
          Des bancs de l'école jusqu'à ce jour, je construis pas à pas mes expériences en mêlant
          exigences académiques et professionnelles. Chaque étape me rapproche du métier que je veux
          exercer : ingénieur, attentif aux matériaux qui composent l'habitat et aux enjeux environnementaux.
        </p>
      </div>

      <div className="cv-grid">
        <div className="cv-col">
          <h3>Études & diplômes</h3>
          <div className="timeline">
            {ETUDES.map((e, i) => (
              <div className="timeline-item" key={i}>
                <div className="year">{e.year}</div>
                <div className="title">{e.title}</div>
                <div className="place">{e.place}</div>
                <p className="desc">{e.desc}</p>
                {SHOW_TAGS && <Tags list={e.tags} />}
              </div>
            ))}
          </div>
        </div>

        <div className="cv-col">
          <h3>Expériences professionnelles</h3>
          <div className="timeline">
            {EXPERIENCES.map((e, i) => (
              <div className="timeline-item" key={i}>
                <div className="year">{e.year}</div>
                <div className="title">{e.title}</div>
                <div className="place">{e.place}</div>
                <p className="desc">{e.desc}</p>
                {SHOW_TAGS && <Tags list={e.tags} />}
              </div>
            ))}
          </div>
        </div>
      </div>

      <ScrollNext targetId="entreprise" label="Mon entreprise" />
    </section>
  );
}

/* --- 03 Entreprise --- */
function Company() {
  return (
    <section className="section company" id="entreprise">
      <GridRules />
      <div className="company-grid">
        <div className="company-text">
          <h2><em>VINCI</em><br />Construction.</h2>
          <p className="lead">
            Je suis en alternance à la délégation Bâtiment Nord-Ouest de VINCI Construction
            (VCSP Bâtiment France), basée à Saint-Herblain. Elle réunit les activités de
            bâtiment du groupe dans l'Ouest : construction neuve, rénovation et aménagement.
          </p>
          <p className="body">
            Dans la région, VINCI Construction participe notamment au chantier du nouveau CHU
            de Nantes. L'entreprise vise aussi 90 % de béton bas carbone sur ses chantiers
            d'ici 2030, un enjeu qui rejoint ce que je cherche dans ce métier : construire
            de manière plus sobre.
          </p>

          <div className="company-meta">
            <div className="item">
              <div className="k">Mon poste</div>
              <div className="v">Chargé d'études structures bois/béton</div>
            </div>
            <div className="item">
              <div className="k">Période</div>
              <div className="v">2026 → à ce jour</div>
            </div>
            <div className="item">
              <div className="k">Site</div>
              <div className="v">Saint-Herblain</div>
            </div>
            <div className="item">
              <div className="k">Domaine</div>
              <div className="v">Bâtiment</div>
            </div>
          </div>
        </div>

        {COMPANY_PHOTOS.length > 0 ? <Carousel photos={COMPANY_PHOTOS} /> : <BuildingSketch />}
      </div>

      <ScrollNext targetId="contact" label="Me contacter" />
    </section>
  );
}

/* --- Projet personnel - stashé dans _stash/project-section.jsx --- */
/* eslint-disable-next-line */
Object.assign(window, { Hero, CV, Company });
