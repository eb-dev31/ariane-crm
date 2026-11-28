import { profil } from '@/data/demo'
import type { Profil } from '@/types/database'

/** Profil et réglages de l'utilisateur (phase 1 : données fictives ; étape 3 : table profils de Supabase) */
export function useProfil(): Profil {
  return profil
}

/** Nom affiché dans le menu profil : « Elise B » (prénom + initiale du nom) */
export function nomAffiche(p: Pick<Profil, 'prenom' | 'nom'>): string {
  const initiale = p.nom.trim().charAt(0)
  return [p.prenom.trim(), initiale && `${initiale.toUpperCase()}`].filter(Boolean).join(' ') || 'Vous'
}
