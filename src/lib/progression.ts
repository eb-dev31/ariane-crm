import type { Action, Echange } from '@/types/database'
import { jourISO } from './dates'

/**
 * Nombre de jours actifs d'affilée.
 * Un jour est « actif » s'il contient au moins un échange saisi ou une action marquée faite.
 * Les rendez-vous à venir (échanges datés dans le futur) ne comptent pas.
 * Si aujourd'hui n'a pas encore d'activité, la série compte jusqu'à hier (elle n'est pas perdue avant la fin du jour).
 */
export function joursActifsDAffilee(echanges: Echange[], actions: Action[], aujourdHui = new Date()): number {
  const joursActifs = new Set<string>([
    ...echanges.filter((e) => new Date(e.date) <= aujourdHui).map((e) => jourISO(new Date(e.date))),
    ...actions.flatMap((a) => (a.statut === 'faite' && a.faite_le ? [jourISO(new Date(a.faite_le))] : [])),
  ])

  const curseur = new Date(aujourdHui)
  if (!joursActifs.has(jourISO(curseur))) curseur.setDate(curseur.getDate() - 1)

  let serie = 0
  while (joursActifs.has(jourISO(curseur))) {
    serie++
    curseur.setDate(curseur.getDate() - 1)
  }
  return serie
}
