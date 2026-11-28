import { Link } from 'react-router'

/**
 * Logo Ariane : pastille « A » + nom + « CRM freelance ».
 * Dans la barre latérale repliée, seul le « A » reste visible.
 * surFondSombre : sous-titre en couleur claire (barre latérale violet foncé).
 */
export default function Logo({ surFondSombre = false }: { surFondSombre?: boolean }) {
  return (
    <Link
      to="/tableau-de-bord"
      className="flex min-w-0 items-center gap-2.5 rounded-full"
      aria-label="Ariane, retour au tableau de bord"
    >
      <span
        aria-hidden="true"
        className="grid size-10 shrink-0 place-items-center rounded-full bg-linear-to-br from-violet via-rose to-orange font-heading text-lg font-bold text-primary-foreground"
      >
        A
      </span>
      <span aria-hidden="true" className="min-w-0 leading-tight group-data-[collapsible=icon]:hidden">
        <span className="block font-heading text-lg font-bold tracking-tight">Ariane</span>
        <span className={`block text-xs ${surFondSombre ? 'text-sidebar-muted-foreground' : 'text-muted-foreground'}`}>
          CRM freelance
        </span>
      </span>
    </Link>
  )
}
