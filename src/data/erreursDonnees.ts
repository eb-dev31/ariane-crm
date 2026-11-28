/**
 * Dernière erreur de lecture ou d'écriture dans la base, affichée par un bandeau (BandeauErreur).
 * Le détail technique part dans la console du navigateur, jamais à l'écran.
 */
let message: string | null = null
const abonnes = new Set<() => void>()

export function signalerErreur(texte: string, detail?: unknown) {
  console.error(texte, detail)
  message = texte
  abonnes.forEach((abonne) => abonne())
}

export function effacerErreur() {
  message = null
  abonnes.forEach((abonne) => abonne())
}

export const erreurs = {
  lire: () => message,
  sAbonner(abonne: () => void) {
    abonnes.add(abonne)
    return () => abonnes.delete(abonne)
  },
}
