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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { InfosPasPourCetteFois } from '@/hooks/useOpportunites'
import type { Etape } from '@/types/database'
import type { OpportuniteDetaillee } from '@/types/vues'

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
  const [dateRecontact, setDateRecontact] = useState('')
  const nom = demande.opportunite.entreprise.nom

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
          Plus aucune action ne sera proposée pour ce prospect. Vous pourrez revenir à une étape précédente si besoin.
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
        <div className="grid gap-1.5">
          <Label htmlFor="date-recontact">À recontacter le (facultatif)</Label>
          <Input
            id="date-recontact"
            type="date"
            value={dateRecontact}
            onChange={(e) => setDateRecontact(e.target.value)}
            className="h-10"
          />
        </div>
      </div>
      <AlertDialogFooter>
        <AlertDialogCancel className="h-10">Annuler</AlertDialogCancel>
        <AlertDialogAction
          className="h-10 font-semibold"
          onClick={() =>
            onConfirmer(demande, {
              motif_perte: motif.trim() || null,
              date_recontact: dateRecontact || null,
            })
          }
        >
          Confirmer
        </AlertDialogAction>
      </AlertDialogFooter>
    </>
  )
}
