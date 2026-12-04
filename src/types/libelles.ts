import type { Etape, SiteStatut, TypeAction, TypeCible, TypeEchange } from './database'

/** Libellés affichés dans l'interface pour les valeurs stockées en base */

export const LIBELLES_ETAPE: Record<Etape, string> = {
  a_contacter: 'À contacter',
  contacte: 'Contacté',
  en_discussion: 'En discussion',
  proposition_envoyee: 'Proposition envoyée',
  signe: 'Signé',
  pas_pour_cette_fois: 'Pas pour cette fois',
}

/** Ordre des colonnes du kanban */
export const ORDRE_ETAPES: Etape[] = [
  'a_contacter',
  'contacte',
  'en_discussion',
  'proposition_envoyee',
  'signe',
  'pas_pour_cette_fois',
]

export const LIBELLES_TYPE_CIBLE: Record<TypeCible, string> = {
  tpe_pme: 'TPE/PME',
  porteur_projet: 'Porteur de projet',
  agence: 'Agence',
  esn: 'ESN',
}

export const LIBELLES_SITE_STATUT: Record<SiteStatut, string> = {
  renseigne: 'Site existant',
  pas_de_site: 'Pas de site',
  a_refaire: 'Site à refaire',
  a_verifier: 'Site à vérifier',
}

export const LIBELLES_TYPE_ECHANGE: Record<TypeEchange, string> = {
  rencontre: 'Rencontre',
  rdv_sur_place: 'Rendez-vous sur place',
  appel: 'Appel',
  visio: 'Visio',
  email: 'Email',
  note: 'Note',
}

export const LIBELLES_TYPE_ACTION: Record<TypeAction, string> = {
  premier_contact: 'Premier contact',
  relance: 'Relance',
  reponse: 'Réponse',
  rdv_a_preparer: 'Rendez-vous à préparer',
  proposition: 'Proposition',
  document_promis: 'Document promis',
  autre: 'Autre',
}

/**
 * Tranches d'effectif salarié de l'INSEE, dans l'ordre (colonne entreprises.effectif, code sur 2 caractères),
 * telles que renvoyées par l'API Recherche d'entreprises.
 */
export const TRANCHES_EFFECTIF: [code: string, libelle: string][] = [
  ['NN', 'Sans salarié'],
  ['00', '0 salarié'],
  ['01', '1 ou 2 salariés'],
  ['02', '3 à 5 salariés'],
  ['03', '6 à 9 salariés'],
  ['11', '10 à 19 salariés'],
  ['12', '20 à 49 salariés'],
  ['21', '50 à 99 salariés'],
  ['22', '100 à 199 salariés'],
  ['31', '200 à 249 salariés'],
  ['32', '250 à 499 salariés'],
  ['41', '500 à 999 salariés'],
  ['42', '1 000 à 1 999 salariés'],
  ['51', '2 000 à 4 999 salariés'],
  ['52', '5 000 à 9 999 salariés'],
  ['53', '10 000 salariés et plus'],
]

/** Libellé d'un code d'effectif (le code lui-même s'il est inconnu) */
export function libelleEffectif(code: string | null): string | null {
  return code === null ? null : (TRANCHES_EFFECTIF.find(([c]) => c === code)?.[1] ?? code)
}
