import type { ReactNode } from 'react'

interface RubriqueProps {
  id: string
  titre: string
  /** Bouton à droite du titre (ajouter…) */
  aDroite?: ReactNode
  children: ReactNode
}

/** Rubrique titrée à l'intérieur du bloc Entreprise de la fiche (Contacts, À savoir, Documents), séparée par un filet */
export default function Rubrique({ id, titre, aDroite, children }: RubriqueProps) {
  return (
    <section aria-labelledby={id} className="border-t border-border pt-4">
      <div className="mb-3 flex min-h-10 items-center justify-between gap-3">
        <h3 id={id} className="font-heading text-sm font-semibold">
          {titre}
        </h3>
        {aDroite}
      </div>
      {children}
    </section>
  )
}
