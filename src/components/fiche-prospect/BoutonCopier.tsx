import { useEffect, useState } from 'react'
import { CheckIcon, CopyIcon } from '@phosphor-icons/react'

import { Button } from '@/components/ui/button'

interface BoutonCopierProps {
  texte: string
  /** Libellé lu par les lecteurs d'écran (« Copier l'email ») */
  libelle: string
  /** Affiche aussi le mot « Copier » à côté de l'icône */
  avecTexte?: boolean
  variant?: 'ghost' | 'outline'
}

/** Copie un texte dans le presse-papiers, avec un retour « Copié » visible et annoncé */
export default function BoutonCopier({ texte, libelle, avecTexte = false, variant = 'ghost' }: BoutonCopierProps) {
  const [copie, setCopie] = useState(false)

  useEffect(() => {
    if (!copie) return
    const minuteur = setTimeout(() => setCopie(false), 2000)
    return () => clearTimeout(minuteur)
  }, [copie])

  async function copier() {
    try {
      await navigator.clipboard.writeText(texte)
      setCopie(true)
    } catch {
      // Presse-papiers refusé par le navigateur : rien à faire, le texte reste sélectionnable
    }
  }

  const Icone = copie ? CheckIcon : CopyIcon
  return (
    <>
      <Button
        type="button"
        variant={variant}
        size={avecTexte ? 'default' : 'icon'}
        className={avecTexte ? 'h-10 gap-2' : 'size-10'}
        onClick={copier}
        aria-label={avecTexte ? undefined : libelle}
      >
        <Icone aria-hidden="true" />
        {avecTexte && (copie ? 'Copié' : 'Copier')}
      </Button>
      <span aria-live="polite" className="sr-only">
        {copie ? 'Copié dans le presse-papiers' : ''}
      </span>
    </>
  )
}
