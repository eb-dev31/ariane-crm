import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

interface BlocFicheProps {
  id: string
  titre: string
  /** Compteur, badge ou bouton à droite du titre */
  aDroite?: ReactNode
  className?: string
  children: ReactNode
}

/** Carte blanche titrée de la fiche prospect (Prochaine action, Contact, Entreprise, À savoir…) */
export default function BlocFiche({ id, titre, aDroite, className, children }: BlocFicheProps) {
  return (
    <section aria-labelledby={id} className={cn('flex flex-col rounded-lg border border-border bg-card p-5 shadow-xs', className)}>
      <div className="mb-4 flex min-h-8 items-center justify-between gap-3">
        <h2 id={id} className="text-base font-semibold">
          {titre}
        </h2>
        {aDroite}
      </div>
      {children}
    </section>
  )
}
