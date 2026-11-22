import { reglages } from '@/data/demo'
import type { Reglages } from '@/types/database'

/** Réglages de l'utilisateur (phase 1 : données fictives ; étape 3 : table reglages de Supabase) */
export function useReglages(): Reglages {
  return reglages
}
