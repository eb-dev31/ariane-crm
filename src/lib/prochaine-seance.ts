import type { JourSemaine, Profil, TypeAction } from '@/types/database'
import { jourISO, lireJour } from './dates'

/** getDay() de JavaScript : 0 = dimanche */
const NUMERO_JOUR: Record<JourSemaine, number> = {
  dimanche: 0,
  lundi: 1,
  mardi: 2,
  mercredi: 3,
  jeudi: 4,
  vendredi: 5,
  samedi: 6,
}

const estSeance = (date: Date, profil: Pick<Profil, 'rythme' | 'jours'>) => {
  const jour = date.getDay()
  if (profil.rythme === 'hebdo' && profil.jours.length > 0) return profil.jours.some((j) => NUMERO_JOUR[j] === jour)
  // Chaque jour, ou rythme pas encore choisi : du lundi au vendredi
  return jour !== 0 && jour !== 6
}

/**
 * Date proposée pour une action quand la phrase n'en donne pas (règle, pas IA) :
 * la première séance de prospection après aujourd'hui, selon le rythme (chaque jour = jours ouvrés,
 * ou les jours choisis). Pour une relance, on attend d'abord le délai de relance (7 jours par défaut),
 * compté depuis la date de l'échange (« AAAA-MM-JJ ») s'il y en a un, sinon depuis aujourd'hui.
 * Jamais avant demain : un échange ancien donne la prochaine séance.
 */
export function dateSelonRythme(
  type: TypeAction,
  profil: Pick<Profil, 'rythme' | 'jours' | 'delai_relance'>,
  aujourdhui: Date = new Date(),
  dateEchange: string | null = null,
): string {
  const demain = new Date(aujourdhui.getFullYear(), aujourdhui.getMonth(), aujourdhui.getDate() + 1)
  let date = demain
  if (type === 'relance') {
    const depart = dateEchange ? lireJour(dateEchange) : new Date(demain.getTime() - 86_400_000)
    date = new Date(depart.getFullYear(), depart.getMonth(), depart.getDate() + Math.max(1, profil.delai_relance))
    if (date < demain) date = demain
  }
  for (let i = 0; i < 14 && !estSeance(date, profil); i++) date.setDate(date.getDate() + 1)
  return jourISO(date)
}
