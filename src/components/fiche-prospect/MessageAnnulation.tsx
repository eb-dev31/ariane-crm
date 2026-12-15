import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'

const DUREE_MS = 6000

interface MessageAnnulationProps {
  /** Ex. « Action annulée » */
  message: string
  /** Revenir en arrière */
  onAnnuler: () => void
  /** Le message a fini son temps */
  onFermer: () => void
}

/**
 * Message affiché quelques secondes en bas de l'écran, avec « Annuler » pour revenir en arrière
 * (pas de fenêtre de confirmation). Le temps s'arrête tant que la souris ou le focus clavier est dessus.
 */
export default function MessageAnnulation({ message, onAnnuler, onFermer }: MessageAnnulationProps) {
  const [enPause, setEnPause] = useState(false)

  useEffect(() => {
    if (enPause) return
    const minuteur = window.setTimeout(onFermer, DUREE_MS)
    return () => window.clearTimeout(minuteur)
  }, [enPause, onFermer])

  return (
    <div
      role="status"
      // Au-dessus de la barre de navigation du téléphone
      className="fixed inset-x-4 bottom-24 z-50 mx-auto flex w-fit max-w-[calc(100%-2rem)] items-center gap-3 rounded-full bg-sidebar py-1 pr-1 pl-5 text-sm text-sidebar-foreground shadow-lg md:bottom-6"
      onMouseEnter={() => setEnPause(true)}
      onMouseLeave={() => setEnPause(false)}
      onFocus={() => setEnPause(true)}
      onBlur={() => setEnPause(false)}
    >
      <span>{message}</span>
      <Button
        variant="ghost"
        size="sm"
        className="h-10 rounded-full font-semibold text-sidebar-foreground underline-offset-4 hover:bg-sidebar-foreground/15 hover:text-sidebar-foreground hover:underline"
        onClick={onAnnuler}
      >
        Annuler
      </Button>
    </div>
  )
}
