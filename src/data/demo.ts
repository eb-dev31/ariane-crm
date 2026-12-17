/**
 * Données fictives (phase 1 uniquement).
 * Chaque tableau a exactement la forme d'une table Supabase (voir src/types/database.ts, dérivé de supabase.ts).
 * Elles seront remplacées par les vraies données à l'étape 3, sans changer les écrans.
 */
import type {
  Action,
  Contact,
  Critere,
  Document,
  Echange,
  Entreprise,
  LigneBase,
  Message,
  NoteASavoir,
  Offre,
  Opportunite,
  Poste,
  Profil,
} from '@/types/database'

export const DEMO_USER_ID = '00000000-0000-4000-8000-000000000001'

/** Fabrique un uuid valide et lisible : uuid('entreprise', 1) → 00000000-0003-4000-8000-000000000001 */
const PREFIXES = {
  critere: 2,
  entreprise: 3,
  contact: 4,
  opportunite: 5,
  echange: 6,
  action: 7,
  message: 8,
  note: 9,
  document: 10,
  poste: 11,
  offre: 12,
} as const

function uuid(table: keyof typeof PREFIXES, n: number): string {
  const p = String(PREFIXES[table]).padStart(4, '0')
  return `00000000-${p}-4000-8000-${String(n).padStart(12, '0')}`
}

function base(table: keyof typeof PREFIXES, n: number, cree = '2026-11-04T09:00:00+01:00'): LigneBase {
  return { id: uuid(table, n), user_id: DEMO_USER_ID, created_at: cree, updated_at: cree }
}

/* ---------- Profil (réglages) et client idéal ---------- */

export const profil: Profil = {
  id: DEMO_USER_ID,
  created_at: '2026-11-01T10:00:00+01:00',
  updated_at: '2026-11-01T10:00:00+01:00',
  prenom: 'Elise',
  nom: 'Basty',
  rythme: 'hebdo',
  jours: ['lundi', 'jeudi'],
  delai_relance: 7,
  parcours_termine: true,
  est_demo: false,
  persona_demo: null,
}

/* Trois offres ; chaque carte est rattachée à l'une d'elles */
const OF = {
  sitesWeb: uuid('offre', 1),
  outilsMetier: uuid('offre', 2),
  sousTraitance: uuid('offre', 3),
}

export const offres: Offre[] = [
  { ...base('offre', 1), nom: 'Sites web', description: 'Je crée des sites vitrines clairs et faciles à mettre à jour pour les artisans et commerçants.', ordre: 0, archivee_le: null },
  { ...base('offre', 2), nom: 'Outils métier', description: 'Je conçois des outils simples (devis, planning, suivi de chantier) pour remplacer les tableurs bricolés des petites entreprises.', ordre: 1, archivee_le: null },
  { ...base('offre', 3), nom: 'Sous-traitance pour agences', description: 'Je renforce les agences web en webdesign et en intégration, en marque blanche.', ordre: 2, archivee_le: null },
]

/* Critères : par offre (choix multiple = plusieurs lignes) ; offre_id vide = commun (zone) */
export const criteres: Critere[] = [
  { ...base('critere', 1), offre_id: OF.sitesWeb, critere: 'type_cible', valeur: 'tpe_pme', importance: 3, prioritaire: true },
  { ...base('critere', 2), offre_id: OF.sitesWeb, critere: 'type_cible', valeur: 'porteur_projet', importance: 3, prioritaire: true },
  { ...base('critere', 3), offre_id: OF.sitesWeb, critere: 'site', valeur: 'pas_de_site', importance: 3, prioritaire: true },
  { ...base('critere', 4), offre_id: OF.outilsMetier, critere: 'type_cible', valeur: 'tpe_pme', importance: 3, prioritaire: true },
  { ...base('critere', 5), offre_id: OF.sousTraitance, critere: 'type_cible', valeur: 'agence', importance: 3, prioritaire: true },
  { ...base('critere', 6), offre_id: null, critere: 'zone', valeur: '31', importance: 2, prioritaire: true },
  { ...base('critere', 7), offre_id: null, critere: 'zone', valeur: '81', importance: 2, prioritaire: false },
  { ...base('critere', 8), offre_id: null, critere: 'zone', valeur: '82', importance: 2, prioritaire: false },
]

/* ---------- Entreprises ---------- */

const E = {
  jardinsVerts: uuid('entreprise', 1),
  maisonRivage: uuid('entreprise', 2),
  studioAlto: uuid('entreprise', 3),
  atelierNord: uuid('entreprise', 4),
  projetElan: uuid('entreprise', 5),
  studioForma: uuid('entreprise', 6),
  projetHorizon: uuid('entreprise', 7),
  cafeHalles: uuid('entreprise', 8),
}

const entrepriseVide = {
  code_postal: null,
  google_place_id: null,
  archivee_le: null,
  date_creation: null,
  nb_etablissements: null,
  raison_sociale: null,
  est_siege: null,
  ville_siege: null,
}

export const entreprises: Entreprise[] = [
  {
    ...base('entreprise', 1),
    ...entrepriseVide,
    nom: 'Les Jardins Verts',
    siret: '51238427900026',
    adresse: '12 chemin des Capelles',
    code_postal: '31200',
    ville: 'Toulouse',
    departement: '31',
    secteur_code: '81.30Y',
    secteur_libelle: 'Activités de service d’aménagement paysager',
    effectif: '03',
    type_cible: 'tpe_pme',
    site_web: 'lesjardinsverts.fr',
    site_statut: 'renseigne',
    auto_completee: true,
  },
  {
    ...base('entreprise', 2),
    ...entrepriseVide,
    nom: 'Maison Rivage',
    siret: '83412995600014',
    adresse: '4 quai de Verdun',
    code_postal: '82000',
    ville: 'Montauban',
    departement: '82',
    secteur_code: '10.71H',
    secteur_libelle: 'Boulangerie et boulangerie-pâtisserie',
    effectif: '02',
    type_cible: 'tpe_pme',
    site_web: null,
    site_statut: 'pas_de_site',
    auto_completee: true,
  },
  {
    ...base('entreprise', 3),
    ...entrepriseVide,
    nom: 'Studio Alto',
    siret: null,
    adresse: null,
    ville: 'Albi',
    departement: '81',
    secteur_code: null,
    secteur_libelle: null,
    effectif: null,
    type_cible: 'agence',
    site_web: null,
    site_statut: 'a_verifier',
    auto_completee: false,
  },
  {
    ...base('entreprise', 4),
    ...entrepriseVide,
    nom: 'Atelier Nord',
    siret: '90123456700011',
    adresse: '27 rue des Arts',
    code_postal: '31000',
    ville: 'Toulouse',
    departement: '31',
    secteur_code: '16.23Y',
    secteur_libelle: 'Fabrication de charpentes et autres menuiseries',
    effectif: '01',
    type_cible: 'tpe_pme',
    site_web: 'ateliernord.fr',
    site_statut: 'renseigne',
    auto_completee: true,
  },
  {
    ...base('entreprise', 5),
    ...entrepriseVide,
    nom: 'Projet Élan',
    siret: null,
    adresse: null,
    ville: 'Castres',
    departement: '81',
    secteur_code: null,
    secteur_libelle: null,
    effectif: null,
    type_cible: 'porteur_projet',
    site_web: null,
    site_statut: 'pas_de_site',
    auto_completee: false,
  },
  {
    ...base('entreprise', 6),
    ...entrepriseVide,
    nom: 'Studio Forma',
    siret: '79845612300027',
    adresse: '8 place du Capitole',
    code_postal: '31000',
    ville: 'Toulouse',
    departement: '31',
    secteur_code: '73.11Y',
    secteur_libelle: 'Activités des agences de publicité',
    effectif: '11',
    type_cible: 'agence',
    site_web: 'studioforma.fr',
    site_statut: 'renseigne',
    auto_completee: true,
  },
  {
    ...base('entreprise', 7),
    ...entrepriseVide,
    nom: 'Projet Horizon',
    siret: null,
    adresse: null,
    ville: 'Rodez',
    departement: '12',
    secteur_code: null,
    secteur_libelle: null,
    effectif: null,
    type_cible: 'porteur_projet',
    site_web: null,
    site_statut: 'a_verifier',
    auto_completee: false,
  },
  {
    ...base('entreprise', 8),
    ...entrepriseVide,
    nom: 'Café des Halles',
    siret: '88234561900018',
    adresse: '3 place Victor Hugo',
    code_postal: '31000',
    ville: 'Toulouse',
    departement: '31',
    secteur_code: '56.30Y',
    secteur_libelle: 'Débits de boissons',
    effectif: '02',
    type_cible: 'tpe_pme',
    site_web: null,
    site_statut: 'a_verifier',
    auto_completee: true,
  },
]

/* ---------- Contacts et postes ---------- */

const C = {
  claire: uuid('contact', 1),
  paul: uuid('contact', 2),
  julie: uuid('contact', 3),
  marc: uuid('contact', 4),
  sophie: uuid('contact', 5),
  thomas: uuid('contact', 6),
  lea: uuid('contact', 7),
  david: uuid('contact', 8),
  marion: uuid('contact', 9),
}

const contactVide = { email: null, telephone: null, linkedin: null, pseudonymise_le: null }

export const contacts: Contact[] = [
  { ...base('contact', 1), ...contactVide, prenom: 'Claire', nom: 'Dumas', email: 'claire@jardins-verts.fr', telephone: '06 12 34 56 78', linkedin: 'in/clairedumas' },
  { ...base('contact', 2), ...contactVide, prenom: 'Paul', nom: 'Dumas' },
  { ...base('contact', 3), ...contactVide, prenom: 'Julie', nom: 'Rivière' },
  { ...base('contact', 4), ...contactVide, prenom: 'Marc', nom: 'Girard', email: 'marc@studioalto.fr' },
  { ...base('contact', 5), ...contactVide, prenom: 'Sophie', nom: 'Valmont', email: 'contact@ateliernord.fr', telephone: '06 98 76 54 32' },
  { ...base('contact', 6), ...contactVide, prenom: 'Thomas', nom: 'Bernard', email: 'thomas.bernard@email.fr' },
  { ...base('contact', 7), ...contactVide, prenom: 'Léa', nom: 'Morel', email: 'lea@studioforma.fr' },
  { ...base('contact', 8), ...contactVide, prenom: 'David', nom: 'Klein', telephone: '07 11 22 33 44' },
  { ...base('contact', 9), ...contactVide, prenom: 'Marion', nom: 'Petit', email: 'bonjour@cafedeshalles.fr' },
]

/** Fonction et entreprise de chaque contact (un seul poste actif par contact) */
function poste(n: number, contact_id: string, entreprise_id: string, fonction: string): Poste {
  return { ...base('poste', n), contact_id, entreprise_id, fonction, statut: 'actif', debut: null, fin: null }
}

export const postes: Poste[] = [
  poste(1, C.claire, E.jardinsVerts, 'Gérante'),
  poste(2, C.paul, E.jardinsVerts, 'Associé'),
  poste(3, C.julie, E.maisonRivage, 'Gérante'),
  poste(4, C.marc, E.studioAlto, 'Directeur de création'),
  poste(5, C.sophie, E.atelierNord, 'Artisane'),
  poste(6, C.thomas, E.projetElan, 'Porteur de projet'),
  poste(7, C.lea, E.studioForma, 'Cheffe de projet'),
  poste(8, C.david, E.projetHorizon, 'Fondateur'),
  poste(9, C.marion, E.cafeHalles, 'Gérante'),
]

/* ---------- Opportunités ---------- */

const O = {
  jardinsVerts: uuid('opportunite', 1),
  maisonRivage: uuid('opportunite', 2),
  studioAlto: uuid('opportunite', 3),
  atelierNord: uuid('opportunite', 4),
  projetElan: uuid('opportunite', 5),
  studioForma: uuid('opportunite', 6),
  projetHorizon: uuid('opportunite', 7),
  cafeHalles: uuid('opportunite', 8),
}

const opportuniteVide = {
  offre_id: null,
  signaux: [],
  date_signature: null,
  motif_perte: null,
  relance_refus: null,
  date_recontact: null,
  celebree: false,
  archivee_le: null,
}

export const opportunites: Opportunite[] = [
  { ...base('opportunite', 1, '2026-10-20T09:00:00+02:00'), ...opportuniteVide, entreprise_id: E.jardinsVerts, contact_id: C.claire, titre: 'Refonte du site vitrine', etape: 'proposition_envoyee', offre_id: OF.sitesWeb, montant: 7500, score_adequation: 70, raison_adequation: 'TPE · secteur visé · Occitanie', score: 70, date_changement_etape: '2026-11-18T16:20:00+01:00' },
  { ...base('opportunite', 2, '2026-11-20T11:00:00+01:00'), ...opportuniteVide, entreprise_id: E.maisonRivage, contact_id: C.julie, titre: 'Site vitrine', etape: 'a_contacter', offre_id: OF.sitesWeb, montant: 2400, score_adequation: 100, raison_adequation: 'TPE · secteur visé · Occitanie · site absent', score: 100, date_changement_etape: '2026-11-20T11:00:00+01:00' },
  { ...base('opportunite', 3, '2026-11-19T17:30:00+01:00'), ...opportuniteVide, entreprise_id: E.studioAlto, contact_id: C.marc, titre: 'Sous-traitance intégration', etape: 'a_contacter', offre_id: OF.sousTraitance, montant: 1200, score_adequation: 20, raison_adequation: 'Occitanie', score: 20, date_changement_etape: '2026-11-19T09:00:00+01:00' },
  { ...base('opportunite', 4, '2026-10-28T09:00:00+01:00'), ...opportuniteVide, entreprise_id: E.atelierNord, contact_id: C.sophie, titre: 'Outil de suivi de chantier', etape: 'contacte', offre_id: OF.outilsMetier, montant: 4500, score_adequation: 70, raison_adequation: 'TPE · secteur visé · Occitanie', score: 70, date_changement_etape: '2026-11-10T14:00:00+01:00' },
  { ...base('opportunite', 5, '2026-11-03T09:00:00+01:00'), ...opportuniteVide, entreprise_id: E.projetElan, contact_id: C.thomas, titre: 'Site vitrine et identité', etape: 'en_discussion', offre_id: OF.sitesWeb, montant: 5500, score_adequation: 50, raison_adequation: 'Occitanie · site absent', score: 50, date_changement_etape: '2026-11-17T10:00:00+01:00' },
  { ...base('opportunite', 6, '2026-10-15T09:00:00+02:00'), ...opportuniteVide, entreprise_id: E.studioForma, contact_id: C.lea, titre: 'Sous-traitance webdesign', etape: 'signe', offre_id: OF.sousTraitance, montant: 6400, score_adequation: 20, raison_adequation: 'Occitanie', score: 20, date_changement_etape: '2026-11-18T09:30:00+01:00', date_signature: '2026-11-18', celebree: true },
  { ...base('opportunite', 7, '2026-10-22T09:00:00+02:00'), ...opportuniteVide, entreprise_id: E.projetHorizon, contact_id: C.david, titre: 'Site vitrine', etape: 'pas_pour_cette_fois', offre_id: OF.sitesWeb, montant: 2500, score_adequation: 20, raison_adequation: 'Occitanie', score: 20, date_changement_etape: '2026-11-12T17:00:00+01:00', motif_perte: 'Budget reporté', date_recontact: '2027-01-15' },
  { ...base('opportunite', 8, '2026-11-09T09:00:00+01:00'), ...opportuniteVide, entreprise_id: E.cafeHalles, contact_id: C.marion, titre: 'Site vitrine', etape: 'contacte', offre_id: OF.sitesWeb, montant: 1800, score_adequation: 50, raison_adequation: 'TPE · Occitanie', score: 50, date_changement_etape: '2026-11-09T10:00:00+01:00' },
]

/* ---------- Échanges (historique) ---------- */

const echangeVide = { sens: null, duree_min: null, texte_origine: null, lien_email: null }

/** Échange rattaché au contact, à son entreprise et à la carte */
function echange(
  n: number,
  opportunite_id: string,
  entreprise_id: string,
  contact_id: string,
  champs: Pick<Echange, 'type' | 'date' | 'resume'> & Partial<Echange>,
): Echange {
  return { ...base('echange', n), ...echangeVide, opportunite_id, entreprise_id, contact_id, ...champs }
}

export const echanges: Echange[] = [
  echange(1, O.jardinsVerts, E.jardinsVerts, C.claire, { type: 'note', date: '2026-11-04T09:30:00+01:00', resume: 'Contact recommandé par Atelier Nord. Site actuel vieillissant, aucune demande de devis en ligne.' }),
  echange(2, O.jardinsVerts, E.jardinsVerts, C.claire, { type: 'appel', date: '2026-11-07T11:15:00+01:00', duree_min: 12, resume: 'Premier appel : intérêt confirmé, rendez-vous fixé au 14 novembre.' }),
  echange(3, O.jardinsVerts, E.jardinsVerts, C.claire, { type: 'rdv_sur_place', date: '2026-11-14T10:00:00+01:00', resume: 'Rendez-vous avec Claire et son associé : besoin d’un site plus clair et d’un formulaire de devis.' }),
  echange(4, O.jardinsVerts, E.jardinsVerts, C.claire, { type: 'email', sens: 'envoye', date: '2026-11-18T16:20:00+01:00', resume: 'Envoi de la proposition pour la refonte du site vitrine et la prise de demandes de devis en ligne.' }),
  echange(5, O.maisonRivage, E.maisonRivage, C.julie, { type: 'rencontre', date: '2026-11-20T10:30:00+01:00', resume: 'Rencontrée au marché de Noël : veut un site pour le printemps.', texte_origine: 'Rencontré Julie, gérante de la boulangerie Maison Rivage à Montauban, veut un site pour le printemps, rappeler mi-décembre' }),
  echange(6, O.atelierNord, E.atelierNord, C.sophie, { type: 'email', sens: 'envoye', date: '2026-11-10T14:00:00+01:00', resume: 'Premier message de présentation avec deux exemples de sites d’artisans.' }),
  echange(7, O.projetElan, E.projetElan, C.thomas, { type: 'visio', date: '2026-11-17T10:00:00+01:00', duree_min: 30, resume: 'Visio de découverte : ouverture prévue en avril, budget à préciser.' }),
  echange(8, O.studioForma, E.studioForma, C.lea, { type: 'email', sens: 'recu', date: '2026-11-18T09:30:00+01:00', resume: 'Devis accepté, démarrage le 1er décembre.' }),
  echange(9, O.studioAlto, E.studioAlto, C.marc, { type: 'rencontre', date: '2026-11-19T17:00:00+01:00', resume: 'Rencontré au salon des indépendants : l’agence cherche un renfort pour des refontes.' }),
  echange(10, O.projetElan, E.projetElan, C.thomas, { type: 'note', date: '2026-11-21T09:15:00+01:00', resume: 'Thomas hésite entre deux noms pour le salon de thé : attendre avant de parler identité.' }),
  echange(11, O.atelierNord, E.atelierNord, C.sophie, { type: 'appel', date: '2026-11-22T10:00:00+01:00', duree_min: 5, resume: 'Message laissé sur le répondeur, rappeler en début de semaine.' }),
  echange(12, O.cafeHalles, E.cafeHalles, C.marion, { type: 'email', sens: 'envoye', date: '2026-11-09T10:00:00+01:00', resume: 'Premier message : proposition d’un site simple avec la carte et les horaires.' }),
  // Rendez-vous à venir = échanges datés dans le futur (visio, sur place, appel)
  echange(13, O.projetElan, E.projetElan, C.thomas, { type: 'visio', date: '2026-11-24T14:30:00+01:00', duree_min: 45, resume: 'Présenter trois pistes de design pour le salon de thé.' }),
  echange(14, O.jardinsVerts, E.jardinsVerts, C.claire, { type: 'rdv_sur_place', date: '2026-11-26T10:00:00+01:00', resume: 'Présenter la proposition à Claire et Paul.' }),
  echange(15, O.atelierNord, E.atelierNord, C.sophie, { type: 'appel', date: '2026-11-27T11:15:00+01:00', resume: 'Point sur le budget et le calendrier.' }),
  // Rendez-vous à venir de la page Rendez-vous : dans 1, 3 et 10 jours (le 4e, dans 6 jours, est celui d'Inès plus bas)
  echange(17, O.cafeHalles, E.cafeHalles, C.marion, { type: 'rdv_sur_place', date: '2026-11-23T15:00:00+01:00', duree_min: 45, resume: 'Rendez-vous au café avec Marion : relever la carte et les horaires pour le site.' }),
  echange(18, O.studioAlto, E.studioAlto, C.marc, { type: 'appel', date: '2026-11-25T09:30:00+01:00', duree_min: 20, resume: 'Appel avec Marc : volume de refontes prévu et tarif à la journée.' }),
  echange(20, O.projetElan, E.projetElan, C.thomas, { type: 'rdv_sur_place', date: '2026-12-02T10:00:00+01:00', duree_min: 60, resume: 'Visite du futur salon de thé avec Thomas pour les photos du site.' }),
]

/* ---------- Actions ---------- */

const actionVide = { heure: null, contexte: null, faite_le: null, annulee_le: null, motif_annulation: null }

export const actions: Action[] = [
  { ...base('action', 1), ...actionVide, opportunite_id: O.atelierNord, contact_id: C.sophie, type: 'relance', date_prevue: '2026-11-20', statut: 'a_faire', origine: 'automatique', contexte: 'Premier message envoyé le 10 nov., pas de réponse depuis.' },
  { ...base('action', 2), ...actionVide, opportunite_id: O.jardinsVerts, contact_id: C.claire, type: 'relance', date_prevue: '2026-11-22', statut: 'a_faire', origine: 'automatique', contexte: 'Proposition envoyée le 18 nov. Décision prise à deux avec l’associé.' },
  { ...base('action', 3), ...actionVide, opportunite_id: O.maisonRivage, contact_id: C.julie, type: 'premier_contact', date_prevue: '2026-11-22', statut: 'a_faire', origine: 'automatique', contexte: 'Rencontrée au marché de Noël le 20 nov., veut un site pour le printemps.' },
  { ...base('action', 4), ...actionVide, opportunite_id: O.projetElan, contact_id: C.thomas, type: 'document_promis', date_prevue: '2026-11-22', heure: '14:30:00', statut: 'a_faire', origine: 'manuelle', contexte: 'Promis en visio : 3 exemples de sites de salons de thé.' },
  { ...base('action', 5), ...actionVide, opportunite_id: O.studioAlto, contact_id: C.marc, type: 'premier_contact', date_prevue: '2026-11-19', statut: 'reportee', origine: 'automatique', contexte: 'Agence repérée sur un salon, cherche du renfort.' },
  { ...base('action', 6, '2026-11-18T10:00:00+01:00'), ...actionVide, opportunite_id: O.studioForma, contact_id: C.lea, type: 'reponse', date_prevue: '2026-11-18', statut: 'faite', origine: 'automatique', contexte: 'Léa a accepté le devis.', faite_le: '2026-11-18T10:00:00+01:00' },
]

/* ---------- Messages préparés (dont les brouillons des actions) ---------- */

const messageVide = { action_id: null, angle: null, envoye_le: null }

export const messages: Message[] = [
  {
    ...base('message', 1, '2026-11-18T15:50:00+01:00'),
    ...messageVide,
    opportunite_id: O.jardinsVerts,
    contact_id: C.claire,
    angle: 'Suite au rendez-vous du 14 nov., envoyer la proposition tant que le besoin est frais.',
    texte: 'Bonjour Claire, comme convenu, voici ma proposition pour la refonte de votre site, avec le formulaire de devis en ligne. Je reste disponible pour en parler avec Paul et vous.',
    statut: 'envoye',
    envoye_le: '2026-11-18T16:20:00+01:00',
  },
  // Brouillon de l'action 1 (relance Atelier Nord)
  {
    ...base('message', 2, '2026-11-20T08:00:00+01:00'),
    ...messageVide,
    opportunite_id: O.atelierNord,
    contact_id: C.sophie,
    action_id: uuid('action', 1),
    texte: 'Bonjour Sophie, je me permets de revenir vers vous au sujet de mon message du 10 novembre. Seriez-vous disponible pour un court appel cette semaine ?',
    statut: 'brouillon',
  },
  // Brouillon de l'action 2 (relance Les Jardins Verts)
  {
    ...base('message', 3, '2026-11-22T08:00:00+01:00'),
    ...messageVide,
    opportunite_id: O.jardinsVerts,
    contact_id: C.claire,
    action_id: uuid('action', 2),
    texte: 'Bonjour Claire, avez-vous pu regarder la proposition avec Paul ? Je peux passer vous la présenter si c’est plus simple.',
    statut: 'brouillon',
  },
]

/* ---------- À savoir (privee = true : jamais envoyée à l'IA) ---------- */

export const notesASavoir: NoteASavoir[] = [
  { ...base('note', 1), entreprise_id: E.jardinsVerts, contact_id: C.claire, texte: 'Joignable de préférence le matin (9 h – 12 h).', privee: false },
  { ...base('note', 2), entreprise_id: E.jardinsVerts, contact_id: null, texte: 'Décision prise à deux avec l’associé : prévoir un échange sur place.', privee: false },
  { ...base('note', 3), entreprise_id: E.jardinsVerts, contact_id: null, texte: 'Sensible au budget : proposer un paiement en deux fois.', privee: false },
  { ...base('note', 4), entreprise_id: E.jardinsVerts, contact_id: C.claire, texte: 'Garde ses enfants le mercredi : éviter de proposer ce jour-là.', privee: true },
  // Anciennes « notes » de l'entreprise (colonne supprimée du schéma)
  { ...base('note', 5), entreprise_id: E.studioAlto, contact_id: null, texte: 'Cherche un renfort en sous-traitance pour des refontes.', privee: false },
  { ...base('note', 6), entreprise_id: E.projetElan, contact_id: null, texte: 'Ouverture d’un salon de thé prévue au printemps.', privee: false },
]

/* ---------- Documents ---------- */

export const documents: Document[] = [
  { ...base('document', 1, '2026-11-18T16:20:00+01:00'), opportunite_id: O.jardinsVerts, nom: 'Proposition-Jardins-Verts.pdf', type: 'fichier', chemin_storage: `${DEMO_USER_ID}/proposition-jardins-verts.pdf`, url: null, description: 'PDF · Envoyé le 18 nov.' },
  { ...base('document', 2), opportunite_id: O.jardinsVerts, nom: 'Maquette de la page d’accueil', type: 'lien', chemin_storage: null, url: 'https://www.figma.com/', description: 'Lien Figma · prototype' },
]

/* ---------- Porteur de projet sans entreprise (carte rattachée au contact seul) ---------- */

const INES = uuid('contact', 10)
const O_INES = uuid('opportunite', 9)

export const porteurSansEntreprise = {
  contacts: [
    { ...base('contact', 10), ...contactVide, prenom: 'Inès', nom: 'Laurent', email: 'ines.laurent@email.fr' },
  ] satisfies Contact[],
  opportunites: [
    { ...base('opportunite', 9, '2026-11-21T18:00:00+01:00'), ...opportuniteVide, entreprise_id: null, contact_id: INES, titre: 'Boutique en ligne de céramique', etape: 'en_discussion', offre_id: OF.sitesWeb, montant: 3200, score_adequation: 0, raison_adequation: 'Aucun critère rempli', score: 0, date_changement_etape: '2026-11-21T18:00:00+01:00' },
  ] satisfies Opportunite[],
  echanges: [
    { ...base('echange', 16), ...echangeVide, opportunite_id: O_INES, entreprise_id: null, contact_id: INES, type: 'rencontre', date: '2026-11-21T16:30:00+01:00', resume: 'Rencontrée au marché des créateurs : lance sa marque de céramique, veut vendre en ligne au printemps.' },
    { ...base('echange', 19), ...echangeVide, opportunite_id: O_INES, entreprise_id: null, contact_id: INES, type: 'visio', duree_min: 30, date: '2026-11-28T11:00:00+01:00', resume: 'Visio avec Inès : choisir la solution de boutique en ligne.' },
  ] satisfies Echange[],
  actions: [
    { ...base('action', 7), ...actionVide, opportunite_id: O_INES, contact_id: INES, type: 'premier_contact', date_prevue: '2026-11-23', statut: 'a_faire', origine: 'manuelle', contexte: 'Rencontrée au marché des créateurs le 21 nov.' },
  ] satisfies Action[],
}
