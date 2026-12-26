/* === Données portfolio Jules Le Gars =================================
   Contenu réel - CV 2026
   ==================================================================== */

const NAV_SECTIONS = [
  { id: 'accueil',    num: '01', label: 'Accueil' },
  { id: 'cv',         num: '02', label: 'Parcours' },
  { id: 'entreprise', num: '03', label: 'Entreprise' },
  { id: 'contact',    num: '04', label: 'Contact' },
];

const ETUDES = [
  {
    year: '2026 → à ce jour',
    title: 'Cycle Ingénieur ESB',
    place: 'École Supérieure du Bois, Nantes | En alternance, parcours Construction',
    desc: "Cycle ingénieur orienté conception et dimensionnement de structures bois, construction durable et résistance des matériaux. Une suite naturelle au DUT, vers une expertise plus pointue.",
    tags: ['Conception bois', 'RDM', 'Construction durable'],
  },
  {
    year: '2024 → 2026',
    title: 'DUT Génie Civil & Construction Durable',
    place: 'IUT de Saint-Nazaire | En alternance',
    desc: "Dimensionnement, topographie, mécanique des structures, matériaux, gestion de chantier, diagnostic. Un DUT validé en deux ans, puis une admission à l'École Supérieure du Bois sur concours.",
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
    place: 'Lycée Livet | Spécialités Maths & Sciences de l\'Ingénieur',
    desc: "Les bases de mon cursus, premières expériences en conception et en ingénierie. Premières rencontres avec la conception.",
    tags: ['Maths', 'SI'],
  },
  {
    year: '2015 → 2017',
    title: 'Brevet d\'artisanat Découverte',
    place: 'Association L\'Outil en Main',
    desc: "Deux ans à passer d'un atelier à l'autre, de la pâtisserie à la mécanique de précision. La charpente et l'ébénisterie ont été mon premier contact avec le bois, dont j'ai gardé le goût.",
    tags: ['Ébénisterie', 'Charpenterie','Artisanat'],
  },
];

const EXPERIENCES = [
  {
    year: '2026 → à ce jour',
    title: "Chargé d'études structures bois/béton (apprenti)",
    place: 'VINCI Construction, Bâtiment Nord-Ouest, Saint-Herblain',
    desc: "Développement d'un outil interne de calcul de structures bois. Côté béton, dimensionnement d'éléments structuraux par la modélisation : descentes de charges, ferraillage, études sismiques. Recalculs sur l'existant en cas d'ajout de surcharge ou de changement d'usage.",
    tags: ['Structures bois', 'Béton armé', 'Existant'],
  },
  {
    year: '2024 → 2026',
    title: 'Technicien-projeteur (apprenti)',
    place: 'SIXENSE Engineering, Vertou',
    desc: "Préparation des interventions sur ouvrages existants : supports de relevés AutoCAD, inspections, diagnostics (relevés géométriques, pathologies, prélèvements, carottages, essais de corrosimétrie). Au bureau : report DAO, mise au propre des plans, structuration des livrables.",
    tags: ['Diagnostic', 'DAO', 'Auscultation', 'Carottage'],
  },
  {
    year: '2025',
    title: "Réalisation d'un outil de suivi",
    place: 'SIXENSE Engineering | Projet interne',
    desc: "Développement d'un outil Excel/VBA pour le suivi d'une flotte de capteurs d'analyse matériaux et structures : bilan du parc actif, chiffrage des remises en œuvre à échéance, visualisations.",
    tags: ['Excel', 'VBA', 'Outil interne'],
  },
];

/* Photos de l'entreprise : { src: 'assets/…webp', caption: '…' }
   Tant que la liste est vide, un dessin s'affiche à la place du carrousel. */
const COMPANY_PHOTOS = [
  { src: 'assets/vinci-1.webp', caption: 'Logements · façade brique et bois' },
  { src: 'assets/vinci-2.webp', caption: 'Résidence · bardage sombre, balcons bois' },
  { src: 'assets/vinci-3.webp', caption: 'Gros œuvre · ferraillage d’un plancher' },
  { src: 'assets/vinci-4.webp', caption: 'Suivi de chantier · plan d’implantation' },
];

Object.assign(window, {
  NAV_SECTIONS, ETUDES, EXPERIENCES, COMPANY_PHOTOS,
});
