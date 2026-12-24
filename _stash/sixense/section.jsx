/* === ARCHIVE : section Entreprise "SIXENSE Engineering" (2024 → 2026) =====
   Remplacée par VINCI Construction. Pour la remettre en ligne :
   1. Replacer les photos carousel-*.webp dans assets/
   2. Reprendre COMPANY_PHOTOS ci-dessous dans data.jsx
   3. Reprendre la fonction Company() ci-dessous dans sections.jsx
   ==================================================================== */

const COMPANY_PHOTOS = [
  { src: 'assets/carousel-2.webp', caption: "Accès auscultation — sous tablier" },
  { src: 'assets/carousel-3.webp', caption: "Inspection détaillée — pont sur la Loire" },
  { src: 'assets/carousel-4.webp', caption: "Sous-face de tablier — ouvrage routier" },
  { src: 'assets/carousel-5.webp', caption: "Nacelle d'inspection — équipe SIXENSE" },
  { src: 'assets/carousel-9.webp', caption: "Engin de visite Barin — déploiement matinal" },
  { src: 'assets/carousel-6.webp', caption: "Auscultation visuelle — relevé de pathologies" },
  { src: 'assets/carousel-7.webp', caption: "Inspection d'un viaduc à poutres" },
  { src: 'assets/carousel-8.webp', caption: "Pont jumeau — circulation maintenue" },
  { src: 'assets/carousel-1.webp', caption: "Convoi d'inspection en place sur tablier" },
];

function Company() {
  return (
    <section className="section company" id="entreprise">
      <GridRules />
      <SectionMeta num="03" label="Présentation entreprise — SIXENSE" />

      <div className="company-grid">
        <div className="company-text">
          <h2><em>SIXENSE</em><br />Engineering.</h2>
          <p className="lead">
            Filiale du groupe VINCI, SIXENSE est spécialiste de la maîtrise des risques
            sur les infrastructures et les ouvrages d'art. L'entreprise intervient sur tout
            le cycle de vie d'un ouvrage : étude, instrumentation, surveillance et
            réhabilitation.
          </p>
          <p className="body">
            J'y travaille en alternance depuis la rentrée 2024. Je participe à des missions
            d'auscultation, de suivi de chantier et d'études techniques sur des ouvrages
            existants : ponts, infrastructures particulières, aqueducs. C'est un environnement
            exigeant, formateur, à la croisée entre terrain et bureau.
          </p>

          <div className="company-meta">
            <div className="item">
              <div className="k">Mon rôle</div>
              <div className="v">Apprenti Technicien - Projeteur</div>
            </div>
            <div className="item">
              <div className="k">Depuis</div>
              <div className="v">Septembre 2024</div>
            </div>
            <div className="item">
              <div className="k">Site</div>
              <div className="v">Agence Ouest - Vertou</div>
            </div>
            <div className="item">
              <div className="k">Domaine</div>
              <div className="v">Ouvrages d'art · Infrastructures</div>
            </div>
          </div>
        </div>

        <Carousel photos={COMPANY_PHOTOS} />
      </div>

      <ScrollNext targetId="contact" label="Me contacter" />
    </section>
  );
}
