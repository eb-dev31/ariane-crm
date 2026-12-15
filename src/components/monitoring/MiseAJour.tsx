const HEURE = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })

/** « Mis à jour à 14:32:05 » : visible seulement après une mise à jour reçue en direct */
export default function MiseAJour({ le }: { le?: Date }) {
  if (!le) return null
  return <span className="text-xs text-muted-foreground">Mis à jour à {HEURE.format(le)}</span>
}
