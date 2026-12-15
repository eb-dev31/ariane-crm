import type { ReactNode } from 'react'
import { CheckCircleIcon, InfoIcon, WarningIcon, type Icon } from '@phosphor-icons/react'

import { cn } from '@/lib/utils'

/**
 * Encart d'alerte sur fond pâle, une seule règle pour toute l'app (15 déc.) :
 * - bloquant : rouge, icône Warning (une action est empêchée ou a échoué) ;
 * - information : jaune-orangé (tons warning), icône Info (à vérifier, sans bloquer) ;
 * - validation : vert, icône CheckCircle (réussite).
 * La couleur n'est jamais seule : icône + texte. Contrastes AA vérifiés (texte sur fond pâle).
 * Hors règle : erreurs sous un champ et « En retard » (texte seul, sans fond).
 */
export type GenreAlerte = 'bloquant' | 'information' | 'validation'

const STYLES: Record<GenreAlerte, { fond: string; texte: string; Icone: Icon }> = {
  bloquant: { fond: 'bg-destructive/10', texte: 'text-destructive', Icone: WarningIcon },
  information: { fond: 'bg-warning-bg', texte: 'text-warning', Icone: InfoIcon },
  validation: { fond: 'bg-success-bg', texte: 'text-success', Icone: CheckCircleIcon },
}

interface AlerteProps {
  genre: GenreAlerte
  /** Début du message, en gras et en couleur (ex. « Doublon possible : ») */
  titre?: ReactNode
  children?: ReactNode
  /** Boutons à droite du message (passent à la ligne sur téléphone) */
  actions?: ReactNode
  /** alert pour ce qui doit être annoncé tout de suite, status sinon ; aucun rôle par défaut */
  role?: 'alert' | 'status'
  id?: string
  className?: string
}

export default function Alerte({ genre, titre, children, actions, role, id, className }: AlerteProps) {
  const { fond, texte, Icone } = STYLES[genre]
  return (
    <div id={id} role={role} className={cn('flex flex-wrap items-start gap-x-2.5 gap-y-3 rounded-carte p-3 text-sm', fond, className)}>
      <Icone aria-hidden="true" className={cn('mt-0.5 shrink-0', texte)} />
      <div className={cn('min-w-0 flex-1', !titre && cn('font-medium', texte))}>
        {titre && <span className={cn('font-semibold', texte)}>{titre}</span>}
        {titre && children && ' '}
        {children}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
