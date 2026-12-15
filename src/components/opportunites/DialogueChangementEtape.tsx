import { useState } from 'react'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { dateRelanceRefus, type InfosPasPourCetteFois } from '@/hooks/useOpportunites'
import { jourCourt } from '@/lib/dates'
import type { DelaiRelanceRefus, Etape } from '@/types/database'
import type { OpportuniteDetaillee } from '@/types/vues'

const DELAIS: [DelaiRelanceRefus, string][] = [
  ['six_mois', 'Dans 6 mois'],
  ['un_an', 'Dans 1 an'],
]

export interface DemandeChangement {
  opportunite: OpportuniteDetaillee
  etape: Extract<Etape, 'signe' | 'pas_pour_cette_fois'>
}

interface DialogueChangementEtapeProps {
  demande: DemandeChangement | null
  onConfirmer: (demande: DemandeChangement, infos?: InfosPasPourCetteFois) => void
  onAnnuler: () => void
}

/** Confirmation avant de passer en « Signé » ou « Pas pour cette fois » (retour en arrière toujours possible) */
export default function DialogueChangementEtape({ demande, onConfirmer, onAnnuler }: DialogueChangementEtapeProps) {
  return (
    <AlertDialog open={demande !== null} onOpenChange={(ouvert) => !ouvert && onAnnuler()}>
      <AlertDialogContent>
        {/* La clé remet le formulaire à zéro à chaque nouvelle demande */}
        {demande && <Contenu key={demande.opportunite.id + demande.etape} demande={demande} onConfirmer={onConfirmer} />}
      </AlertDialogContent>
    </AlertDialog>
  )
}

function Contenu({
  demande,
  onConfirmer,
}: {
  demande: DemandeChangement
  onConfirmer: DialogueChangementEtapeProps['onConfirmer']
}) {
  const [motif, setMotif] = useState('')
  const [programmer, setProgrammer] = useState(false)
  const [delai, setDelai] = useState<DelaiRelanceRefus>('six_mois')
  const nom = demande.opportunite.nom

  if (demande.etape === 'signe') {
    return (
      <>
        <AlertDialogHeader>
          <AlertDialogTitle>Passer {nom} en Signé ?</AlertDialogTitle>
          <AlertDialogDescription>
            La date de signature sera celle d’aujourd’hui et plus aucune action ne sera proposée pour ce prospect. Vous
            pourrez revenir à une étape précédente si besoin.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="h-10">Annuler</AlertDialogCancel>
          <AlertDialogAction className="h-10 font-semibold" onClick={() => onConfirmer(demande)}>
            Confirmer la signature
          </AlertDialogAction>
        </AlertDialogFooter>
      </>
    )
  }

  return (
    <>
      <AlertDialogHeader>
        <AlertDialogTitle>Passer {nom} en « Pas pour cette fois » ?</AlertDialogTitle>
        <AlertDialogDescription>
          Les actions en cours seront annulées (elles restent dans l’historique) et plus aucune ne sera proposée, sauf
          la relance si vous la programmez. Vous pourrez revenir à une étape précédente si besoin.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <div className="grid gap-4">
        <div className="grid gap-1.5">
          <Label htmlFor="motif-perte">Motif (facultatif)</Label>
          <Input
            id="motif-perte"
            value={motif}
            onChange={(e) => setMotif(e.target.value)}
            placeholder="Ex. : budget reporté au printemps"
            className="h-10"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="programmer-relance" className="flex min-h-10 cursor-pointer items-center gap-2.5">
            <Checkbox
              id="programmer-relance"
              checked={programmer}
              onCheckedChange={(v) => setProgrammer(v === true)}
            />
            Programmer une relance
          </Label>
          {programmer && (
            <>
              <RadioGroup
                value={delai}
                onValueChange={(v) => setDelai(v as DelaiRelanceRefus)}
                aria-label="Délai de la relance"
                className="flex gap-6 pl-7"
              >
                {DELAIS.map(([valeur, libelle]) => (
                  <Label
                    key={valeur}
                    htmlFor={`relance-${valeur}`}
                    className="flex min-h-10 cursor-pointer items-center gap-2.5 font-normal"
                  >
                    <RadioGroupItem id={`relance-${valeur}`} value={valeur} />
                    {libelle}
                  </Label>
                ))}
              </RadioGroup>
              <p className="pl-7 text-muted-foreground">
                Une action de relance sera ajoutée pour le {jourCourt(dateRelanceRefus(delai))}.
              </p>
            </>
          )}
        </div>
      </div>
      <AlertDialogFooter>
        <AlertDialogCancel className="h-10">Annuler</AlertDialogCancel>
        <AlertDialogAction
          className="h-10 font-semibold"
          onClick={() =>
            onConfirmer(demande, {
              motif_perte: motif.trim() || null,
              relance_refus: programmer ? delai : null,
            })
          }
        >
          Confirmer
        </AlertDialogAction>
      </AlertDialogFooter>
    </>
  )
}
