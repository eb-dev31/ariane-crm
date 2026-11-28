import type { Etape, TypeAction, TypeCible, TypeEchange } from './database'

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
