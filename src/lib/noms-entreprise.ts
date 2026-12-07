/**
 * Comparer des noms d'entreprise : nom affiché (saisi par l'utilisateur), raison sociale officielle
 * et enseignes. Sert à l'alerte « Nom officiel : … » et à la détection de doublons.
 */
import type { Entreprise } from '@/types/database'

/** Formes juridiques et mots vides ignorés dans la comparaison */
const MOTS_IGNORES = new Set([
  'sarl', 'sas', 'sasu', 'eurl', 'sa', 'sci', 'snc', 'scop', 'scp', 'selarl', 'ei', 'eirl', 'earl', 'gaec',
  'et', 'de', 'du', 'des', 'la', 'le', 'les', 'l', 'd', 'au', 'aux',
])

/** Mots significatifs d'un nom : sans accents, casse, ponctuation, forme juridique ni mots vides */
function mots(nom: string | null | undefined): string[] {
  if (!nom) return []
  return nom
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((m) => m && !MOTS_IGNORES.has(m))
}

/**
 * Deux noms désignent-ils probablement la même entreprise ? Oui quand tous les mots significatifs du
 * plus court se retrouvent dans l'autre (« Au Bon Pain » / « SARL Boulangerie Au Bon Pain »).
 */
export function nomsProches(a: string | null | undefined, b: string | null | undefined): boolean {
  const [court, long] = [mots(a), mots(b)].sort((x, y) => x.length - y.length)
  if (court.length === 0) return false
  // Un seul mot très court (« A2 ») ne suffit pas à rapprocher deux entreprises
  if (court.length === 1 && court[0].length < 3) return court.join() === long.join()
  const ensemble = new Set(long)
  return court.every((m) => ensemble.has(m))
}

/** Le nom saisi correspond-il à l'un des noms officiels (raison sociale, enseignes, nom complet) ? */
export function nomCorrespond(nomSaisi: string, nomsOfficiels: (string | null | undefined)[]): boolean {
  return nomsOfficiels.some((officiel) => nomsProches(nomSaisi, officiel))
}

type EntrepriseComparee = Pick<Entreprise, 'nom' | 'raison_sociale' | 'siret'> & { id?: string }

/**
 * Entreprises déjà enregistrées qui sont peut-être la même : même SIRET, ou un nom (affiché ou
 * raison sociale) proche de l'un des deux noms de l'entreprise comparée. Les entreprises archivées
 * comptent aussi (on peut vouloir les ressortir plutôt qu'en créer une nouvelle).
 */
export function doublonsPossibles<T extends Pick<Entreprise, 'id' | 'nom' | 'raison_sociale' | 'siret'>>(
  entreprise: EntrepriseComparee,
  enregistrees: T[],
): T[] {
  const noms = [entreprise.nom, entreprise.raison_sociale]
  return enregistrees.filter((autre) => {
    if (autre.id === entreprise.id) return false
    if (entreprise.siret && autre.siret === entreprise.siret) return true
    return noms.some((n) => nomsProches(n, autre.nom) || nomsProches(n, autre.raison_sociale))
  })
}
