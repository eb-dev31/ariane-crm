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

/** « Elise B » → « EB », « Les Jardins Verts » → « LJ », « Atelier » → « AT » */
export function initiales(nom: string): string {
  const mots = nom.trim().split(/\s+/)
  return (mots.length > 1 ? mots[0][0] + mots[1][0] : nom.slice(0, 2)).toUpperCase()
}

/** « 51238427900026 » → « 512 384 279 00026 » */
export function siret(numero: string): string {
  const n = numero.replace(/\s/g, '')
  return n.length === 14 ? `${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6, 9)} ${n.slice(9)}` : numero
}

/** Prénom + nom d'un contact, ou « Contact sans nom » */
export function nomContact(contact: { prenom: string | null; nom: string | null }): string {
  return [contact.prenom, contact.nom].filter(Boolean).join(' ') || 'Contact sans nom'
}
