/** Formatage des montants en euros, à la française */

const EUROS = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
})

/**
 * 7500 → « 7 500 € »
 * L'espace fine insécable (U+202F) mise par le formatage français n'est pas dessinée par Plus Jakarta Sans :
 * on la remplace par une espace insécable classique (U+00A0).
 */
export function euros(montant: number): string {
  return EUROS.format(montant).replace(/ /g, ' ')
}
