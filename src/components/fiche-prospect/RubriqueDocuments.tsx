import { useState, type FormEvent } from 'react'
import { ArrowSquareOutIcon, FileTextIcon, LinkSimpleIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react'

import { Button } from '@/components/ui/button'
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import Champ from '@/components/commun/Champ'
import ContenuDialogue, { PiedDialogue } from '@/components/commun/ContenuDialogue'
import DialogueConfirmation from '@/components/commun/DialogueConfirmation'
import { ajouterFichier, ajouterLien, lienTemporaire, supprimerDocument, TAILLE_MAX_FICHIER } from '@/lib/documents'
import { idErreur } from '@/lib/formulaire'
import type { Document } from '@/types/database'
import Rubrique from './Rubrique'

interface RubriqueDocumentsProps {
  documents: Document[]
  /** Carte de la fiche : sans carte, pas de document à rattacher */
  opportuniteId: string | null
  /** Message annoncé aux lecteurs d'écran (document ajouté, supprimé…) */
  onAnnonce: (message: string) => void
}

/** Documents de l'opportunité, dans le bloc Entreprise : fichiers (Supabase Storage, bucket privé) et liens */
export default function RubriqueDocuments({ documents, opportuniteId, onAnnonce }: RubriqueDocumentsProps) {
  const [ajout, setAjout] = useState(false)
  const [aSupprimer, setASupprimer] = useState<Document | null>(null)
  const [erreurOuverture, setErreurOuverture] = useState('')

  async function ouvrir(doc: Document) {
    // Fichier privé : lien temporaire de 5 minutes. L'onglet s'ouvre tout de suite (sinon le navigateur le bloque),
    // puis reçoit l'adresse du fichier.
    const onglet = window.open('', '_blank')
    if (onglet) onglet.opener = null
    const url = await lienTemporaire(doc)
    if (url && onglet) {
      onglet.location.href = url
      setErreurOuverture('')
    } else {
      onglet?.close()
      setErreurOuverture('Impossible d’ouvrir ce fichier pour l’instant. Réessayez.')
    }
  }

  return (
    <Rubrique
      id="rubrique-documents"
      titre="Documents"
      aDroite={
        opportuniteId && (
          <Button size="sm" variant="pointille" aria-label="Ajouter un document" onClick={() => setAjout(true)}>
            <PlusIcon aria-hidden="true" size={12} />
            Ajouter
          </Button>
        )
      }
    >
      {documents.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {opportuniteId ? 'Aucun document pour l’instant : devis, proposition, cahier des charges…' : 'Aucun document.'}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {documents.map((doc) => {
            const lien = doc.type === 'lien'
            const Icone = lien ? LinkSimpleIcon : FileTextIcon
            return (
              <li key={doc.id} className="flex min-h-14 items-center gap-2 rounded-carte bg-background py-2 pr-1 pl-3">
                {/* Lien en graisse « regular » : en « fill », l'icône est trop massive */}
                <Icone
                  aria-hidden="true"
                  size={16}
                  weight={lien ? 'regular' : undefined}
                  className="shrink-0 text-violet-texte"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium" title={doc.nom}>
                    {doc.nom}
                  </p>
                  {doc.description && <p className="truncate text-xs text-muted-foreground">{doc.description}</p>}
                </div>
                {lien && doc.url ? (
                  <Button asChild variant="ghost" size="icon" className="size-10 shrink-0 rounded-full">
                    <a href={doc.url} target="_blank" rel="noreferrer" aria-label={`Ouvrir ${doc.nom} (nouvel onglet)`}>
                      <ArrowSquareOutIcon aria-hidden="true" size={16} />
                    </a>
                  </Button>
                ) : (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-10 shrink-0 rounded-full"
                    aria-label={`Ouvrir ${doc.nom} (nouvel onglet)`}
                    onClick={() => void ouvrir(doc)}
                  >
                    <ArrowSquareOutIcon aria-hidden="true" size={16} />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-10 shrink-0 rounded-full text-muted-foreground hover:text-destructive"
                  aria-label={`Supprimer ${doc.nom}`}
                  onClick={() => setASupprimer(doc)}
                >
                  <TrashIcon aria-hidden="true" size={16} />
                </Button>
              </li>
            )
          })}
        </ul>
      )}
      {erreurOuverture && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {erreurOuverture}
        </p>
      )}

      {opportuniteId && (
        <DialogueAjoutDocument
          ouvert={ajout}
          opportuniteId={opportuniteId}
          onFermer={() => setAjout(false)}
          onAjoute={(nom) => {
            setAjout(false)
            onAnnonce(`Document « ${nom} » ajouté.`)
          }}
        />
      )}

      <DialogueConfirmation
        ouvert={aSupprimer !== null}
        titre="Supprimer ce document ?"
        description={
          aSupprimer?.type === 'fichier'
            ? `« ${aSupprimer.nom} » et son fichier seront définitivement supprimés.`
            : `Le lien « ${aSupprimer?.nom ?? ''} » sera retiré de la fiche.`
        }
        action="Supprimer"
        onAnnuler={() => setASupprimer(null)}
        onConfirmer={() => {
          const doc = aSupprimer
          setASupprimer(null)
          if (!doc) return
          void supprimerDocument(doc).then(() => onAnnonce(`Document « ${doc.nom} » supprimé.`))
        }}
      />
    </Rubrique>
  )
}

/* ---------- Fenêtre d'ajout : un fichier ou un lien ---------- */

interface DialogueAjoutDocumentProps {
  ouvert: boolean
  opportuniteId: string
  onFermer: () => void
  onAjoute: (nom: string) => void
}

function DialogueAjoutDocument({ ouvert, opportuniteId, onFermer, onAjoute }: DialogueAjoutDocumentProps) {
  const [genre, setGenre] = useState<'fichier' | 'lien'>('fichier')
  const [fichier, setFichier] = useState<File | null>(null)
  const [url, setUrl] = useState('')
  const [nom, setNom] = useState('')
  const [description, setDescription] = useState('')
  const [erreur, setErreur] = useState<{ champ: string; message: string } | null>(null)
  const [envoi, setEnvoi] = useState(false)

  function reinitialiser() {
    setGenre('fichier')
    setFichier(null)
    setUrl('')
    setNom('')
    setDescription('')
    setErreur(null)
    setEnvoi(false)
  }

  function fermer() {
    if (envoi) return
    reinitialiser()
    onFermer()
  }

  async function valider(evenement: FormEvent) {
    evenement.preventDefault()
    const nomFinal = nom.trim() || fichier?.name || url.trim()
    if (genre === 'fichier' && !fichier) return setErreur({ champ: 'document-fichier', message: 'Choisissez un fichier.' })
    if (genre === 'fichier' && fichier && fichier.size > TAILLE_MAX_FICHIER)
      return setErreur({ champ: 'document-fichier', message: 'Fichier trop lourd : 10 Mo au plus.' })
    if (genre === 'lien' && !url.trim()) return setErreur({ champ: 'document-url', message: 'Indiquez l’adresse du lien.' })
    setErreur(null)
    try {
      if (genre === 'fichier' && fichier) {
        setEnvoi(true)
        await ajouterFichier(opportuniteId, fichier, nomFinal, description.trim() || null)
      } else {
        ajouterLien(opportuniteId, url.trim(), nomFinal, description.trim() || null)
      }
      reinitialiser()
      onAjoute(nomFinal)
    } catch (e) {
      setEnvoi(false)
      setErreur({ champ: 'document-fichier', message: e instanceof Error ? e.message : 'L’envoi a échoué.' })
    }
  }

  const erreurDe = (champ: string) => (erreur?.champ === champ ? erreur.message : undefined)

  return (
    <Dialog open={ouvert} onOpenChange={(o) => !o && fermer()}>
      <ContenuDialogue taille="m">
        <form onSubmit={(e) => void valider(e)} noValidate className="grid gap-5">
          <DialogHeader>
            <DialogTitle>Ajouter un document</DialogTitle>
            <DialogDescription>Un fichier (10 Mo au plus) ou un lien vers un document en ligne.</DialogDescription>
          </DialogHeader>

          <RadioGroup
            value={genre}
            onValueChange={(v) => {
              setGenre(v as 'fichier' | 'lien')
              setErreur(null)
            }}
            aria-label="Type de document"
            className="flex gap-6"
          >
            {(
              [
                ['fichier', 'Un fichier'],
                ['lien', 'Un lien'],
              ] as const
            ).map(([valeur, libelle]) => (
              <Label
                key={valeur}
                htmlFor={`document-genre-${valeur}`}
                className="flex min-h-10 cursor-pointer items-center gap-2.5 font-normal"
              >
                <RadioGroupItem id={`document-genre-${valeur}`} value={valeur} />
                {libelle}
              </Label>
            ))}
          </RadioGroup>

          {genre === 'fichier' ? (
            <Champ id="document-fichier" libelle="Fichier" erreur={erreurDe('document-fichier')}>
              <Input
                id="document-fichier"
                type="file"
                onChange={(e) => setFichier(e.target.files?.[0] ?? null)}
                aria-invalid={!!erreurDe('document-fichier')}
                aria-describedby={erreurDe('document-fichier') ? idErreur('document-fichier') : undefined}
                className="h-10 cursor-pointer file:cursor-pointer"
              />
            </Champ>
          ) : (
            <Champ id="document-url" libelle="Adresse du lien" erreur={erreurDe('document-url')}>
              <Input
                id="document-url"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Ex. : https://www.figma.com/…"
                aria-invalid={!!erreurDe('document-url')}
                aria-describedby={erreurDe('document-url') ? idErreur('document-url') : undefined}
                className="h-10"
              />
            </Champ>
          )}

          <Champ id="document-nom" libelle="Nom (facultatif)">
            <Input
              id="document-nom"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              placeholder={genre === 'fichier' ? 'Par défaut : le nom du fichier' : 'Ex. : Maquette de la page d’accueil'}
              className="h-10"
            />
          </Champ>
          <Champ id="document-description" libelle="Description (facultative)">
            <Input
              id="document-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ex. : Devis envoyé le 12 décembre"
              className="h-10"
            />
          </Champ>

          <p aria-live="polite" className="sr-only">
            {envoi ? 'Envoi du fichier en cours…' : ''}
          </p>

          <PiedDialogue>
            <Button type="button" size="sm" variant="outline" onClick={fermer} disabled={envoi}>
              Annuler
            </Button>
            <Button type="submit" size="sm" className="font-semibold" disabled={envoi}>
              {envoi ? 'Envoi…' : 'Ajouter'}
            </Button>
          </PiedDialogue>
        </form>
      </ContenuDialogue>
    </Dialog>
  )
}
