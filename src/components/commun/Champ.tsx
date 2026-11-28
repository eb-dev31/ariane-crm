import type { ReactNode } from 'react'

import { Label } from '@/components/ui/label'
import { idErreur } from '@/lib/formulaire'
import { cn } from '@/lib/utils'

interface ChampProps {
  id: string
  libelle: string
  /** Message d'erreur, relié au champ par aria-describedby (à poser sur le champ avec idErreur) */
  erreur?: string
  className?: string
  children: ReactNode
}

/** Libellé + champ de formulaire + erreur éventuelle */
export default function Champ({ id, libelle, erreur, className, children }: ChampProps) {
  return (
    <div className={cn('grid content-start gap-1.5', className)}>
      <Label htmlFor={id}>{libelle}</Label>
      {children}
      {erreur && (
        <p id={idErreur(id)} className="text-sm text-destructive">
          {erreur}
        </p>
      )}
    </div>
  )
}
