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
import Champ from '@/components/commun/Champ'

interface DialogueOpportuniteProps {
  opportunite: Opportunite
  ouvert: boolean
  onFermer: () => void
  onEnregistrer: (champs: Pick<Opportunite, 'titre' | 'montant' | 'offre_visee'>) => void
}

/** Titre de la carte (obligatoire), montant estimé et offre visée (facultatifs) */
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
  // Titre vide : pré-rempli avec l'offre visée, toujours modifiable
  const [titre, setTitre] = useState(opportunite.titre || opportunite.offre_visee || '')
  const [erreurTitre, setErreurTitre] = useState('')
  const [erreur, setErreur] = useState('')

  function enregistrer(evenement: FormEvent) {
    evenement.preventDefault()
    if (!titre.trim()) {
      setErreurTitre('Donnez un titre au projet (ex. : site vitrine).')
      document.getElementById('opportunite-titre')?.focus()
      return
    }
    setErreurTitre('')
    const nombre = montant.trim() === '' ? null : Number(montant.replace(/\s/g, '').replace(',', '.'))
    if (nombre !== null && (!Number.isFinite(nombre) || nombre < 0)) {
      setErreur('Indiquez un montant en euros, sans lettres (ex. : 2400).')
      document.getElementById('opportunite-montant')?.focus()
      return
    }
    onEnregistrer({ titre: titre.trim(), montant: nombre === null ? null : Math.round(nombre), offre_visee: offre.trim() || null })
  }

  return (
    <form onSubmit={enregistrer} noValidate className="grid gap-5">
      <DialogHeader>
        <DialogTitle>Titre, montant et offre</DialogTitle>
        <DialogDescription>
          Seul le titre est obligatoire. Le montant compte dans le « montant en jeu ».
        </DialogDescription>
      </DialogHeader>
      <Champ id="opportunite-titre" libelle="Titre du projet" erreur={erreurTitre}>
        <Input
          id="opportunite-titre"
          value={titre}
          onChange={(e) => setTitre(e.target.value)}
          placeholder="Ex. : site vitrine"
          aria-invalid={!!erreurTitre}
          aria-describedby={erreurTitre ? idErreur('opportunite-titre') : undefined}
          className="h-10"
        />
      </Champ>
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
