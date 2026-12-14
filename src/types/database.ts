/**
 * Types des tables d'Ariane, dérivés des types générés par Supabase (src/types/supabase.ts).
 * Le schéma de supabase/migrations/ fait foi : ne jamais redéfinir une table à la main ici,
 * régénérer supabase.ts après chaque migration.
 *
 * Conventions (celles de Supabase) :
 * - uuid → string
 * - date (jour seul) → string « AAAA-MM-JJ »
 * - timestamptz → string ISO 8601
 * - time → string « HH:MM:SS »
 * - colonne facultative → `| null`
 */
import type { Enums, Tables } from './supabase'

export type Uuid = string
/** Jour seul, ex. « 2026-11-23 » */
export type DateJour = string
/** Date et heure ISO 8601, ex. « 2026-11-18T16:20:00+01:00 » */
export type Horodatage = string

/** Colonnes communes à toutes les tables rattachées à un utilisateur (toutes sauf profils) */
export interface LigneBase {
  id: Uuid
  user_id: Uuid
  created_at: Horodatage
  updated_at: Horodatage
}

/* ---------- Valeurs possibles (enums) ---------- */

export type Rythme = Enums<'rythme'>
export type JourSemaine = Enums<'jour_semaine'>
export type TypeCritere = Enums<'type_critere'>
export type TypeCible = Enums<'type_cible'>
export type SiteStatut = Enums<'site_statut'>
export type StatutPoste = Enums<'statut_poste'>
export type Etape = Enums<'etape'>
export type DelaiRelanceRefus = Enums<'delai_relance_refus'>
export type TypeEchange = Enums<'type_echange'>
export type SensEchange = Enums<'sens_echange'>
export type TypeAction = Enums<'type_action'>
export type StatutAction = Enums<'statut_action'>
export type OrigineAction = Enums<'origine_action'>
export type StatutMessage = Enums<'statut_message'>
export type TypeDocument = Enums<'type_document'>
/** Signaux de potentiel, cochés par l'utilisateur sur la fiche après un échange */
export type SignalPotentiel = Enums<'signal_potentiel'>
export type CanalContact = Enums<'canal_contact'>

/* ---------- Tables ---------- */

/** L'utilisateur et ses réglages (id = auth.users.id, pas de user_id) */
export type Profil = Tables<'profils'>
/** Une offre de l'utilisateur (1 à 5) ; sa description est envoyée à l'IA */
export type Offre = Tables<'offres'>
/** Critère du client idéal ; offre_id vide = commun à toutes les offres ; choix multiple = plusieurs lignes */
export type Critere = Tables<'criteres'>
export type Entreprise = Tables<'entreprises'>
/** Une personne : son entreprise et sa fonction sont dans `postes` */
export type Contact = Tables<'contacts'>
/** Lien daté contact ↔ entreprise, avec la fonction (un seul poste actif par contact) */
export type Poste = Tables<'postes'>
/** Une carte du kanban, rattachée à une offre ; son contact principal est `contact_id` ; score = score affiché (combiné) */
export type Opportunite = Tables<'opportunites'>
/** Rattaché à un contact ou à une entreprise ; la carte (opportunite_id) est facultative */
export type Echange = Tables<'echanges'>
export type Action = Tables<'actions'>
/** Message préparé ; le brouillon d'une action est le message lié par action_id */
export type Message = Tables<'messages'>
/** Note « À savoir » ; privee = true : jamais envoyée à l'IA */
export type NoteASavoir = Tables<'notes_a_savoir'>
export type Document = Tables<'documents'>
export type NePlusContacter = Tables<'ne_plus_contacter'>
export type Suggestion = Tables<'suggestions'>
