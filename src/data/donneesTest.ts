/**
 * Script de données de test (développement uniquement) : copie les données fictives de demo.ts
 * dans le compte connecté, via le client Supabase et donc sous la RLS (aucun accès « admin »).
 * - Les identifiants sont recréés (deux comptes peuvent charger la démo sans conflit).
 * - Les dates sont décalées pour que la démo tombe aujourd'hui (comme en mémoire).
 * Ce ne sont que des données : le schéma, lui, ne change que par les migrations.
 */
import type { SupabaseClient } from '@supabase/supabase-js'

import { supabase } from '@/lib/supabase'
import type { LigneBase } from '@/types/database'
import * as demo from './demo'
import { decalerLigne, tables } from './memoire'

type Ordre = (readonly [string, readonly LigneBase[]])[]

/** Ordre d'insertion : chaque table après celles qu'elle référence */
const ORDRE: Ordre = [
  ['offres', demo.offres],
  ['entreprises', demo.entreprises],
  ['contacts', [...demo.contacts, ...demo.porteurSansEntreprise.contacts]],
  ['postes', demo.postes],
  ['opportunites', [...demo.opportunites, ...demo.porteurSansEntreprise.opportunites]],
  ['echanges', [...demo.echanges, ...demo.porteurSansEntreprise.echanges]],
  ['actions', [...demo.actions, ...demo.porteurSansEntreprise.actions]],
  ['messages', demo.messages],
  ['notes_a_savoir', demo.notesASavoir],
  ['documents', demo.documents],
  ['criteres', demo.criteres],
]

/** Seulement le porteur de projet sans entreprise (pour un compte qui a déjà les autres données de test) */
const ORDRE_PORTEUR: Ordre = [
  ['contacts', demo.porteurSansEntreprise.contacts],
  ['opportunites', demo.porteurSansEntreprise.opportunites],
  ['echanges', demo.porteurSansEntreprise.echanges],
  ['actions', demo.porteurSansEntreprise.actions],
]

/**
 * Remise à zéro du compte démo (PRD F6), à lancer à la main avant la soutenance : efface ses fichiers et ses données
 * (fonction reinitialiser_compte_demo, refusée par la base à tout compte non « démo »), puis recharge le jeu fictif
 * avec des dates recalées sur aujourd'hui. Les autres comptes ne sont jamais touchés.
 */
export async function reinitialiserCompteDemo(): Promise<void> {
  const { data } = await supabase.auth.getUser()
  const userId = data.user?.id
  if (!userId) throw new Error('Connectez-vous avec le compte démo.')

  // Fichiers du dossier privé du compte (Storage), avant les lignes qui les décrivent
  const { data: fichiers } = await supabase.storage.from('documents').list(userId, { limit: 1000 })
  if (fichiers?.length) {
    await supabase.storage.from('documents').remove(fichiers.map((f) => `${userId}/${f.name}`))
  }

  const { error } = await supabase.rpc('reinitialiser_compte_demo')
  if (error) throw new Error(`Remise à zéro refusée : ${error.message}`)
  await chargerDonneesTest('tout')
}

export async function chargerDonneesTest(quoi: 'tout' | 'porteur' = 'tout'): Promise<void> {
  const ordre = quoi === 'tout' ? ORDRE : ORDRE_PORTEUR
  const { data } = await supabase.auth.getUser()
  const userId = data.user?.id
  if (!userId) throw new Error('Connectez-vous avant de charger les données de test.')

  // Nouvel identifiant pour chaque ligne de la démo ; les liens entre lignes suivent
  const nouveauxIds = new Map<string, string>()
  for (const [, lignes] of ordre) for (const l of lignes) nouveauxIds.set(l.id, crypto.randomUUID())

  const remplacer = (valeur: unknown): unknown => {
    if (typeof valeur !== 'string') return valeur
    if (valeur === demo.DEMO_USER_ID) return userId
    if (nouveauxIds.has(valeur)) return nouveauxIds.get(valeur)
    // Chemin de fichier « <user_id>/<fichier> »
    return valeur.startsWith(`${demo.DEMO_USER_ID}/`) ? valeur.replace(demo.DEMO_USER_ID, userId) : valeur
  }

  const client = supabase as unknown as SupabaseClient
  for (const [nom, lignes] of ordre) {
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
