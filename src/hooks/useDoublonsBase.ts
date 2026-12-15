import { useEffect, useState } from 'react'

import { supabase } from '@/lib/supabase'

/*
 * Doublons tolérants aux fautes de frappe (PRD F1, « Doublons ») : la base compare les noms normalisés
 * avec une distance d'édition (extension fuzzystrmatch, migration 20261215140000_doublons_tolerants.sql).
 * « Bioiful Pain » retrouve « Biotiful Pain ». La comparaison faite dans l'application (mots en commun,
 * noms-entreprise.ts) reste en place : les deux résultats s'additionnent.
 * Appel lancé après une courte pause de frappe ; en cas d'erreur, liste vide (l'alerte n'est qu'une aide).
 */

const PAUSE_MS = 300

function useIdsDepuisBase(cle: string | null, appeler: () => PromiseLike<{ data: string[] | null; error: unknown }>) {
  const [resultat, setResultat] = useState<{ cle: string; ids: string[] } | null>(null)
  useEffect(() => {
    if (!cle) return
    let actif = true
    const minuteur = setTimeout(() => {
      void appeler().then(({ data, error }) => {
        if (actif) setResultat({ cle, ids: error || !data ? [] : data })
      })
    }, PAUSE_MS)
    return () => {
      actif = false
      clearTimeout(minuteur)
    }
    // appeler dépend des mêmes valeurs que cle
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cle])
  // Résultat d'une saisie précédente : ignoré tant que la nouvelle réponse n'est pas arrivée
  return cle && resultat?.cle === cle ? resultat.ids : []
}

/** Identifiants des entreprises dont le nom (affiché ou raison sociale) est proche, ou au même SIRET */
export function useDoublonsEntrepriseBase(params: {
  nom: string
  raisonSociale?: string | null
  siret?: string | null
  exclure?: string | null
  actif?: boolean
}): string[] {
  const { nom, raisonSociale, siret, exclure, actif = true } = params
  const cle = actif && nom.trim() ? JSON.stringify([nom.trim(), raisonSociale ?? '', siret ?? '', exclure ?? '']) : null
  return useIdsDepuisBase(cle, () =>
    supabase.rpc('doublons_entreprise', {
      p_nom: nom.trim(),
      ...(raisonSociale ? { p_raison_sociale: raisonSociale } : {}),
      ...(siret ? { p_siret: siret } : {}),
      ...(exclure ? { p_exclure: exclure } : {}),
    }),
  )
}

/** Identifiants des contacts au même email, ou dont « prénom nom » est proche */
export function useDoublonsContactBase(params: {
  prenom: string
  nom: string
  email: string
  actif?: boolean
}): string[] {
  const { prenom, nom, email, actif = true } = params
  const rempli = (prenom.trim() && nom.trim()) || email.trim()
  const cle = actif && rempli ? JSON.stringify([prenom.trim(), nom.trim(), email.trim()]) : null
  return useIdsDepuisBase(cle, () =>
    supabase.rpc('doublons_contact', {
      p_prenom: prenom.trim(),
      p_nom: nom.trim(),
      ...(email.trim() ? { p_email: email.trim() } : {}),
    }),
  )
}
