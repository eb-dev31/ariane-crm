import { useState } from 'react'
import { PlusIcon } from '@phosphor-icons/react'

import ContenuDialogue, { PiedDialogue } from '@/components/commun/ContenuDialogue'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { dateRelanceRefus, programmerRelance, retirerRelance } from '@/hooks/useOpportunites'
import { jourCourt } from '@/lib/dates'
import { cn } from '@/lib/utils'
import type { DelaiRelanceRefus, Opportunite } from '@/types/database'

/*
 * Relance programmée d'une carte « Pas pour cette fois » (kanban et fiche) :
 * « + Programmer une relance », ou « À recontacter le [date] · Modifier · Retirer ».
 * L'action de relance est créée (ou annulée) par le trigger de la base.
 */

type CarteRelance = Pick<Opportunite, 'id' | 'relance_refus' | 'date_recontact'>

const DELAIS: [DelaiRelanceRefus, string][] = [
  ['six_mois', 'Dans 6 mois'],
  ['un_an', 'Dans 1 an'],
]

/* Taille du texte héritée de la ligne : petite sur la carte du kanban, normale sur la fiche */
const CLASSES_LIEN = 'h-auto min-h-10 px-0 text-[length:inherit]'

interface LigneRelanceProps {
  opportunite: CarteRelance
  /** Ouvre le choix « Dans 6 mois / Dans 1 an » */
  onOuvrir: () => void
  onAnnonce?: (message: string) => void
  className?: string
}

/** « + Programmer une relance », ou « À recontacter le [date] · Modifier · Retirer » */
export function LigneRelance({ opportunite, onOuvrir, onAnnonce, className }: LigneRelanceProps) {
  if (!opportunite.date_recontact) {
    return (
      <Button variant="link" className={cn(CLASSES_LIEN, 'gap-1 text-xs', className)} onClick={onOuvrir}>
        <PlusIcon aria-hidden="true" size={12} />
        <span>Programmer une relance</span>
      </Button>
    )
  }
  return (
    <p className={cn('flex flex-wrap items-center gap-x-1.5 text-xs', className)}>
      <span className="text-muted-foreground">À recontacter le</span>
      <span className="font-medium">{jourCourt(opportunite.date_recontact)}</span>
      <span aria-hidden="true" className="text-muted-foreground">
        ·
      </span>
      <Button variant="link" className={CLASSES_LIEN} onClick={onOuvrir} aria-label="Modifier la relance">
        <span>Modifier</span>
      </Button>
      <span aria-hidden="true" className="text-muted-foreground">
        ·
      </span>
      <Button
        variant="link"
        className={CLASSES_LIEN}
        aria-label="Retirer la relance"
        onClick={() => {
          retirerRelance(opportunite.id)
          onAnnonce?.('Relance retirée. Elle reste dans l’historique, marquée annulée.')
        }}
      >
        <span>Retirer</span>
      </Button>
    </p>
  )
}

interface DialogueRelanceProps {
  opportunite: CarteRelance
  ouvert: boolean
  onFermer: () => void
  onAnnonce?: (message: string) => void
}

/** Petit choix « Dans 6 mois / Dans 1 an », calculé à partir d'aujourd'hui, avec la date affichée */
export function DialogueRelance({ opportunite, ouvert, onFermer, onAnnonce }: DialogueRelanceProps) {
  return (
    <Dialog open={ouvert} onOpenChange={(o) => !o && onFermer()}>
      <ContenuDialogue taille="s">
        {/* La clé remet le choix à zéro à chaque ouverture */}
        {ouvert && <ContenuRelance key={opportunite.id} opportunite={opportunite} onFermer={onFermer} onAnnonce={onAnnonce} />}
      </ContenuDialogue>
    </Dialog>
  )
}

function ContenuRelance({ opportunite, onFermer, onAnnonce }: Omit<DialogueRelanceProps, 'ouvert'>) {
  const [delai, setDelai] = useState<DelaiRelanceRefus>(opportunite.relance_refus ?? 'six_mois')
  const modification = !!opportunite.date_recontact

  return (
    <>
      <DialogHeader>
        <DialogTitle>{modification ? 'Modifier la relance' : 'Programmer une relance'}</DialogTitle>
        <DialogDescription>Une action de relance sera ajoutée à la date choisie, comptée à partir d’aujourd’hui.</DialogDescription>
      </DialogHeader>
      <RadioGroup value={delai} onValueChange={(v) => setDelai(v as DelaiRelanceRefus)} aria-label="Délai de la relance">
        {DELAIS.map(([valeur, libelle]) => (
          <Label
            key={valeur}
            htmlFor={`relance-carte-${valeur}`}
            className="flex min-h-10 cursor-pointer items-center gap-2.5 font-normal"
          >
            <RadioGroupItem id={`relance-carte-${valeur}`} value={valeur} />
            {libelle}
            <span className="text-muted-foreground">· le {jourCourt(dateRelanceRefus(valeur))}</span>
          </Label>
        ))}
      </RadioGroup>
      <PiedDialogue>
        <DialogClose asChild>
          <Button variant="outline" size="sm">
            Annuler
          </Button>
        </DialogClose>
        <Button
          size="sm"
          onClick={() => {
            programmerRelance(opportunite.id, delai)
            onAnnonce?.(`Relance programmée le ${jourCourt(dateRelanceRefus(delai))}.`)
            onFermer()
          }}
        >
          {modification ? 'Enregistrer' : 'Programmer'}
        </Button>
      </PiedDialogue>
    </>
  )
}
