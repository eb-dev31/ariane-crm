import { FunctionsHttpError } from '@supabase/supabase-js'

import { supabase } from '@/lib/supabase'
import type { SiteStatut, TypeAction, TypeCible, TypeEchange } from '@/types/database'

/** Modèles proposés pour l'agent « saisie en une phrase » (le choix final est noté dans docs/tests-ia.md) */
export const MODELES_IA = ['claude-sonnet-5-5', 'claude-haiku-5-5'] as const
export type ModeleIA = (typeof MODELES_IA)[number]

/** Fiche proposée par l'IA à partir d'une phrase (même forme que supabase/functions/ajout-une-phrase/prompt.ts) */
export interface PropositionIA {
  suffisant: boolean
  contact: { prenom: string | null; nom: string | null; fonction: string | null; email: string | null; telephone: string | null }
  entreprise: {
    nom: string | null
    ville: string | null
    type_cible: TypeCible | null
    site_statut: SiteStatut
    site_web: string | null
  }
  echange: { type: TypeEchange; date: string; resume: string } | null
  action: { type: TypeAction; date: string | null; contexte: string } | null
  opportunite: { offre_id: string | null; montant: number | null }
  notes: { texte: string; privee: boolean }[]
}

export interface ReponseIA {
  proposition: PropositionIA
  modele: string
  version: string
  duree_ms: number
}

/**
 * Envoie la phrase à l'Edge Function « ajout-une-phrase ». Rien n'est enregistré : la fiche revient pour validation.
 * Lève une erreur avec un message lisible si l'IA ne répond pas.
 */
export async function analyserPhrase(phrase: string, modele?: ModeleIA): Promise<ReponseIA> {
  return appeler<ReponseIA>('ajout-une-phrase', { phrase, modele })
}

/** Consignes de réécriture du message (mêmes clés que supabase/functions/preparer-message/prompt.ts) */
export type ConsigneReecriture = 'plus_court' | 'plus_chaleureux' | 'plus_formel' | 'tutoyer' | 'vouvoyer' | 'info'

export interface MessagePropose {
  angle: string
  message: string
}

/**
 * Demande à l'Edge Function « preparer-message » un angle d'approche et un message pour une carte,
 * ou, avec une consigne, la réécriture du message actuel. La fonction lit elle-même la fiche (sans
 * coordonnées ni notes privées) : l'application n'envoie que des identifiants et le texte à réécrire.
 */
export async function preparerMessage(demande: {
  opportunite_id: string
  contact_id: string | null
  consigne?: ConsigneReecriture
  angle?: string
  message?: string
  info?: string
}): Promise<MessagePropose> {
  return appeler<MessagePropose>('preparer-message', demande)
}

/** Appelle une Edge Function ; lève une erreur avec un message lisible si elle échoue */
async function appeler<T>(fonction: string, corps: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke<T>(fonction, { body: corps })
  if (error) {
    let detail = error.message
    if (error instanceof FunctionsHttpError) {
      const reponse = await error.context.json().catch(() => null)
      if (reponse?.erreur) detail = reponse.erreur
    }
    throw new Error(detail)
  }
  if (!data) throw new Error('Réponse vide')
  return data
}
