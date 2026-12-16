import { useEffect, useRef, useState } from 'react'
import { PaperPlaneTiltIcon, SparkleIcon } from '@phosphor-icons/react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import Alerte from '@/components/commun/Alerte'
import BoutonCopier from '@/components/commun/BoutonCopier'
import { ajouterNoteASavoir } from '@/hooks/useFicheProspect'
import { nomContact } from '@/lib/format'
import { preparerMessage, type ConsigneReecriture } from '@/lib/ia'
import type { ContactFiche, OpportuniteDetaillee } from '@/types/vues'

const REECRITURES: { consigne: ConsigneReecriture; libelle: string }[] = [
  { consigne: 'plus_court', libelle: 'Plus court' },
  { consigne: 'plus_chaleureux', libelle: 'Plus chaleureux' },
  { consigne: 'plus_formel', libelle: 'Plus formel' },
]

interface PanneauMessageProps {
  ouvert: boolean
  onFermer: () => void
  opportunite: OpportuniteDetaillee
  contacts: ContactFiche[]
  onEnvoye: (message: { contact_id: string | null; angle: string; texte: string }) => void
}

export default function PanneauMessage(props: PanneauMessageProps) {
  return (
    <Sheet open={props.ouvert} onOpenChange={(ouvert) => !ouvert && props.onFermer()}>
      <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-lg">
        {/* Contenu remonté à chaque ouverture : on repart d'une nouvelle proposition */}
        {props.ouvert && <Contenu {...props} />}
      </SheetContent>
    </Sheet>
  )
}

/** Ce qui est en cours : une proposition, une réécriture (sa consigne) ou rien */
type Chargement = null | 'proposition' | ConsigneReecriture

/**
 * L'IA (Edge Function « preparer-message ») propose un angle et un message, puis les réécrit à la demande.
 * Elle ne reçoit jamais le nom du contact et écrit « [prénom] » : on le remplace ici, à l'affichage
 * (la fonction le masque de nouveau si le message repart pour une réécriture).
 * Un brouillon déjà préparé pour la prochaine action (Cowork) est montré tel quel, sans appel à l'IA.
 */
function Contenu({ opportunite, contacts, onEnvoye }: PanneauMessageProps) {
  const action = opportunite.prochaineAction
  const [contactId, setContactId] = useState(action?.contact_id ?? opportunite.contact_id ?? contacts[0]?.id ?? '')
  const contact = contacts.find((c) => c.id === contactId)
  const brouillon = action?.brouillon?.texte ?? null

  const [angle, setAngle] = useState(brouillon ? (action?.brouillon?.angle ?? action?.contexte ?? '') : '')
  const [texte, setTexte] = useState(brouillon ?? '')
  const [tutoiement, setTutoiement] = useState(false)
  const [chargement, setChargement] = useState<Chargement>(brouillon ? null : 'proposition')
  const [erreur, setErreur] = useState<{ message: string; reessayer: () => void } | null>(null)
  const [annonce, setAnnonce] = useState('')
  const [info, setInfo] = useState('')
  /** Info prise en compte par la dernière réécriture, à proposer d'enregistrer dans « À savoir » */
  const [infoAEnregistrer, setInfoAEnregistrer] = useState<string | null>(null)
  const [infoEnregistree, setInfoEnregistree] = useState(false)
  /** Numéro de la demande en cours : une réponse arrivée après une autre demande, ou après fermeture, est ignorée */
  const demande = useRef(0)

  const personnaliser = (s: string) => (contact?.prenom ? s.replaceAll('[prénom]', contact.prenom) : s)

  async function demander(consigne: ConsigneReecriture | null, infoAjoutee = '') {
    const numero = ++demande.current
    setChargement(consigne ?? 'proposition')
    setErreur(null)
    setAnnonce(consigne ? 'Réécriture du message en cours…' : 'Préparation du message en cours…')
    try {
      const reponse = await preparerMessage({
        opportunite_id: opportunite.id,
        contact_id: contactId || null,
        ...(consigne ? { consigne, angle, message: texte, info: infoAjoutee || undefined } : {}),
      })
      if (numero !== demande.current) return
      setAngle(personnaliser(reponse.angle))
      setTexte(personnaliser(reponse.message))
      if (consigne === 'tutoyer') setTutoiement(true)
      if (consigne === 'vouvoyer') setTutoiement(false)
      if (consigne === 'info') {
        setInfo('')
        setInfoAEnregistrer(infoAjoutee)
        setInfoEnregistree(false)
      }
      setAnnonce(consigne ? 'Message réécrit.' : 'Message proposé. Relisez-le avant de l’envoyer.')
    } catch (e) {
      if (numero !== demande.current) return
      setErreur({
        message: e instanceof Error ? e.message : 'Erreur inconnue',
        reessayer: () => void demander(consigne, infoAjoutee),
      })
      setAnnonce('')
    } finally {
      if (numero === demande.current) setChargement(null)
    }
  }

  // Première proposition à l'ouverture, sauf si un brouillon existe déjà
  useEffect(() => {
    const compteur = demande
    if (!brouillon) void demander(null)
    return () => {
      compteur.current++
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const occupe = chargement !== null
  const sansTexte = !texte.trim()

  function enregistrerInfo() {
    if (!infoAEnregistrer) return
    // Sur l'entreprise s'il y en a une, sinon sur le contact (porteur de projet)
    ajouterNoteASavoir({
      entreprise_id: opportunite.entreprise_id,
      contact_id: opportunite.entreprise_id ? null : contactId || null,
      texte: infoAEnregistrer,
      privee: false,
    })
    setInfoEnregistree(true)
    setAnnonce('Info enregistrée dans « À savoir ».')
  }

  return (
    <>
      <SheetHeader className="border-b border-border p-5">
        <SheetTitle className="flex items-center gap-2 text-lg">
          <SparkleIcon aria-hidden="true" className="text-ia" />
          Préparer un message
        </SheetTitle>
        <SheetDescription>
          Pour {contact ? nomContact(contact) : 'votre contact'} · {opportunite.nom}. Rien n’est envoyé à votre
          place : copiez le message, envoyez-le depuis votre messagerie, puis marquez-le comme envoyé.
        </SheetDescription>
      </SheetHeader>

      <div className="flex flex-col gap-5 p-5">
        {contacts.length > 1 && (
          <div className="grid gap-1.5">
            <Label htmlFor="message-contact">Destinataire</Label>
            <Select value={contactId} onValueChange={setContactId} disabled={occupe}>
              <SelectTrigger id="message-contact" className="h-10! w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {contacts.map((c) => (
                  <SelectItem key={c.id} value={c.id} className="min-h-10">
                    {nomContact(c)}
                    {c.fonction && <span className="text-muted-foreground"> · {c.fonction}</span>}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Annonce du résultat aux lecteurs d'écran */}
        <p aria-live="polite" className="sr-only">
          {annonce}
        </p>

        {erreur && (
          <Alerte
            genre="bloquant"
            role="alert"
            titre="L’IA n’a pas pu préparer le message."
            actions={
              <Button size="sm" variant="outline" className="h-10" onClick={erreur.reessayer}>
                Réessayer
              </Button>
            }
          >
            {erreur.message}. Vous pouvez réessayer ou écrire le message vous-même.
          </Alerte>
        )}

        <section aria-labelledby="titre-angle" aria-busy={chargement === 'proposition'} className="rounded-lg bg-ia/10 p-4">
          <h3 id="titre-angle" className="flex items-center gap-1.5 text-sm font-semibold">
            <SparkleIcon aria-hidden="true" className="text-ia" />
            Angle d’approche
          </h3>
          {chargement === 'proposition' ? (
            <div className="mt-2 grid gap-1.5" aria-hidden="true">
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-2/3" />
            </div>
          ) : (
            <p className="mt-1 text-sm">{angle || 'Aucun angle proposé : écrivez le message vous-même.'}</p>
          )}
        </section>

        <div className="grid gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="message-texte">Message</Label>
            {occupe && (
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <SparkleIcon aria-hidden="true" size={16} className="animate-pulse text-ia motion-reduce:animate-none" />
                {chargement === 'proposition' ? 'L’IA prépare le message…' : 'L’IA réécrit le message…'}
              </span>
            )}
          </div>
          <Textarea
            id="message-texte"
            value={texte}
            onChange={(e) => setTexte(e.target.value)}
            readOnly={occupe}
            aria-busy={occupe}
            placeholder={occupe ? '' : 'Écrivez votre message'}
            className="min-h-48 resize-y"
          />
          {texte.includes('[prénom]') && (
            <p className="text-xs text-muted-foreground">Remplacez « [prénom] » par le prénom de votre contact avant d’envoyer.</p>
          )}
        </div>

        <fieldset className="grid gap-2" disabled={occupe}>
          <legend className="mb-2 text-sm font-medium">Réécrire</legend>
          <div className="flex flex-wrap gap-2">
            {REECRITURES.map(({ consigne, libelle }) => (
              <Button
                key={consigne}
                size="sm"
                variant="outline"
                className="h-10"
                disabled={occupe || sansTexte}
                onClick={() => void demander(consigne)}
              >
                {libelle}
              </Button>
            ))}
            <Button
              size="sm"
              variant="outline"
              className="h-10"
              disabled={occupe || sansTexte}
              onClick={() => void demander(tutoiement ? 'vouvoyer' : 'tutoyer')}
            >
              {tutoiement ? 'Vouvoyer' : 'Tutoyer'}
            </Button>
          </div>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              if (info.trim() && !sansTexte) void demander('info', info.trim())
            }}
          >
            <Label htmlFor="message-info" className="sr-only">
              Ajouter une info
            </Label>
            <Input
              id="message-info"
              value={info}
              maxLength={500}
              onChange={(e) => setInfo(e.target.value)}
              placeholder="Ajouter une info (ex. : on s’est vus au salon de Montauban)"
              className="h-10 flex-1"
            />
            <Button type="submit" size="sm" variant="outline" className="h-10" disabled={occupe || sansTexte || !info.trim()}>
              Ajouter
            </Button>
          </form>
          {infoAEnregistrer &&
            (infoEnregistree ? (
              <p className="text-xs text-muted-foreground">Info enregistrée dans « À savoir ».</p>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-carte bg-surface-neutre p-3 text-sm">
                <span>Garder « {infoAEnregistrer} » dans « À savoir » ?</span>
                <Button size="sm" variant="outline" className="h-10" onClick={enregistrerInfo}>
                  Enregistrer
                </Button>
              </div>
            ))}
          <Button
            size="sm"
            variant="link"
            className="h-10 justify-self-start px-0"
            disabled={occupe}
            onClick={() => void demander(null)}
          >
            Proposer un autre message
          </Button>
        </fieldset>
      </div>

      <SheetFooter className="mt-auto flex-row flex-wrap justify-end gap-2 border-t border-border p-5">
        <BoutonCopier texte={texte} libelle="Copier le message" avecTexte variant="outline" />
        <Button
          className="h-10 gap-2 font-semibold"
          disabled={sansTexte || occupe}
          onClick={() => onEnvoye({ contact_id: contactId || null, angle, texte: texte.trim() })}
        >
          <PaperPlaneTiltIcon aria-hidden="true" />
          Marquer comme envoyé
        </Button>
      </SheetFooter>
    </>
  )
}
