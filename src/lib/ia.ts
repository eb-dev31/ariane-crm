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
  const { data, error } = await supabase.functions.invoke<ReponseIA>('ajout-une-phrase', { body: { phrase, modele } })
  if (error) {
    let detail = error.message
    if (error instanceof FunctionsHttpError) {
      const corps = await error.context.json().catch(() => null)
      if (corps?.erreur) detail = corps.erreur
    }
    throw new Error(detail)
  }
  if (!data) throw new Error('Réponse vide')
  return data
}
