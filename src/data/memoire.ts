/**
 * Phase 1 : les tables fictives vivent en mémoire (copie de demo.ts).
 * Les changements tiennent tant que la page n'est pas rechargée.
 * Étape 3 : les hooks liront et écriront dans Supabase, avec la même interface, sans toucher aux écrans.
 */
import * as demo from './demo'
import { tableSupabase } from './tableSupabase'
import type { Action, Contact, Entreprise, LigneBase, Message, Opportunite, Poste } from '@/types/database'

export interface TableEnMemoire<T extends LigneBase> {
  lire: () => T[]
  sAbonner: (abonne: () => void) => () => void
  ajouter: (ligne: Omit<T, keyof LigneBase>) => T
  modifier: (id: string, changements: Partial<T>) => void
  supprimer: (garder: (ligne: T) => boolean) => void
}

/**
 * Les données de démo sont écrites comme si on était le 22 novembre 2026.
 * À l'ouverture, toutes leurs dates sont décalées pour que ce jour de référence tombe aujourd'hui :
 * la démo garde ainsi des actions du jour, des retards et des rendez-vous à venir, quel que soit le jour.
 * (Les dates écrites dans les textes, comme « envoyé le 10 nov. », ne bougent pas.)
 */
const JOUR_REFERENCE_DEMO = new Date(2026, 10, 22)
const JOUR_MS = 24 * 60 * 60 * 1000
const debutDuJour = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
const DECALAGE_JOURS = Math.round((debutDuJour(new Date()).getTime() - JOUR_REFERENCE_DEMO.getTime()) / JOUR_MS)

const deuxChiffres = (n: number) => String(n).padStart(2, '0')

/** Décale de DECALAGE_JOURS une date « AAAA-MM-JJ » ou le début d'une date-heure ISO, sans toucher à l'heure */
function decalerDate(valeur: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})(.*)$/.exec(valeur)
  if (!m || DECALAGE_JOURS === 0) return valeur
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + DECALAGE_JOURS)
  return `${d.getFullYear()}-${deuxChiffres(d.getMonth() + 1)}-${deuxChiffres(d.getDate())}${m[4]}`
}

const EST_UNE_DATE = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})?)?$/

export function decalerLigne<T extends LigneBase>(ligne: T): T {
  const copie = { ...ligne } as Record<string, unknown>
  for (const [cle, valeur] of Object.entries(copie)) {
    if (typeof valeur === 'string' && EST_UNE_DATE.test(valeur)) copie[cle] = decalerDate(valeur)
  }
  return copie as unknown as T
}

function table<T extends LigneBase>(initiales: T[]): TableEnMemoire<T> {
  let lignes = structuredClone(initiales).map(decalerLigne)
  const abonnes = new Set<() => void>()
  const prevenir = () => abonnes.forEach((abonne) => abonne())

  return {
    lire: () => lignes,
    sAbonner(abonne) {
      abonnes.add(abonne)
      return () => abonnes.delete(abonne)
    },
    ajouter(ligne) {
      const maintenant = new Date().toISOString()
      const nouvelle = {
        ...ligne,
        id: crypto.randomUUID(),
        user_id: demo.DEMO_USER_ID,
        created_at: maintenant,
        updated_at: maintenant,
      } as T
      lignes = [...lignes, nouvelle]
      prevenir()
      return nouvelle
    },
    modifier(id, changements) {
      const maintenant = new Date().toISOString()
      lignes = lignes.map((l) => (l.id === id ? { ...l, ...changements, updated_at: maintenant } : l))
      prevenir()
    },
    /** Garde seulement les lignes pour lesquelles `garder` renvoie true */
    supprimer(garder) {
      lignes = lignes.filter(garder)
      prevenir()
    },
  }
}

/**
 * Tables lues par les écrans. Passage à Supabase écran par écran :
 * - Opportunités : entreprises, contacts, postes, opportunités, actions, messages → Supabase ;
 * - le reste est encore en mémoire, en attendant la fiche prospect et le tableau de bord.
 */
export const tables = {
  criteres: table(demo.criteres),
  entreprises: tableSupabase<Entreprise>('entreprises'),
  contacts: tableSupabase<Contact>('contacts'),
  postes: tableSupabase<Poste>('postes'),
  opportunites: tableSupabase<Opportunite>('opportunites'),
  echanges: table(demo.echanges),
  actions: tableSupabase<Action>('actions'),
  messages: tableSupabase<Message>('messages'),
  notesASavoir: table(demo.notesASavoir),
  documents: table(demo.documents),
}
