import { StarIcon } from '@phosphor-icons/react'

import { Button } from '@/components/ui/button'

interface BoutonPrioritaireProps {
  /** Libellé de la valeur (« TPE/PME », « Tarn (81) »), lu par les lecteurs d'écran */
  libelle: string
  prioritaire: boolean
  onChange: (prioritaire: boolean) => void
}

/**
 * Étoile « prioritaire » d'une valeur cochée : allumée (pleine, jaune avec un contour doré), la valeur ajoute un bonus
 * de 10 points à l'adéquation ; éteinte (contour gris), pas de bonus. La forme change, pas seulement la couleur,
 * et l'état est donné aux lecteurs d'écran par aria-pressed.
 */
export default function BoutonPrioritaire({ libelle, prioritaire, onChange }: BoutonPrioritaireProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      // Zone cliquable étendue à 40 px sans agrandir l'étoile
      className="relative shrink-0 after:absolute after:-inset-2"
      aria-pressed={prioritaire}
      aria-label={`Prioritaire : ${libelle}`}
      title={prioritaire ? 'Prioritaire : bonus de 10 points' : 'Cliquez pour la rendre prioritaire (bonus de 10 points).'}
      onClick={() => onChange(!prioritaire)}
    >
      {prioritaire ? (
        // Jaune plein + contour doré par-dessus : le jaune seul est trop clair sur fond blanc (contraste)
        <span aria-hidden="true" className="relative size-4">
          <StarIcon weight="fill" className="absolute inset-0 size-4 text-etoile" />
          <StarIcon weight="regular" className="absolute inset-0 size-4 text-etoile-contour" />
        </span>
      ) : (
        // Exception à la graisse « fill » : le contour dit « pas prioritaire » sans compter sur la couleur
        <StarIcon aria-hidden="true" weight="regular" className="size-4 text-muted-foreground" />
      )}
    </Button>
  )
}
