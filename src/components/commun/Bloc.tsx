import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

interface BlocProps {
  id: string
  titre: string
  /** Compteur, badge ou bouton à droite du titre */
  aDroite?: ReactNode
  className?: string
  children: ReactNode
}

/** Carte blanche titrée (blocs de la fiche prospect et du tableau de bord) */
export default function Bloc({ id, titre, aDroite, className, children }: BlocProps) {
  return (
    <section aria-labelledby={id} className={cn('flex flex-col rounded-lg border border-transparent bg-card p-5 shadow-sm md:p-6', className)}>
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
