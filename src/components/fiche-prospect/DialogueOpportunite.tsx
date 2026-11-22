import { useState, type FormEvent } from 'react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import type { Opportunite } from '@/types/database'
import { idErreur } from '@/lib/formulaire'
import Champ from './Champ'

interface DialogueOpportuniteProps {
  opportunite: Opportunite
  ouvert: boolean
  onFermer: () => void
  onEnregistrer: (champs: Pick<Opportunite, 'montant' | 'offre_visee'>) => void
}

/** Montant estimé (facultatif) et offre visée */
export default function DialogueOpportunite(props: DialogueOpportuniteProps) {
  return (
    <Dialog open={props.ouvert} onOpenChange={(o) => !o && props.onFermer()}>
      <DialogContent className="sm:max-w-md">{props.ouvert && <Formulaire {...props} />}</DialogContent>
    </Dialog>
  )
}

function Formulaire({ opportunite, onEnregistrer }: DialogueOpportuniteProps) {
  const [montant, setMontant] = useState(opportunite.montant?.toString() ?? '')
  const [offre, setOffre] = useState(opportunite.offre_visee ?? '')
  const [erreur, setErreur] = useState('')

  function enregistrer(evenement: FormEvent) {
    evenement.preventDefault()
    const nombre = montant.trim() === '' ? null : Number(montant.replace(/\s/g, '').replace(',', '.'))
    if (nombre !== null && (!Number.isFinite(nombre) || nombre < 0)) {
      setErreur('Indiquez un montant en euros, sans lettres (ex. : 2400).')
      document.getElementById('opportunite-montant')?.focus()
      return
    }
    onEnregistrer({ montant: nombre === null ? null : Math.round(nombre), offre_visee: offre.trim() || null })
  }

  return (
    <form onSubmit={enregistrer} noValidate className="grid gap-5">
      <DialogHeader>
        <DialogTitle>Montant et offre</DialogTitle>
        <DialogDescription>Les deux sont facultatifs. Le montant compte dans le « montant en jeu ».</DialogDescription>
      </DialogHeader>
      <Champ id="opportunite-offre" libelle="Offre visée">
        <Input
          id="opportunite-offre"
          value={offre}
          onChange={(e) => setOffre(e.target.value)}
          placeholder="Ex. : site vitrine avec prise de rendez-vous"
          className="h-10"
        />
      </Champ>
      <Champ id="opportunite-montant" libelle="Montant estimé (€)" erreur={erreur}>
        <Input
          id="opportunite-montant"
          value={montant}
          onChange={(e) => setMontant(e.target.value)}
          inputMode="decimal"
          placeholder="Ex. : 2400"
          aria-invalid={!!erreur}
          aria-describedby={erreur ? idErreur('opportunite-montant') : undefined}
          className="h-10"
        />
      </Champ>
      <DialogFooter>
        <Button type="submit" className="h-10 font-semibold">
          Enregistrer
        </Button>
      </DialogFooter>
    </form>
  )
}
