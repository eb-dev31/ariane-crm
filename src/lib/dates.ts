/** Fonctions de dates en français */

const FORMAT_LONG = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

const FORMAT_COURT = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

function majuscule(texte: string): string {
  return texte.charAt(0).toUpperCase() + texte.slice(1)
}

/** « Dimanche 22 novembre 2026 » */
export function dateLongue(date: Date = new Date()): string {
  return majuscule(FORMAT_LONG.format(date))
}

/** « Dim. 22 nov. 2026 » */
export function dateCourte(date: Date = new Date()): string {
  return majuscule(FORMAT_COURT.format(date))
}

/** Jour local au format « AAAA-MM-JJ » (même format que les colonnes date de Supabase) */
export function jourISO(date: Date): string {
  const a = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const j = String(date.getDate()).padStart(2, '0')
  return `${a}-${m}-${j}`
}

const FORMAT_JOUR_MOIS = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' })
const FORMAT_JOUR_MOIS_ANNEE = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })

/** Lit une date « AAAA-MM-JJ » comme un jour local (sans décalage de fuseau) */
export function lireJour(jour: string): Date {
  const [a, m, j] = jour.slice(0, 10).split('-').map(Number)
  return new Date(a, m - 1, j)
}

/** « 23 nov. » (l'année est ajoutée si ce n'est pas l'année en cours : « 15 janv. 2027 ») */
export function jourCourt(jour: string, reference: Date = new Date()): string {
  const date = lireJour(jour)
  return date.getFullYear() === reference.getFullYear()
    ? FORMAT_JOUR_MOIS.format(date)
    : FORMAT_JOUR_MOIS_ANNEE.format(date)
}

/** « 18 nov., 16h20 » (l'année est ajoutée si ce n'est pas l'année en cours) */
export function dateEtHeure(horodatage: string, reference: Date = new Date()): string {
  const date = new Date(horodatage)
  const heure = `${date.getHours()}h${String(date.getMinutes()).padStart(2, '0')}`
  return `${jourCourt(jourISO(date), reference)}, ${heure}`
}

const RELATIF = new Intl.RelativeTimeFormat('fr-FR', { numeric: 'auto' })

/** « il y a 3 heures », « hier », « il y a 4 jours » */
export function depuis(horodatage: string, maintenant: Date = new Date()): string {
  const minutes = Math.round((new Date(horodatage).getTime() - maintenant.getTime()) / 60000)
  if (minutes > -60) return minutes > -1 ? 'à l’instant' : RELATIF.format(minutes, 'minute')
  const heures = Math.round(minutes / 60)
  if (heures > -24) return RELATIF.format(heures, 'hour')
  const jours = Math.round((lireJour(jourISO(new Date(horodatage))).getTime() - lireJour(jourISO(maintenant)).getTime()) / 86400000)
  return RELATIF.format(jours, 'day')
}

const FORMAT_JOUR_SEMAINE = new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })

/** « Mar. 24 nov. · 14h30 » */
export function jourSemaineEtHeure(horodatage: string): string {
  const date = new Date(horodatage)
  const heure = `${date.getHours()}h${String(date.getMinutes()).padStart(2, '0')}`
  return `${majuscule(FORMAT_JOUR_SEMAINE.format(date))} · ${heure}`
}

/** « 16 – 22 nov. » (semaine du lundi au dimanche) */
export function plageSemaine(debut: Date, fin: Date): string {
  const memeMois = debut.getMonth() === fin.getMonth()
  const gauche = memeMois ? String(debut.getDate()) : FORMAT_JOUR_MOIS.format(debut)
  return `${gauche} – ${FORMAT_JOUR_MOIS.format(fin)}`
}

/** Heure d'une action (colonne time : « 14:30:00 » ou « 14:30 ») → « 14h30 » */
export function heureCourte(heure: string): string {
  return heure.slice(0, 5).replace(':', 'h')
}
