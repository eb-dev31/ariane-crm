import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { SparkleIcon, StarIcon, UserCirclePlusIcon } from '@phosphor-icons/react'

import { Button } from '@/components/ui/button'
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import ContenuDialogue, { PiedDialogue } from './ContenuDialogue'

export interface ProspectAjoute {
  nom: string
  chemin: string
  /** Premier prospect du compte : message de fête plus appuyé */
  premier: boolean
}

/** Éclats qui jaillissent du centre : direction, rotation, couleur, délai (décoratif) */
const ECLATS = [
  { x: '-70px', y: '-50px', r: '120deg', couleur: 'text-violet', delai: '0s', Icone: SparkleIcon },
  { x: '70px', y: '-55px', r: '-90deg', couleur: 'text-rose', delai: '0.05s', Icone: StarIcon },
  { x: '-85px', y: '15px', r: '200deg', couleur: 'text-orange', delai: '0.1s', Icone: StarIcon },
  { x: '85px', y: '20px', r: '-160deg', couleur: 'text-violet', delai: '0.08s', Icone: SparkleIcon },
  { x: '-40px', y: '-80px', r: '60deg', couleur: 'text-orange', delai: '0.12s', Icone: SparkleIcon },
  { x: '45px', y: '-85px', r: '-45deg', couleur: 'text-rose', delai: '0.03s', Icone: SparkleIcon },
  { x: '-55px', y: '55px', r: '140deg', couleur: 'text-rose', delai: '0.15s', Icone: SparkleIcon },
  { x: '55px', y: '60px', r: '-130deg', couleur: 'text-violet', delai: '0.1s', Icone: StarIcon },
]

interface DialogueProspectAjouteProps {
  ajout: ProspectAjoute | null
  onFermer: () => void
  /** « Ajouter un autre prospect » : remet le curseur dans le champ de saisie */
  onAjouterAutre: () => void
}

/**
 * Fenêtre de fête après l'ajout d'un prospect : une médaille au dégradé du logo, des éclats qui jaillissent une fois
 * (coupés si le système demande moins de mouvement), puis « Ouvrir la fiche » ou « Ajouter un autre prospect ».
 */
export default function DialogueProspectAjoute({ ajout, onFermer, onAjouterAutre }: DialogueProspectAjouteProps) {
  return (
    <Dialog open={ajout !== null} onOpenChange={(o) => !o && onFermer()}>
      <ContenuDialogue taille="s">
        {ajout && (
          <div className="grid gap-4">
            <div aria-hidden="true" className="relative mx-auto mt-2 grid size-24 place-items-center">
              {ECLATS.map(({ x, y, r, couleur, delai, Icone }, i) => (
                <Icone
                  key={i}
                  size={18}
                  className={`fete-eclat absolute ${couleur}`}
                  style={{ '--x': x, '--y': y, '--r': r, '--delai': delai } as CSSProperties}
                />
              ))}
              <span className="fete-medaille grid size-20 place-items-center rounded-full bg-linear-to-br from-violet via-rose to-orange shadow-lg">
                <UserCirclePlusIcon size={40} className="text-primary-foreground" />
              </span>
            </div>
            <DialogHeader>
              <DialogTitle className="text-center">
                {ajout.premier ? 'Bravo, votre premier prospect est créé !' : 'Bravo, un prospect de plus !'}
              </DialogTitle>
              <DialogDescription className="text-center">
                <span className="font-medium text-foreground">{ajout.nom}</span> rejoint vos prospects, avec sa carte et
                sa prochaine action.
              </DialogDescription>
            </DialogHeader>
            <PiedDialogue className="sm:justify-center">
              <Button type="button" size="sm" variant="outline" onClick={onAjouterAutre}>
                Ajouter un autre prospect
              </Button>
              <Button asChild size="sm" className="font-semibold">
                <Link to={ajout.chemin} onClick={onFermer}>
                  Ouvrir la fiche
                </Link>
              </Button>
            </PiedDialogue>
          </div>
        )}
      </ContenuDialogue>
    </Dialog>
  )
}
