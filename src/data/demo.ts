/**
 * Données fictives (phase 1 uniquement).
 * Chaque tableau a exactement la forme d'une table Supabase (voir src/types/database.ts).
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
  Opportunite,
  Reglages,
} from '@/types/database'

export const DEMO_USER_ID = '00000000-0000-4000-8000-000000000001'

/** Fabrique un uuid valide et lisible : uuid('entreprise', 1) → 00000000-0003-4000-8000-000000000001 */
const PREFIXES = {
  reglages: 1,
  critere: 2,
  entreprise: 3,
  contact: 4,
  opportunite: 5,
  echange: 6,
  action: 7,
  message: 8,
  note: 9,
  document: 10,
} as const

function uuid(table: keyof typeof PREFIXES, n: number): string {
  const p = String(PREFIXES[table]).padStart(4, '0')
  return `00000000-${p}-4000-8000-${String(n).padStart(12, '0')}`
}

function base(table: keyof typeof PREFIXES, n: number, cree = '2026-11-04T09:00:00+01:00'): LigneBase {
  return { id: uuid(table, n), user_id: DEMO_USER_ID, created_at: cree, updated_at: cree }
}

/* ---------- Réglages et client idéal ---------- */

export const reglages: Reglages = {
  ...base('reglages', 1, '2026-11-01T10:00:00+01:00'),
  offre: 'Je crée des sites vitrines clairs et faciles à mettre à jour pour les artisans et commerçants.',
  rythme: 'hebdo',
  jours: ['lundi', 'jeudi'],
  delai_relance: 7,
  objectif_mois: 15,
  parcours_termine: true,
  prenom_affiche: 'Elise',
  nom_affiche: 'Elise B',
}

export const criteres: Critere[] = [
  { ...base('critere', 1), critere: 'type_cible', valeur: 'tpe_pme', importance: 3 },
  { ...base('critere', 2), critere: 'secteur', valeur: 'Artisanat et commerce de proximité', importance: 2 },
  { ...base('critere', 3), critere: 'zone', valeur: 'Occitanie', importance: 2 },
  { ...base('critere', 4), critere: 'site', valeur: 'pas_de_site', importance: 3 },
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

export const entreprises: Entreprise[] = [
  {
    ...base('entreprise', 1),
    nom: 'Les Jardins Verts',
    siret: '51238427900026',
    adresse: '12 chemin des Capelles',
    ville: 'Toulouse',
    departement: '31',
    secteur_code: '81.30Z',
    secteur_libelle: "Services d'aménagement paysager",
    effectif: '6 à 9 salariés',
    type_cible: 'tpe_pme',
    site_web: 'lesjardinsverts.fr',
    site_statut: 'renseigne',
    auto_completee: true,
    notes: null,
  },
  {
    ...base('entreprise', 2),
    nom: 'Maison Rivage',
    siret: '83412995600014',
    adresse: '4 quai de Verdun',
    ville: 'Montauban',
    departement: '82',
    secteur_code: '10.71C',
    secteur_libelle: 'Boulangerie et boulangerie-pâtisserie',
    effectif: '3 à 5 salariés',
    type_cible: 'tpe_pme',
    site_web: null,
    site_statut: 'pas_de_site',
    auto_completee: true,
    notes: null,
  },
  {
    ...base('entreprise', 3),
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
    notes: 'Cherche un renfort en sous-traitance pour des refontes.',
  },
  {
    ...base('entreprise', 4),
    nom: 'Atelier Nord',
    siret: '90123456700011',
    adresse: '27 rue des Arts',
    ville: 'Toulouse',
    departement: '31',
    secteur_code: '16.23Z',
    secteur_libelle: 'Fabrication de charpentes et autres menuiseries',
    effectif: '1 ou 2 salariés',
    type_cible: 'tpe_pme',
    site_web: 'ateliernord.fr',
    site_statut: 'renseigne',
    auto_completee: true,
    notes: null,
  },
  {
    ...base('entreprise', 5),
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
    notes: 'Ouverture d’un salon de thé prévue au printemps.',
  },
  {
    ...base('entreprise', 6),
    nom: 'Studio Forma',
    siret: '79845612300027',
    adresse: '8 place du Capitole',
    ville: 'Toulouse',
    departement: '31',
    secteur_code: '73.11Z',
    secteur_libelle: 'Activités des agences de publicité',
    effectif: '10 à 19 salariés',
    type_cible: 'agence',
    site_web: 'studioforma.fr',
    site_statut: 'renseigne',
    auto_completee: true,
    notes: null,
  },
  {
    ...base('entreprise', 7),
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
    notes: null,
  },
  {
    ...base('entreprise', 8),
    nom: 'Café des Halles',
    siret: '88234561900018',
    adresse: '3 place Victor Hugo',
    ville: 'Toulouse',
    departement: '31',
    secteur_code: '56.30Z',
    secteur_libelle: 'Débits de boissons',
    effectif: '3 à 5 salariés',
    type_cible: 'tpe_pme',
    site_web: null,
    site_statut: 'a_verifier',
    auto_completee: true,
    notes: null,
  },
]

/* ---------- Contacts ---------- */

const C = {
  claire: uuid('contact', 1),
  associe: uuid('contact', 2),
  julie: uuid('contact', 3),
  marc: uuid('contact', 4),
  sophie: uuid('contact', 5),
  thomas: uuid('contact', 6),
  lea: uuid('contact', 7),
  david: uuid('contact', 8),
  marion: uuid('contact', 9),
}

export const contacts: Contact[] = [
  { ...base('contact', 1), entreprise_id: E.jardinsVerts, prenom: 'Claire', nom: 'Dumas', fonction: 'Gérante', email: 'claire@jardins-verts.fr', telephone: '06 12 34 56 78', linkedin: 'in/clairedumas', est_principal: true },
  { ...base('contact', 2), entreprise_id: E.jardinsVerts, prenom: 'Paul', nom: 'Dumas', fonction: 'Associé', email: null, telephone: null, linkedin: null, est_principal: false },
  { ...base('contact', 3), entreprise_id: E.maisonRivage, prenom: 'Julie', nom: 'Rivière', fonction: 'Gérante', email: null, telephone: null, linkedin: null, est_principal: true },
  { ...base('contact', 4), entreprise_id: E.studioAlto, prenom: 'Marc', nom: 'Girard', fonction: 'Directeur de création', email: 'marc@studioalto.fr', telephone: null, linkedin: null, est_principal: true },
  { ...base('contact', 5), entreprise_id: E.atelierNord, prenom: 'Sophie', nom: 'Valmont', fonction: 'Artisane', email: 'contact@ateliernord.fr', telephone: '06 98 76 54 32', linkedin: null, est_principal: true },
  { ...base('contact', 6), entreprise_id: E.projetElan, prenom: 'Thomas', nom: 'Bernard', fonction: 'Porteur de projet', email: 'thomas.bernard@email.fr', telephone: null, linkedin: null, est_principal: true },
  { ...base('contact', 7), entreprise_id: E.studioForma, prenom: 'Léa', nom: 'Morel', fonction: 'Cheffe de projet', email: 'lea@studioforma.fr', telephone: null, linkedin: null, est_principal: true },
  { ...base('contact', 8), entreprise_id: E.projetHorizon, prenom: 'David', nom: 'Klein', fonction: 'Fondateur', email: null, telephone: '07 11 22 33 44', linkedin: null, est_principal: true },
  { ...base('contact', 9), entreprise_id: E.cafeHalles, prenom: 'Marion', nom: 'Petit', fonction: 'Gérante', email: 'bonjour@cafedeshalles.fr', telephone: null, linkedin: null, est_principal: true },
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
  offre_visee: null,
  date_signature: null,
  motif_perte: null,
  date_recontact: null,
  celebree: false,
}

export const opportunites: Opportunite[] = [
  { ...base('opportunite', 1, '2026-10-20T09:00:00+02:00'), ...opportuniteVide, entreprise_id: E.jardinsVerts, etape: 'proposition_envoyee', offre_visee: 'Refonte du site vitrine + demande de devis en ligne', montant: 7500, score: 70, raison_score: 'TPE · secteur visé · Occitanie', date_changement_etape: '2026-11-18T16:20:00+01:00' },
  { ...base('opportunite', 2, '2026-11-20T11:00:00+01:00'), ...opportuniteVide, entreprise_id: E.maisonRivage, etape: 'a_contacter', offre_visee: 'Site vitrine', montant: 2400, score: 100, raison_score: 'TPE · secteur visé · Occitanie · site absent', date_changement_etape: '2026-11-20T11:00:00+01:00' },
  { ...base('opportunite', 3, '2026-11-19T17:30:00+01:00'), ...opportuniteVide, entreprise_id: E.studioAlto, etape: 'a_contacter', offre_visee: 'Sous-traitance intégration', montant: 1200, score: 20, raison_score: 'Occitanie', date_changement_etape: '2026-11-19T09:00:00+01:00' },
  { ...base('opportunite', 4, '2026-10-28T09:00:00+01:00'), ...opportuniteVide, entreprise_id: E.atelierNord, etape: 'contacte', offre_visee: 'Refonte du site', montant: 4500, score: 70, raison_score: 'TPE · secteur visé · Occitanie', date_changement_etape: '2026-11-10T14:00:00+01:00' },
  { ...base('opportunite', 5, '2026-11-03T09:00:00+01:00'), ...opportuniteVide, entreprise_id: E.projetElan, etape: 'en_discussion', offre_visee: 'Site vitrine + identité', montant: 5500, score: 50, raison_score: 'Occitanie · site absent', date_changement_etape: '2026-11-17T10:00:00+01:00' },
  { ...base('opportunite', 6, '2026-10-15T09:00:00+02:00'), ...opportuniteVide, entreprise_id: E.studioForma, etape: 'signe', offre_visee: 'Sous-traitance webdesign', montant: 6400, score: 20, raison_score: 'Occitanie', date_changement_etape: '2026-11-18T09:30:00+01:00', date_signature: '2026-11-18', celebree: true },
  { ...base('opportunite', 7, '2026-10-22T09:00:00+02:00'), ...opportuniteVide, entreprise_id: E.projetHorizon, etape: 'pas_pour_cette_fois', offre_visee: 'Site vitrine', montant: 2500, score: 20, raison_score: 'Occitanie', date_changement_etape: '2026-11-12T17:00:00+01:00', motif_perte: 'Budget reporté', date_recontact: '2027-01-15' },
  { ...base('opportunite', 8, '2026-11-09T09:00:00+01:00'), ...opportuniteVide, entreprise_id: E.cafeHalles, etape: 'contacte', offre_visee: 'Site vitrine avec la carte et les horaires', montant: 1800, score: 50, raison_score: 'TPE · Occitanie', date_changement_etape: '2026-11-09T10:00:00+01:00' },
]

/* ---------- Échanges (historique) ---------- */

const echangeVide = { sens: null, duree_min: null, texte_origine: null }

export const echanges: Echange[] = [
  { ...base('echange', 1), ...echangeVide, opportunite_id: O.jardinsVerts, contact_id: C.claire, type: 'note', date: '2026-11-04T09:30:00+01:00', resume: 'Contact recommandé par Atelier Nord. Site actuel vieillissant, aucune demande de devis en ligne.' },
  { ...base('echange', 2), ...echangeVide, opportunite_id: O.jardinsVerts, contact_id: C.claire, type: 'appel', date: '2026-11-07T11:15:00+01:00', duree_min: 12, resume: 'Premier appel : intérêt confirmé, rendez-vous fixé au 14 novembre.' },
  { ...base('echange', 3), ...echangeVide, opportunite_id: O.jardinsVerts, contact_id: C.claire, type: 'rdv_sur_place', date: '2026-11-14T10:00:00+01:00', resume: 'Rendez-vous avec Claire et son associé : besoin d’un site plus clair et d’un formulaire de devis.' },
  { ...base('echange', 4), ...echangeVide, opportunite_id: O.jardinsVerts, contact_id: C.claire, type: 'email', sens: 'envoye', date: '2026-11-18T16:20:00+01:00', resume: 'Envoi de la proposition pour la refonte du site vitrine et la prise de demandes de devis en ligne.' },
  { ...base('echange', 5), ...echangeVide, opportunite_id: O.maisonRivage, contact_id: C.julie, type: 'rencontre', date: '2026-11-20T10:30:00+01:00', resume: 'Rencontrée au marché de Noël : veut un site pour le printemps.', texte_origine: 'Rencontré Julie, gérante de la boulangerie Maison Rivage à Montauban, veut un site pour le printemps, rappeler mi-décembre' },
  { ...base('echange', 6), ...echangeVide, opportunite_id: O.atelierNord, contact_id: C.sophie, type: 'email', sens: 'envoye', date: '2026-11-10T14:00:00+01:00', resume: 'Premier message de présentation avec deux exemples de sites d’artisans.' },
  { ...base('echange', 7), ...echangeVide, opportunite_id: O.projetElan, contact_id: C.thomas, type: 'visio', date: '2026-11-17T10:00:00+01:00', duree_min: 30, resume: 'Visio de découverte : ouverture prévue en avril, budget à préciser.' },
  { ...base('echange', 8), ...echangeVide, opportunite_id: O.studioForma, contact_id: C.lea, type: 'email', sens: 'recu', date: '2026-11-18T09:30:00+01:00', resume: 'Devis accepté, démarrage le 1er décembre.' },
  { ...base('echange', 9), ...echangeVide, opportunite_id: O.studioAlto, contact_id: C.marc, type: 'rencontre', date: '2026-11-19T17:00:00+01:00', resume: 'Rencontré au salon des indépendants : l’agence cherche un renfort pour des refontes.' },
  { ...base('echange', 10), ...echangeVide, opportunite_id: O.projetElan, contact_id: C.thomas, type: 'note', date: '2026-11-21T09:15:00+01:00', resume: 'Thomas hésite entre deux noms pour le salon de thé : attendre avant de parler identité.' },
  { ...base('echange', 11), ...echangeVide, opportunite_id: O.atelierNord, contact_id: C.sophie, type: 'appel', date: '2026-11-22T10:00:00+01:00', duree_min: 5, resume: 'Message laissé sur le répondeur, rappeler en début de semaine.' },
  { ...base('echange', 12), ...echangeVide, opportunite_id: O.cafeHalles, contact_id: C.marion, type: 'email', sens: 'envoye', date: '2026-11-09T10:00:00+01:00', resume: 'Premier message : proposition d’un site simple avec la carte et les horaires.' },
  // Rendez-vous à venir = échanges datés dans le futur (visio, sur place, appel)
  { ...base('echange', 13), ...echangeVide, opportunite_id: O.projetElan, contact_id: C.thomas, type: 'visio', date: '2026-11-24T14:30:00+01:00', duree_min: 45, resume: 'Présenter trois pistes de design pour le salon de thé.' },
  { ...base('echange', 14), ...echangeVide, opportunite_id: O.jardinsVerts, contact_id: C.claire, type: 'rdv_sur_place', date: '2026-11-26T10:00:00+01:00', resume: 'Présenter la proposition à Claire et Paul.' },
  { ...base('echange', 15), ...echangeVide, opportunite_id: O.atelierNord, contact_id: C.sophie, type: 'appel', date: '2026-11-27T11:15:00+01:00', resume: 'Point sur le budget et le calendrier.' },
]

/* ---------- Actions ---------- */

const actionVide = { heure: null, contexte: null, brouillon: null }

export const actions: Action[] = [
  { ...base('action', 1), ...actionVide, opportunite_id: O.atelierNord, contact_id: C.sophie, type: 'relance', date_prevue: '2026-11-20', statut: 'a_faire', origine: 'automatique', contexte: 'Premier message envoyé le 10 nov., pas de réponse depuis.', brouillon: 'Bonjour Sophie, je me permets de revenir vers vous au sujet de mon message du 10 novembre. Seriez-vous disponible pour un court appel cette semaine ?' },
  { ...base('action', 2), ...actionVide, opportunite_id: O.jardinsVerts, contact_id: C.claire, type: 'relance', date_prevue: '2026-11-22', statut: 'a_faire', origine: 'automatique', contexte: 'Proposition envoyée le 18 nov. Décision prise à deux avec l’associé.', brouillon: 'Bonjour Claire, avez-vous pu regarder la proposition avec Paul ? Je peux passer vous la présenter si c’est plus simple.' },
  { ...base('action', 3), ...actionVide, opportunite_id: O.maisonRivage, contact_id: C.julie, type: 'premier_contact', date_prevue: '2026-11-22', statut: 'a_faire', origine: 'automatique', contexte: 'Rencontrée au marché de Noël le 20 nov., veut un site pour le printemps.', brouillon: null },
  { ...base('action', 4), ...actionVide, opportunite_id: O.projetElan, contact_id: C.thomas, type: 'document_promis', date_prevue: '2026-11-22', heure: '14:30', statut: 'a_faire', origine: 'manuelle', contexte: 'Promis en visio : 3 exemples de sites de salons de thé.', brouillon: null },
  { ...base('action', 5), ...actionVide, opportunite_id: O.studioAlto, contact_id: C.marc, type: 'premier_contact', date_prevue: '2026-11-19', statut: 'reportee', origine: 'automatique', contexte: 'Agence repérée sur un salon, cherche du renfort.', brouillon: null },
  { ...base('action', 6, '2026-11-18T10:00:00+01:00'), ...actionVide, opportunite_id: O.studioForma, contact_id: C.lea, type: 'reponse', date_prevue: '2026-11-18', statut: 'faite', origine: 'automatique', contexte: 'Léa a accepté le devis.', brouillon: null },
]

/* ---------- Messages préparés ---------- */

export const messages: Message[] = [
  {
    ...base('message', 1, '2026-11-18T15:50:00+01:00'),
    opportunite_id: O.jardinsVerts,
    contact_id: C.claire,
    angle: 'Suite au rendez-vous du 14 nov., envoyer la proposition tant que le besoin est frais.',
    texte: 'Bonjour Claire, comme convenu, voici ma proposition pour la refonte de votre site, avec le formulaire de devis en ligne. Je reste disponible pour en parler avec Paul et vous.',
    statut: 'envoye',
  },
]

/* ---------- À savoir ---------- */

export const notesASavoir: NoteASavoir[] = [
  { ...base('note', 1), entreprise_id: E.jardinsVerts, contact_id: C.claire, texte: 'Joignable de préférence le matin (9 h – 12 h).' },
  { ...base('note', 2), entreprise_id: E.jardinsVerts, contact_id: null, texte: 'Décision prise à deux avec l’associé : prévoir un échange sur place.' },
  { ...base('note', 3), entreprise_id: E.jardinsVerts, contact_id: null, texte: 'Sensible au budget : proposer un paiement en deux fois.' },
]

/* ---------- Documents ---------- */

export const documents: Document[] = [
  { ...base('document', 1, '2026-11-18T16:20:00+01:00'), opportunite_id: O.jardinsVerts, nom: 'Proposition-Jardins-Verts.pdf', type: 'fichier', chemin_storage: `${DEMO_USER_ID}/proposition-jardins-verts.pdf`, url: null, description: 'PDF · Envoyé le 18 nov.' },
  { ...base('document', 2), opportunite_id: O.jardinsVerts, nom: 'Maquette de la page d’accueil', type: 'lien', chemin_storage: null, url: 'https://www.figma.com/', description: 'Lien Figma · prototype' },
]
