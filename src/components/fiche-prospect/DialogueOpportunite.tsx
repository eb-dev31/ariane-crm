import { useState, type FormEvent } from 'react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import ContenuDialogue, { PiedDialogue } from '@/components/commun/ContenuDialogue'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToutesLesOffres } from '@/hooks/useOffres'
import type { Opportunite } from '@/types/database'
import { idErreur } from '@/lib/formulaire'
import Champ from '@/components/commun/Champ'

/** Valeur du menu quand la carte n'a pas d'offre (le score prend alors l'offre qui correspond le mieux) */
const SANS_OFFRE = 'aucune'

interface DialogueOpportuniteProps {
  opportunite: Opportunite
  ouvert: boolean
  onFermer: () => void
  onEnregistrer: (champs: Pick<Opportunite, 'titre' | 'montant' | 'offre_id'>) => void
}

/** Titre de la carte (obligatoire), montant estimé et offre (facultatifs) */
export default function DialogueOpportunite(props: DialogueOpportuniteProps) {
  return (
    <Dialog open={props.ouvert} onOpenChange={(o) => !o && props.onFermer()}>
      <ContenuDialogue taille="m">{props.ouvert && <Formulaire {...props} />}</ContenuDialogue>
    </Dialog>
  )
}

function Formulaire({ opportunite, onEnregistrer }: DialogueOpportuniteProps) {
  const [montant, setMontant] = useState(opportunite.montant?.toString() ?? '')
  const offres = useToutesLesOffres()
  const [offreId, setOffreId] = useState(opportunite.offre_id ?? SANS_OFFRE)
  const nomOffre = (id: string) => offres.find((o) => o.id === id)?.nom ?? ''
  // Titre vide : pré-rempli avec le nom de l'offre, toujours modifiable
  const [titre, setTitre] = useState(opportunite.titre || nomOffre(offreId))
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
    onEnregistrer({ titre: titre.trim(), montant: nombre === null ? null : Math.round(nombre), offre_id: offreId === SANS_OFFRE ? null : offreId })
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
      <Champ id="opportunite-offre" libelle="Offre">
        <Select
          value={offreId}
          onValueChange={(id) => {
            // Titre encore vide ou égal à l'ancienne offre : il suit l'offre choisie
            if (!titre.trim() || titre === nomOffre(offreId)) setTitre(nomOffre(id))
            setOffreId(id)
          }}
        >
          <SelectTrigger id="opportunite-offre" className="h-10! w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={SANS_OFFRE} className="min-h-10">
              Pas d’offre choisie
            </SelectItem>
            {offres
              .filter((o) => !o.archivee_le || o.id === offreId)
              .sort((a, b) => a.ordre - b.ordre)
              .map((o) => (
                <SelectItem key={o.id} value={o.id} className="min-h-10">
                  {o.nom}
                </SelectItem>
              ))}
          </SelectContent>
        </Select>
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
      <PiedDialogue>
        <Button type="submit" className="h-10 font-semibold">
          Enregistrer
        </Button>
      </PiedDialogue>
    </form>
  )
}
