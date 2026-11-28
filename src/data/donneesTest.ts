/**
 * Script de données de test (développement uniquement) : copie les données fictives de demo.ts
 * dans le compte connecté, via le client Supabase et donc sous la RLS (aucun accès « admin »).
 * - Les identifiants sont recréés (deux comptes peuvent charger la démo sans conflit).
 * - Les dates sont décalées pour que la démo tombe aujourd'hui (comme en mémoire).
 * Ce ne sont que des données : le schéma, lui, ne change que par les migrations.
 */
import type { SupabaseClient } from '@supabase/supabase-js'

import { supabase } from '@/lib/supabase'
import * as demo from './demo'
import { decalerLigne, tables } from './memoire'

/** Ordre d'insertion : chaque table après celles qu'elle référence */
const ORDRE = [
  ['entreprises', demo.entreprises],
  ['contacts', demo.contacts],
  ['postes', demo.postes],
  ['opportunites', demo.opportunites],
  ['echanges', demo.echanges],
  ['actions', demo.actions],
  ['messages', demo.messages],
  ['notes_a_savoir', demo.notesASavoir],
  ['documents', demo.documents],
  ['criteres', demo.criteres],
] as const

export async function chargerDonneesTest(): Promise<void> {
  const { data } = await supabase.auth.getUser()
  const userId = data.user?.id
  if (!userId) throw new Error('Connectez-vous avant de charger les données de test.')

  // Nouvel identifiant pour chaque ligne de la démo ; les liens entre lignes suivent
  const nouveauxIds = new Map<string, string>()
  for (const [, lignes] of ORDRE) for (const l of lignes) nouveauxIds.set(l.id, crypto.randomUUID())

  const remplacer = (valeur: unknown): unknown => {
    if (typeof valeur !== 'string') return valeur
    if (valeur === demo.DEMO_USER_ID) return userId
    if (nouveauxIds.has(valeur)) return nouveauxIds.get(valeur)
    // Chemin de fichier « <user_id>/<fichier> »
    return valeur.startsWith(`${demo.DEMO_USER_ID}/`) ? valeur.replace(demo.DEMO_USER_ID, userId) : valeur
  }

  const client = supabase as unknown as SupabaseClient
  for (const [nom, lignes] of ORDRE) {
    // created_at est gardé (décalé) : l'évolution du montant en jeu s'en sert
    const aInserer = lignes.map((l) =>
      Object.fromEntries(Object.entries(decalerLigne(l)).map(([cle, v]) => [cle, remplacer(v)])),
    )
    const { error } = await client.from(nom).insert(aInserer)
    if (error) throw new Error(`Données de test : échec sur la table ${nom} (${error.message})`)
  }

  // Les écrans relisent les tables branchées sur Supabase
  await Promise.all(
    Object.values(tables).map((t) => ('recharger' in t ? t.recharger() : Promise.resolve())),
  )
}
