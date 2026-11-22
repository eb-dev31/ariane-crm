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
