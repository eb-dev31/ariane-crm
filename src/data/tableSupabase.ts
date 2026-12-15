/**
 * Une table Supabase vue par les écrans exactement comme une table en mémoire (même interface que memoire.ts) :
 * - lecture : la table est chargée une fois (select *, la RLS ne renvoie que les lignes de l'utilisateur),
 *   puis gardée en cache ; pas de temps réel (hors périmètre V1) ;
 * - écriture : le changement s'affiche tout de suite, puis part dans la base ; en cas d'échec,
 *   la table est rechargée depuis la base et un message s'affiche (voir erreursDonnees).
 *
 * Choix technique : ce « cache + écriture optimiste » évite de réécrire chaque écran en asynchrone
 * et garde une interface réactive, sans bibliothèque supplémentaire.
 */
import type { SupabaseClient } from '@supabase/supabase-js'

import { supabase } from '@/lib/supabase'
import type { Database } from '@/types/supabase'
import type { LigneBase } from '@/types/database'
import { signalerErreur } from './erreursDonnees'
import type { TableEnMemoire } from './memoire'

export type NomTable = keyof Database['public']['Tables']
export type EtatChargement = 'attente' | 'chargement' | 'pret' | 'erreur'

export interface TableSupabase<T extends LigneBase> extends TableEnMemoire<T> {
  etat: () => EtatChargement
  /** Relit la table depuis la base */
  recharger: () => Promise<void>
}

/*
 * Client non typé, réservé à ce module : le nom de table est générique ici (les types précis
 * des lignes sont garantis par T, dérivé des types générés).
 */
const client = supabase as unknown as SupabaseClient

/* Utilisateur connecté, utilisé pour remplir user_id à l'ajout */
let utilisateurId: string | null = null
const toutesLesTables = new Set<TableSupabase<LigneBase>>()
/* File des écritures, envoyées une par une dans l'ordre */
let fileEcritures: Promise<void> = Promise.resolve()

supabase.auth.onAuthStateChange((_evenement, session) => {
  const nouvel = session?.user.id ?? null
  if (nouvel === utilisateurId) return
  utilisateurId = nouvel
  // Changement de compte ou déconnexion : on oublie les données de l'ancien compte
  for (const t of toutesLesTables) void t.recharger()
})

/** Attend que les écritures en cours soient parties dans la base (pour relire ce qu'un trigger y a ajouté) */
export function apresEcritures(): Promise<void> {
  return fileEcritures
}

export function tableSupabase<T extends LigneBase>(nom: NomTable): TableSupabase<T> {
  let lignes: T[] = []
  let etat: EtatChargement = 'attente'
  const abonnes = new Set<() => void>()
  const prevenir = () => abonnes.forEach((abonne) => abonne())

  async function recharger() {
    if (!utilisateurId) {
      lignes = []
      etat = 'attente'
      prevenir()
      return
    }
    etat = 'chargement'
    prevenir()
    const { data, error } = await client.from(nom).select('*')
    if (error) {
      etat = 'erreur'
      signalerErreur(`Impossible de charger les données (${nom}).`, error)
    } else {
      lignes = (data ?? []) as T[]
      etat = 'pret'
    }
    prevenir()
  }

  /**
   * Envoie une écriture, dans l'ordre où elles ont été faites (file unique pour toutes les tables :
   * un poste n'est jamais envoyé avant le contact qu'il relie). En cas d'échec, revient à l'état de la base.
   */
  function ecrire(requete: () => PromiseLike<{ error: unknown }>) {
    fileEcritures = fileEcritures.then(async () => {
      const { error } = await requete()
      if (error) {
        signalerErreur('La modification n’a pas pu être enregistrée. Réessayez dans un instant.', error)
        await recharger()
      }
    })
  }

  const table: TableSupabase<T> = {
    lire: () => lignes,
    etat: () => etat,
    recharger,
    sAbonner(abonne) {
      abonnes.add(abonne)
      if (etat === 'attente' && utilisateurId) void recharger()
      return () => abonnes.delete(abonne)
    },
    ajouter(ligne) {
      if (!utilisateurId) throw new Error('Ajout impossible : aucun utilisateur connecté.')
      const maintenant = new Date().toISOString()
      // L'identifiant est créé ici pour pouvoir relier tout de suite les lignes entre elles
      const nouvelle = {
        ...ligne,
        id: crypto.randomUUID(),
        user_id: utilisateurId,
        created_at: maintenant,
        updated_at: maintenant,
      } as T
      lignes = [...lignes, nouvelle]
      prevenir()
      ecrire(() => client.from(nom).insert(nouvelle))
      return nouvelle
    },
    modifier(id, changements) {
      const maintenant = new Date().toISOString()
      lignes = lignes.map((l) => (l.id === id ? { ...l, ...changements, updated_at: maintenant } : l))
      prevenir()
      // updated_at est aussi mis à jour par un trigger dans la base
      ecrire(() => client.from(nom).update(changements as Record<string, unknown>).eq('id', id))
    },
    supprimer(garder) {
      const ids = lignes.filter((l) => !garder(l)).map((l) => l.id)
      if (ids.length === 0) return
      lignes = lignes.filter(garder)
      prevenir()
      ecrire(() => client.from(nom).delete().in('id', ids))
    },
  }
  toutesLesTables.add(table as unknown as TableSupabase<LigneBase>)
  return table
}
