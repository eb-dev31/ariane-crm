import type { ReactNode } from 'react'

interface EnTetePageProps {
  titre: string
  description?: string
  children?: ReactNode
}

/** Titre de page (h1) + phrase d'accroche, commun à tous les écrans */
export default function EnTetePage({ titre, description, children }: EnTetePageProps) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{titre}</h1>
        {description && <p className="mt-1 text-muted-foreground">{description}</p>}
      </div>
      {children}
    </div>
  )
}
