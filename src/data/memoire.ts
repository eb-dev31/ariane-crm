/**
 * Phase 1 : les tables fictives vivent en mémoire (copie de demo.ts).
 * Les changements tiennent tant que la page n'est pas rechargée.
 * Étape 3 : les hooks liront et écriront dans Supabase, avec la même interface, sans toucher aux écrans.
 */
import * as demo from './demo'
import type { LigneBase } from '@/types/database'

export interface TableEnMemoire<T extends LigneBase> {
  lire: () => T[]
  sAbonner: (abonne: () => void) => () => void
  ajouter: (ligne: Omit<T, keyof LigneBase>) => T
  modifier: (id: string, changements: Partial<T>) => void
  supprimer: (garder: (ligne: T) => boolean) => void
}

function table<T extends LigneBase>(initiales: T[]): TableEnMemoire<T> {
  let lignes = structuredClone(initiales)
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

export const tables = {
  criteres: table(demo.criteres),
  entreprises: table(demo.entreprises),
  contacts: table(demo.contacts),
  opportunites: table(demo.opportunites),
  echanges: table(demo.echanges),
  actions: table(demo.actions),
  messages: table(demo.messages),
  notesASavoir: table(demo.notesASavoir),
  documents: table(demo.documents),
}
