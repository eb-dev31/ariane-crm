import type { ComponentProps } from 'react'

import { DialogContent, DialogFooter } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

/**
 * Trois tailles de fenêtre, à choisir selon le contenu (et non au cas par cas) :
 * - s : confirmation, question courte (24 rem) ;
 * - m : petit formulaire (32 rem) ;
 * - l : formulaire riche ou avec une recherche, comme l'entreprise : moitié de l'écran sur ordinateur,
 *   jamais moins de 42 rem ni plus large que l'écran.
 * Sur téléphone, toutes prennent la largeur de l'écran moins 2 rem (réglage de shadcn).
 */
const TAILLES = {
  s: 'sm:max-w-sm',
  m: 'sm:max-w-lg',
  l: 'sm:max-w-[min(42rem,calc(100%-2rem))] lg:max-w-[max(50vw,42rem)]',
} as const

export type TailleDialogue = keyof typeof TAILLES

interface ContenuDialogueProps extends ComponentProps<typeof DialogContent> {
  taille?: TailleDialogue
}

/**
 * Contenu d'une fenêtre (Dialog de shadcn) à l'une des 3 tailles. Défilement vertical seulement
 * quand la fenêtre dépasse la hauteur de l'écran, jamais horizontal.
 */
export default function ContenuDialogue({ taille = 'm', className, ...props }: ContenuDialogueProps) {
  return (
    <DialogContent
      className={cn('max-h-[90svh] overflow-x-hidden overflow-y-auto [&>*]:min-w-0', TAILLES[taille], className)}
      {...props}
    />
  )
}

/** Pied de fenêtre qui reste visible en bas quand le contenu défile : les boutons ne sont jamais cachés */
export function PiedDialogue({ className, ...props }: ComponentProps<typeof DialogFooter>) {
  return <DialogFooter className={cn('sticky -bottom-5 z-10 bg-muted md:-bottom-6', className)} {...props} />
}
