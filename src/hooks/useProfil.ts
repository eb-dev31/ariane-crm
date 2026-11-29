import { useSyncExternalStore } from 'react'

import { signalerErreur } from '@/data/erreursDonnees'
import { supabase } from '@/lib/supabase'
import type { Profil } from '@/types/database'

/*
 * Profil et réglages de l'utilisateur connecté (table profils, une seule ligne : id = auth.users.id).
 * La ligne est créée par un trigger à l'inscription ; la RLS ne renvoie que la sienne.
 */

/** Valeurs affichées tant que le profil n'est pas chargé (mêmes valeurs par défaut que la base) */
const PROFIL_PAR_DEFAUT: Profil = {
  id: '',
  created_at: '',
  updated_at: '',
  prenom: '',
  nom: '',
  offre: null,
  rythme: null,
  jours: [],
  delai_relance: 7,
  parcours_termine: false,
  est_demo: false,
  persona_demo: null,
}

let profil: Profil = PROFIL_PAR_DEFAUT
let charge = false
const abonnes = new Set<() => void>()
const prevenir = () => abonnes.forEach((abonne) => abonne())

async function chargerProfil(utilisateurId: string | null) {
  charge = false
  profil = PROFIL_PAR_DEFAUT
  prevenir()
  if (!utilisateurId) return
  const { data, error } = await supabase.from('profils').select('*').eq('id', utilisateurId).maybeSingle()
  if (error) signalerErreur('Impossible de charger votre profil.', error)
  if (data) profil = data
  charge = true
  prevenir()
}

let utilisateurCourant: string | null = null
supabase.auth.onAuthStateChange((_evenement, session) => {
  const id = session?.user.id ?? null
  if (id === utilisateurCourant) return
  utilisateurCourant = id
  void chargerProfil(id)
})

const sAbonner = (abonne: () => void) => {
  abonnes.add(abonne)
  return () => abonnes.delete(abonne)
}

export function useProfil(): Profil {
  return useSyncExternalStore(sAbonner, () => profil)
}

/** Le profil est-il chargé ? (pour ne pas afficher « Bonjour » sans prénom pendant le chargement) */
export function useProfilCharge(): boolean {
  return useSyncExternalStore(sAbonner, () => charge)
}

/** Modifie le profil (affichage immédiat, puis enregistrement ; en cas d'échec, on relit la base) */
export async function modifierProfil(changements: Partial<Omit<Profil, 'id' | 'created_at' | 'updated_at'>>) {
  if (!profil.id) return
  profil = { ...profil, ...changements }
  prevenir()
  const { error } = await supabase.from('profils').update(changements).eq('id', profil.id)
  if (error) {
    signalerErreur('Votre profil n’a pas pu être enregistré. Réessayez dans un instant.', error)
    await chargerProfil(profil.id)
  }
}

/** Nom affiché dans le menu profil : « Elise B » (prénom + initiale du nom) */
export function nomAffiche(p: Pick<Profil, 'prenom' | 'nom'>): string {
  const initiale = p.nom.trim().charAt(0)
  return [p.prenom.trim(), initiale && `${initiale.toUpperCase()}`].filter(Boolean).join(' ') || 'Vous'
}
