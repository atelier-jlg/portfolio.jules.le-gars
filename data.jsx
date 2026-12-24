/* === Données portfolio Jules Le Gars =================================
   Contenu réel — CV 2026
   ==================================================================== */

const NAV_SECTIONS = [
  { id: 'accueil',    num: '01', label: 'Accueil' },
  { id: 'cv',         num: '02', label: 'Parcours' },
  { id: 'entreprise', num: '03', label: 'Entreprise' },
  { id: 'contact',    num: '04', label: 'Contact' },
];

const ETUDES = [
  {
    year: 'rentrée 2026',
    title: 'Cycle Ingénieur ESB',
    place: 'École Supérieure du Bois, Nantes — parcours Conception Bois',
    desc: "Cycle ingénieur orienté conception et dimensionnement de structures bois, construction durable et résistance des matériaux. Une suite naturelle au BUT, vers une expertise plus pointue.",
    tags: ['Conception bois', 'RDM', 'Construction durable'],
  },
  {
    year: '2024 → 2026',
    title: 'BUT Génie Civil & Construction Durable',
    place: 'IUT de Saint-Nazaire — en alternance',
    desc: "Dimensionnement, topographie, mécanique des structures, matériaux, gestion de chantier, diagnostic. Une formation pensée pour le concret, validée en alternance.",
    tags: ['Structures', 'Topographie', 'Matériaux', 'Chantier'],
  },
  {
    year: '2023 → 2024',
    title: 'Classe Préparatoire PTSI',
    place: 'Lycée Livet, Nantes',
    desc: "Année dense en physique, mathématiques et sciences de l'ingénieur. Une étape exigeante qui a forgé ma discipline et confirmé mon attrait pour le concret.",
    tags: ['Maths', 'Physique', 'Sc. Ingénieur'],
  },
  {
    year: '2019 → 2023',
    title: 'Baccalauréat Général',
    place: 'Lycée Livet — spécialités Maths & Sciences de l\'Ingénieur',
    desc: "Les bases de mon cursus, premières expériences en conception et en ingénierie. Premières rencontres avec la conception.",
    tags: ['Maths', 'SI'],
  },
  {
    year: '2015 → 2017',
    title: 'Découverte de l\'artisanat',
    place: 'Association L\'Outil en Main',
    desc: "Initiation à l'ébénisterie, à la charpenterie et à bien d'autres corps d'artisanat. Ce fut mon premier contact avec le bois, dont j'ai gardé le goût.",
    tags: ['Ébénisterie', 'Charpenterie','Artisanat'],
  },
];

const EXPERIENCES = [
  {
    year: '2024 → présent',
    title: 'Technicien · Projeteur (alternance)',
    place: 'SIXENSE Engineering, Vertou',
    desc: "Préparation des interventions sur ouvrages existants : supports de relevés AutoCAD, inspections, diagnostics — relevés géométriques, pathologies, prélèvements, carottages, essais de corrosimétrie. Au bureau : report DAO, mise au propre des plans, structuration des livrables.",
    tags: ['Diagnostic', 'DAO', 'Auscultation', 'Carottage'],
  },
  {
    year: '2025',
    title: 'Réalisation — outil de suivi',
    place: 'SIXENSE Engineering · projet interne',
    desc: "Développement d'un outil Excel/VBA pour le suivi d'une flotte de capteurs d'analyse matériaux et structures : bilan du parc actif, chiffrage des remises en œuvre à échéance, visualisations.",
    tags: ['Excel', 'VBA', 'Outil interne'],
  },
];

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

Object.assign(window, {
  NAV_SECTIONS, ETUDES, EXPERIENCES, COMPANY_PHOTOS,
});
