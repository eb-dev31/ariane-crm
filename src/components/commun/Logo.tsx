import { Link } from 'react-router'

/**
 * Logo Ariane : pastille « A » + nom + « CRM freelance ».
 * Dans la barre latérale repliée, seul le « A » reste visible.
 */
export default function Logo() {
  return (
    <Link
      to="/tableau-de-bord"
      className="flex min-w-0 items-center gap-2.5 rounded-md"
      aria-label="Ariane, retour au tableau de bord"
    >
      <span
        aria-hidden="true"
        className="grid size-9 shrink-0 place-items-center rounded-md bg-primary text-lg font-bold text-primary-foreground"
      >
        A
      </span>
      <span aria-hidden="true" className="min-w-0 leading-tight group-data-[collapsible=icon]:hidden">
        <span className="block text-lg font-bold tracking-tight">Ariane</span>
        <span className="block text-xs text-muted-foreground">CRM freelance</span>
      </span>
    </Link>
  )
}
