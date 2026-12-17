import { useState, type FormEvent } from 'react'

import Champ from '@/components/commun/Champ'
import ContenuDialogue, { PiedDialogue } from '@/components/commun/ContenuDialogue'
import { MODES_RENDEZ_VOUS } from '@/components/commun/ModesRendezVous'
import { Button } from '@/components/ui/button'
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { tables } from '@/data/memoire'
import { useLignesProspects } from '@/hooks/useProspects'
import { dateEtHeure, jourISO } from '@/lib/dates'
import { idErreur } from '@/lib/formulaire'
import type { TypeEchange } from '@/types/database'

const MODES: TypeEchange[] = ['rdv_sur_place', 'visio', 'appel']
const SANS_CONTACT = 'aucun'

interface DialoguePlanifierRendezVousProps {
  ouvert: boolean
  onFermer: () => void
  /** Prospect déjà choisi (fiche prospect) : identifiant de l'entreprise, ou du contact d'un porteur de projet */
  prospectId?: string
  /** Après l'enregistrement : phrase de confirmation, à annoncer */
  onPlanifie?: (confirmation: string) => void
}

/**
 * Planifier un rendez-vous à venir : un échange (sur place, visio, téléphone) daté dans le futur, rattaché à l'entreprise,
 * à la carte en cours et au contact choisi. Il apparaît aussitôt dans « Prochains rendez-vous », la page Rendez-vous
 * et le bloc « À venir » de la fiche. Un échange passé se note dans l'historique de la fiche.
 */
export default function DialoguePlanifierRendezVous(props: DialoguePlanifierRendezVousProps) {
  return (
    <Dialog open={props.ouvert} onOpenChange={(o) => !o && props.onFermer()}>
      <ContenuDialogue taille="m">{props.ouvert && <Formulaire {...props} />}</ContenuDialogue>
    </Dialog>
  )
}

function Formulaire({ prospectId, onFermer, onPlanifie }: DialoguePlanifierRendezVousProps) {
  const prospects = useLignesProspects()
  // Seulement les prospects qui ont une carte : c'est elle qui fait apparaître le rendez-vous partout
  const tries = prospects.filter((p) => p.opportuniteId).sort((a, b) => a.nom.localeCompare(b.nom, 'fr', { sensitivity: 'base' }))
  const [choisi, setChoisi] = useState(prospectId ?? '')
  const prospect = prospects.find((p) => p.id === choisi)
  const [contactChoisi, setContactChoisi] = useState<string>()
  const contactId = contactChoisi ?? prospect?.contactParDefautId ?? SANS_CONTACT
  const [mode, setMode] = useState<TypeEchange>('rdv_sur_place')
  const [jour, setJour] = useState('')
  const [heure, setHeure] = useState('')
  const [objet, setObjet] = useState('')
  const [erreurs, setErreurs] = useState<{ prospect?: string; date?: string }>({})
  const aujourdHui = jourISO(new Date())
  const porteur = !!prospect && !prospect.entrepriseId

  function enregistrer(evenement: FormEvent) {
    evenement.preventDefault()
    const nouvelles: typeof erreurs = {}
    if (!prospect) nouvelles.prospect = 'Choisissez le prospect.'
    const date = jour && heure ? new Date(`${jour}T${heure}`) : null
    if (!date) nouvelles.date = 'Indiquez la date et l’heure du rendez-vous.'
    else if (date.getTime() <= Date.now())
      nouvelles.date = 'Choisissez une date à venir. Un échange passé se note dans l’historique de la fiche.'
    setErreurs(nouvelles)
    if (nouvelles.prospect) return document.getElementById('rdv-prospect')?.focus()
    if (nouvelles.date) return document.getElementById('rdv-jour')?.focus()

    tables.echanges.ajouter({
      entreprise_id: prospect!.entrepriseId,
      opportunite_id: prospect!.opportuniteId,
      contact_id: porteur ? prospect!.id : contactId === SANS_CONTACT ? null : contactId,
      type: mode,
      sens: null,
      lien_email: null,
      date: date!.toISOString(),
      duree_min: null,
      resume: objet.trim() || null,
      texte_origine: null,
    })
    onPlanifie?.(`Rendez-vous planifié avec ${prospect!.nom} le ${dateEtHeure(date!.toISOString())}.`)
    onFermer()
  }

  return (
    <form onSubmit={enregistrer} noValidate className="grid gap-5">
      <DialogHeader>
        <DialogTitle>Planifier un rendez-vous</DialogTitle>
        <DialogDescription>
          {prospectId && prospect ? `${prospect.nom}. ` : ''}Pour un échange déjà passé, utilisez l’historique de la fiche.
        </DialogDescription>
      </DialogHeader>

      <div className="grid gap-4">
        {!prospectId && (
          <Champ id="rdv-prospect" libelle="Prospect" erreur={erreurs.prospect}>
            <Select
              value={choisi}
              onValueChange={(v) => {
                setChoisi(v)
                setContactChoisi(undefined)
              }}
            >
              <SelectTrigger
                id="rdv-prospect"
                className="h-10! w-full"
                aria-invalid={!!erreurs.prospect}
                aria-describedby={erreurs.prospect ? idErreur('rdv-prospect') : undefined}
              >
                <SelectValue placeholder="Choisir un prospect" />
              </SelectTrigger>
              <SelectContent>
                {tries.map((p) => (
                  <SelectItem key={p.id} value={p.id} className="min-h-10">
                    {p.nom}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Champ>
        )}

        {/* Avec qui : un contact de l'entreprise, ou personne en particulier ; un porteur de projet est son propre contact */}
        {prospect && !porteur && (
          <Champ id="rdv-contact" libelle="Avec">
            <Select value={contactId} onValueChange={setContactChoisi}>
              <SelectTrigger id="rdv-contact" className="h-10! w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {prospect.contacts.map((c) => (
                  <SelectItem key={c.id} value={c.id} className="min-h-10">
                    {c.nom}
                  </SelectItem>
                ))}
                <SelectItem value={SANS_CONTACT} className="min-h-10">
                  Personne en particulier
                </SelectItem>
              </SelectContent>
            </Select>
          </Champ>
        )}

        <fieldset className="grid gap-1.5">
          <legend className="mb-1.5 text-sm font-medium">Mode</legend>
          <RadioGroup value={mode} onValueChange={(v) => setMode(v as TypeEchange)} className="flex flex-wrap gap-x-6">
            {MODES.map((m) => (
              <Label key={m} htmlFor={`rdv-mode-${m}`} className="flex min-h-10 cursor-pointer items-center gap-2.5 font-normal">
                <RadioGroupItem id={`rdv-mode-${m}`} value={m} />
                {MODES_RENDEZ_VOUS[m]!.libelle}
              </Label>
            ))}
          </RadioGroup>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <Champ id="rdv-jour" libelle="Date" erreur={erreurs.date}>
            <Input
              id="rdv-jour"
              type="date"
              min={aujourdHui}
              value={jour}
              onChange={(e) => setJour(e.target.value)}
              aria-invalid={!!erreurs.date}
              aria-describedby={erreurs.date ? idErreur('rdv-jour') : undefined}
              className="h-10"
            />
          </Champ>
          <Champ id="rdv-heure" libelle="Heure">
            <Input
              id="rdv-heure"
              type="time"
              value={heure}
              onChange={(e) => setHeure(e.target.value)}
              aria-invalid={!!erreurs.date}
              className="h-10"
            />
          </Champ>
        </div>

        <Champ id="rdv-objet" libelle="Objet (facultatif)">
          <Input
            id="rdv-objet"
            value={objet}
            onChange={(e) => setObjet(e.target.value)}
            placeholder="Ex. : présenter la proposition"
            autoComplete="off"
            className="h-10"
          />
        </Champ>
      </div>

      <PiedDialogue>
        <Button type="button" variant="outline" className="h-10" onClick={onFermer}>
          Annuler
        </Button>
        <Button type="submit" className="h-10 font-semibold">
          Planifier
        </Button>
      </PiedDialogue>
    </form>
  )
}
