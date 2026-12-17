import { useState, type FormEvent } from 'react'
import { TrashIcon } from '@phosphor-icons/react'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import ContenuDialogue, { PiedDialogue } from '@/components/commun/ContenuDialogue'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { ChampsContact, RefusContact } from '@/hooks/useFicheProspect'
import { nomContact } from '@/lib/format'
import type { ContactFiche } from '@/types/vues'
import { idErreur } from '@/lib/formulaire'
import Champ from '@/components/commun/Champ'

interface DialogueContactProps {
  /** undefined : fenêtre fermée ; null : nouveau contact ; ContactFiche : modification */
  contact: ContactFiche | null | undefined
  /** Ce contact est-il le contact principal de la carte ? */
  estPrincipal: boolean
  /** null : porteur de projet sans entreprise (pas de fonction ni de contact principal à choisir) */
  nomEntreprise: string | null
  onFermer: () => void
  onEnregistrer: (champs: ChampsContact) => void
  /** refus : la personne ne veut plus être contactée (case cochée), sinon null */
  onSupprimer: (id: string, refus: RefusContact | null) => void
}

export default function DialogueContact(props: DialogueContactProps) {
  return (
    <Dialog open={props.contact !== undefined} onOpenChange={(o) => !o && props.onFermer()}>
      <ContenuDialogue taille="m">
        {props.contact !== undefined && <Formulaire key={props.contact?.id ?? 'nouveau'} {...props} contact={props.contact} />}
      </ContenuDialogue>
    </Dialog>
  )
}

const vide = (v: string) => v.trim() || null

function Formulaire({
  contact,
  estPrincipal,
  nomEntreprise,
  onEnregistrer,
  onSupprimer,
}: DialogueContactProps & { contact: ContactFiche | null }) {
  const [prenom, setPrenom] = useState(contact?.prenom ?? '')
  const [nom, setNom] = useState(contact?.nom ?? '')
  const [fonction, setFonction] = useState(contact?.fonction ?? '')
  const [email, setEmail] = useState(contact?.email ?? '')
  const [telephone, setTelephone] = useState(contact?.telephone ?? '')
  const [linkedin, setLinkedin] = useState(contact?.linkedin ?? '')
  const [principal, setPrincipal] = useState(estPrincipal)
  const [erreur, setErreur] = useState('')
  const [confirmerSuppression, setConfirmerSuppression] = useState(false)
  // Cochée par défaut : on supprime un contact le plus souvent parce qu'il l'a demandé (droit d'opposition)
  const [refus, setRefus] = useState(true)
  const [contexteRefus, setContexteRefus] = useState('')

  function enregistrer(evenement: FormEvent) {
    evenement.preventDefault()
    if (!prenom.trim() && !nom.trim()) {
      setErreur('Indiquez au moins un prénom ou un nom.')
      document.getElementById('contact-prenom')?.focus()
      return
    }
    onEnregistrer({
      prenom: vide(prenom),
      nom: vide(nom),
      fonction: vide(fonction),
      email: vide(email),
      telephone: vide(telephone),
      linkedin: vide(linkedin),
      principal,
    })
  }

  if (contact && confirmerSuppression) {
    return (
      <>
        <DialogHeader>
          <DialogTitle>Supprimer {nomContact(contact)} ?</DialogTitle>
          <DialogDescription>
            Son nom, ses coordonnées, les notes la concernant et le résumé de vos échanges seront effacés
            définitivement. L’historique garde seulement la date et le type de chaque échange.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3">
          <div className="flex min-h-10 items-center gap-3">
            <Checkbox id="contact-refus" checked={refus} onCheckedChange={(v) => setRefus(v === true)} />
            <Label htmlFor="contact-refus" className="font-normal">
              Cette personne ne veut plus être contactée
            </Label>
          </div>
          {refus && (
            <>
              <Champ id="contact-refus-contexte" libelle="Contexte (facultatif)">
                <Input
                  id="contact-refus-contexte"
                  value={contexteRefus}
                  onChange={(e) => setContexteRefus(e.target.value)}
                  placeholder="Ex. : a répondu par email qu’elle ne souhaite plus être sollicitée"
                  autoComplete="off"
                  className="h-10"
                />
              </Champ>
              <p className="text-xs text-muted-foreground">
                Son prénom et son nom sont gardés dans la liste « Ne plus contacter » : si vous l’ajoutez à nouveau,
                Ariane vous bloquera.
              </p>
            </>
          )}
        </div>
        <PiedDialogue>
          <Button variant="outline" className="h-10" onClick={() => setConfirmerSuppression(false)}>
            Annuler
          </Button>
          <Button
            variant="destructive"
            className="h-10 font-semibold"
            onClick={() => onSupprimer(contact.id, refus ? { contexte: vide(contexteRefus) } : null)}
          >
            Supprimer définitivement
          </Button>
        </PiedDialogue>
      </>
    )
  }

  return (
    <form onSubmit={enregistrer} noValidate className="grid gap-5">
      <DialogHeader>
        <DialogTitle>{contact ? `Modifier ${nomContact(contact)}` : 'Ajouter un contact'}</DialogTitle>
        <DialogDescription>
          {nomEntreprise ? `${nomEntreprise}. ` : ''}Seul le prénom ou le nom est obligatoire.
        </DialogDescription>
      </DialogHeader>

      <div className="grid gap-4 sm:grid-cols-2">
        <Champ id="contact-prenom" libelle="Prénom" erreur={erreur}>
          <Input
            id="contact-prenom"
            value={prenom}
            onChange={(e) => setPrenom(e.target.value)}
            autoComplete="off"
            aria-invalid={!!erreur}
            aria-describedby={erreur ? idErreur('contact-prenom') : undefined}
            className="h-10"
          />
        </Champ>
        <Champ id="contact-nom" libelle="Nom">
          <Input id="contact-nom" value={nom} onChange={(e) => setNom(e.target.value)} autoComplete="off" className="h-10" />
        </Champ>
        {/* La fonction est celle du poste dans l'entreprise : sans entreprise, pas de fonction */}
        {nomEntreprise && (
          <Champ id="contact-fonction" libelle="Fonction" className="sm:col-span-2">
            <Input
              id="contact-fonction"
              value={fonction}
              onChange={(e) => setFonction(e.target.value)}
              placeholder="Ex. : gérante, chef de projet, comptable"
              className="h-10"
            />
          </Champ>
        )}
        <Champ id="contact-email" libelle="Email">
          <Input
            id="contact-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="off"
            className="h-10"
          />
        </Champ>
        <Champ id="contact-telephone" libelle="Téléphone">
          <Input
            id="contact-telephone"
            type="tel"
            value={telephone}
            onChange={(e) => setTelephone(e.target.value)}
            autoComplete="off"
            className="h-10"
          />
        </Champ>
        <Champ id="contact-linkedin" libelle="LinkedIn" className="sm:col-span-2">
          <Input
            id="contact-linkedin"
            value={linkedin}
            onChange={(e) => setLinkedin(e.target.value)}
            placeholder="Ex. : in/prenom-nom"
            className="h-10"
          />
        </Champ>
      </div>

      {nomEntreprise && (
        <div className="flex min-h-10 items-center gap-3">
          <Checkbox
            id="contact-principal"
            checked={principal}
            onCheckedChange={(v) => setPrincipal(v === true)}
          />
          <Label htmlFor="contact-principal" className="font-normal">
            Contact principal (destinataire des messages, affiché en premier)
          </Label>
        </div>
      )}

      <PiedDialogue className="gap-2 sm:justify-between">
        {contact ? (
          <Button
            type="button"
            variant="ghost"
            className="h-10 gap-2 text-destructive hover:text-destructive"
            onClick={() => setConfirmerSuppression(true)}
          >
            <TrashIcon aria-hidden="true" />
            Supprimer ce contact
          </Button>
        ) : (
          <span />
        )}
        <Button type="submit" className="h-10 font-semibold">
          Enregistrer
        </Button>
      </PiedDialogue>
    </form>
  )
}
