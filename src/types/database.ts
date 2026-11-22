/**
 * Types des tables Supabase d'Ariane.
 * Ils reprennent exactement la section « Données » du CLAUDE.md :
 * les données fictives (src/data/) et, plus tard, les vraies tables utilisent les mêmes types,
 * pour que les écrans n'aient pas à changer au passage à Supabase.
 *
 * Conventions (identiques à ce que renvoie Supabase) :
 * - uuid → string
 * - date (jour seul) → string « AAAA-MM-JJ »
 * - timestamptz → string ISO 8601
 * - colonne facultative → `| null`
 */

export type Uuid = string
/** Jour seul, ex. « 2026-11-23 » */
export type DateJour = string
/** Date et heure ISO 8601, ex. « 2026-11-18T16:20:00+01:00 » */
export type Horodatage = string

/** Colonnes communes à toutes les tables */
export interface LigneBase {
  id: Uuid
  user_id: Uuid
  created_at: Horodatage
  updated_at: Horodatage
}

/* ---------- Valeurs possibles (enums) ---------- */

export type Rythme = 'quotidien' | 'hebdo'
export type JourSemaine = 'lundi' | 'mardi' | 'mercredi' | 'jeudi' | 'vendredi' | 'samedi' | 'dimanche'

export type TypeCritere = 'type_cible' | 'secteur' | 'zone' | 'effectif' | 'site'
export type Importance = 1 | 2 | 3

export type TypeCible = 'tpe_pme' | 'porteur_projet' | 'agence'
export type SiteStatut = 'renseigne' | 'pas_de_site' | 'a_verifier'

export type Etape =
  | 'a_contacter'
  | 'contacte'
  | 'en_discussion'
  | 'proposition_envoyee'
  | 'signe'
  | 'pas_pour_cette_fois'

export type TypeEchange = 'rencontre' | 'rdv_sur_place' | 'appel' | 'visio' | 'email' | 'note'
export type SensEchange = 'envoye' | 'recu'

export type TypeAction =
  | 'premier_contact'
  | 'relance'
  | 'reponse'
  | 'rdv_a_preparer'
  | 'proposition'
  | 'document_promis'
export type StatutAction = 'a_faire' | 'faite' | 'reportee'
export type OrigineAction = 'automatique' | 'manuelle'

export type StatutMessage = 'brouillon' | 'envoye'
export type TypeDocument = 'fichier' | 'lien'

/* ---------- Tables ---------- */

export interface Reglages extends LigneBase {
  offre: string | null
  rythme: Rythme
  jours: JourSemaine[]
  delai_relance: number // 7 par défaut
  objectif_mois: number | null
  parcours_termine: boolean
  prenom_affiche: string | null // « Bonjour Elise »
  nom_affiche: string | null // profil : « Elise B »
}

export interface Critere extends LigneBase {
  critere: TypeCritere
  valeur: string
  importance: Importance
}

export interface Entreprise extends LigneBase {
  nom: string
  siret: string | null
  adresse: string | null
  ville: string | null
  departement: string | null // code du département (« 31 »), fourni par l'API Recherche d'entreprises
  secteur_code: string | null
  secteur_libelle: string | null
  effectif: string | null
  type_cible: TypeCible | null
  site_web: string | null
  site_statut: SiteStatut
  auto_completee: boolean
  notes: string | null
}

export interface Contact extends LigneBase {
  entreprise_id: Uuid
  prenom: string | null
  nom: string | null
  fonction: string | null
  email: string | null
  telephone: string | null
  linkedin: string | null
  est_principal: boolean
}

export interface Opportunite extends LigneBase {
  entreprise_id: Uuid
  etape: Etape
  offre_visee: string | null
  montant: number | null
  score: number | null // sur 100, mis à jour au recalcul
  raison_score: string | null // ex. « TPE · secteur visé · site absent »
  date_changement_etape: Horodatage
  date_signature: DateJour | null
  motif_perte: string | null
  date_recontact: DateJour | null
  celebree: boolean
}

export interface Echange extends LigneBase {
  opportunite_id: Uuid
  contact_id: Uuid | null
  type: TypeEchange
  sens: SensEchange | null // seulement pour les emails
  date: Horodatage
  duree_min: number | null
  resume: string
  texte_origine: string | null
}

export interface Action extends LigneBase {
  opportunite_id: Uuid
  contact_id: Uuid | null
  type: TypeAction
  date_prevue: DateJour
  heure: string | null // « HH:MM »
  statut: StatutAction
  origine: OrigineAction
  contexte: string | null
  brouillon: string | null
}

export interface Message extends LigneBase {
  opportunite_id: Uuid
  contact_id: Uuid | null
  angle: string | null
  texte: string
  statut: StatutMessage
}

export interface NoteASavoir extends LigneBase {
  entreprise_id: Uuid
  contact_id: Uuid | null
  texte: string
}

export interface Document extends LigneBase {
  opportunite_id: Uuid
  nom: string
  type: TypeDocument
  chemin_storage: string | null // si type = fichier
  url: string | null // si type = lien
  description: string | null
}
