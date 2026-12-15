import { useCallback, useEffect, useRef, useState } from 'react'

import { supabase } from '@/lib/supabase'
import type { Etape } from '@/types/database'

/*
 * Données des Coulisses (PRD F8), lues directement dans Supabase et tenues à jour par Supabase Realtime :
 * chaque changement sur opportunites, actions ou agent_logs recharge le graphique concerné, sans recharger la page.
 * La base refuse ces données à un compte non administrateur (fonctions SQL et RLS) : voir la migration
 * 20261214155459_coulisses_temps_reel.sql.
 */

/** Section « Examen » (Coulisses) activée ? Interrupteur pour la retirer d'une version commercialisée. */
export const SECTION_EXAMEN = import.meta.env.VITE_SECTION_EXAMEN === 'true'

/** Le compte connecté est-il administrateur ? Réponse de la base (undefined pendant la vérification). */
export function useEstAdministrateur(): boolean | undefined {
  const [admin, setAdmin] = useState<boolean | undefined>(SECTION_EXAMEN ? undefined : false)
  useEffect(() => {
    if (!SECTION_EXAMEN) return
    let actif = true
    void supabase.rpc('est_administrateur').then(({ data, error }) => {
      if (actif) setAdmin(!error && data === true)
    })
    return () => {
      actif = false
    }
  }, [])
  return admin
}

export interface EtapeCoulisses {
  etape: Etape
  nombre: number
  montant: number
}

export interface SemaineCoulisses {
  /** Lundi de la semaine, « AAAA-MM-JJ » */
  semaine: string
  faites: number
}

export interface PassageAgent {
  id: string
  created_at: string
  nom_agent: string
  version: string
  modele: string | null
  statut: 'succes' | 'echec'
  duree_ms: number | null
  cout_usd: number | null
  erreur: string | null
}

export type EtatDirect = 'connexion' | 'en_direct' | 'coupe'
type Serie = 'etapes' | 'semaines' | 'journal'

/** Table modifiée → graphique à recharger */
const SERIE_DE_TABLE: Record<string, Serie> = { opportunites: 'etapes', actions: 'semaines', agent_logs: 'journal' }

export const NB_SEMAINES = 8

export function useCoulisses() {
  const [etapes, setEtapes] = useState<EtapeCoulisses[]>()
  const [semaines, setSemaines] = useState<SemaineCoulisses[]>()
  const [journal, setJournal] = useState<PassageAgent[]>()
  const [erreur, setErreur] = useState('')
  const [direct, setDirect] = useState<EtatDirect>('connexion')
  /** Dernière mise à jour reçue en direct (pour l'annoncer et la montrer) */
  const [derniereMaj, setDerniereMaj] = useState<{ serie: Serie; le: Date } | null>(null)
  const minuteurs = useRef<Partial<Record<Serie, ReturnType<typeof setTimeout>>>>({})

  const charger = useCallback(async (serie: Serie) => {
    if (serie === 'etapes') {
      const { data, error } = await supabase.rpc('coulisses_opportunites_par_etape')
      if (error) return setErreur(error.message)
      setEtapes(data.map((l) => ({ etape: l.etape, nombre: l.nombre, montant: Number(l.montant) })))
    } else if (serie === 'semaines') {
      const { data, error } = await supabase.rpc('coulisses_actions_par_semaine', { nb_semaines: NB_SEMAINES })
      if (error) return setErreur(error.message)
      setSemaines(data)
    } else {
      // 90 jours au plus (purge automatique du journal) : quelques centaines de lignes
      const { data, error } = await supabase
        .from('agent_logs')
        .select('id, created_at, nom_agent, version, statut, duree_ms, cout_usd, erreur, modele:entree->>modele')
        .order('created_at', { ascending: false })
        .limit(1000)
      if (error) return setErreur(error.message)
      setJournal(
        data.map((l) => ({
          ...l,
          modele: (l.modele as string | null) ?? l.version.split(' · ')[1] ?? null,
          cout_usd: l.cout_usd === null ? null : Number(l.cout_usd),
        })),
      )
    }
  }, [])

  useEffect(() => {
    void charger('etapes')
    void charger('semaines')
    void charger('journal')

    // Plusieurs changements d'affilée (ex. une carte déplacée + son score) : un seul rechargement
    const minuteursEnCours = minuteurs.current
    const programmer = (serie: Serie) => {
      clearTimeout(minuteursEnCours[serie])
      minuteursEnCours[serie] = setTimeout(() => {
        void charger(serie).then(() => setDerniereMaj({ serie, le: new Date() }))
      }, 300)
    }

    const canal = supabase.channel('coulisses')
    for (const table of Object.keys(SERIE_DE_TABLE)) {
      canal.on('postgres_changes', { event: '*', schema: 'public', table }, () => programmer(SERIE_DE_TABLE[table]))
    }
    canal.subscribe((etat) => {
      if (etat === 'SUBSCRIBED') setDirect('en_direct')
      else if (etat === 'CHANNEL_ERROR' || etat === 'TIMED_OUT' || etat === 'CLOSED') setDirect('coupe')
    })

    return () => {
      for (const m of Object.values(minuteursEnCours)) clearTimeout(m)
      void supabase.removeChannel(canal)
    }
  }, [charger])

  return { etapes, semaines, journal, erreur, direct, derniereMaj }
}
