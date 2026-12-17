import { useState, type FormEvent } from 'react'
import {
  CalendarIcon,
  CheckCircleIcon,
  EnvelopeIcon,
  HandshakeIcon,
  NoteIcon,
  PhoneIcon,
  VideoCameraIcon,
  XCircleIcon,
  type Icon,
} from '@phosphor-icons/react'

import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import type { ElementHistorique } from '@/hooks/useFicheProspect'
import { dateEtHeure, jourCourt } from '@/lib/dates'
import { nomContact } from '@/lib/format'
import type { Action, Contact, Echange, TypeEchange } from '@/types/database'
import { LIBELLES_TYPE_ACTION, LIBELLES_TYPE_ECHANGE } from '@/types/libelles'
import Bloc from '@/components/commun/Bloc'

const ICONES: Record<TypeEchange, Icon> = {
  email: EnvelopeIcon,
  appel: PhoneIcon,
  visio: VideoCameraIcon,
  rdv_sur_place: CalendarIcon,
  rencontre: HandshakeIcon,
  note: NoteIcon,
}

/** Onglets de l'historique et types d'échanges qu'ils montrent */
const ONGLETS = {
  tous: { libelle: 'Tous', types: null },
  emails: { libelle: 'Emails', types: ['email'] },
  appels: { libelle: 'Appels', types: ['appel'] },
  rdv: { libelle: 'Rendez-vous', types: ['rdv_sur_place', 'visio', 'rencontre'] },
  notes: { libelle: 'Notes', types: ['note'] },
} satisfies Record<string, { libelle: string; types: TypeEchange[] | null }>
type Onglet = keyof typeof ONGLETS

const NOMBRE_VISIBLE = 5

function titreEchange(e: Echange): string {
  if (e.type === 'email') return e.sens === 'recu' ? 'Email reçu' : 'Email envoyé'
  const duree = e.duree_min ? ` (${e.duree_min} min)` : ''
  return LIBELLES_TYPE_ECHANGE[e.type] + duree
}

/** « Relance du 21 déc. annulée : passage en Pas pour cette fois » (sans motif : annulée par l'utilisateur) */
function titreAnnulation(a: Action, aujourdHui: Date): string {
  const motif = a.motif_annulation ? ` : ${a.motif_annulation}` : ''
  return `${LIBELLES_TYPE_ACTION[a.type]} du ${jourCourt(a.date_prevue, aujourdHui)} annulée${motif}`
}

interface HistoriqueProps {
  opportuniteId: string | null
  contacts: Contact[]
  elements: ElementHistorique[]
  /** Rendez-vous à venir (échanges datés dans le futur) */
  aVenir: Echange[]
  aujourdHui: Date
  onAjouter: (echange: { type: TypeEchange; texte: string; contact_id: string | null }) => void
  /** Ouvre la fenêtre « Planifier un rendez-vous » */
  onPlanifier: () => void
}

/** Saisie d'un échange (phase 1 : le texte est enregistré tel quel ; étape 5 : l'IA en tire type, date, contact et résumé) */
function SaisieEchange({ contacts, onAjouter }: Pick<HistoriqueProps, 'contacts' | 'onAjouter'>) {
  const [texte, setTexte] = useState('')
  const [type, setType] = useState<TypeEchange>('note')
  const [contactId, setContactId] = useState(contacts[0]?.id ?? '')
  const [erreur, setErreur] = useState('')

  function enregistrer(evenement: FormEvent) {
    evenement.preventDefault()
    if (!texte.trim()) {
      setErreur('Écrivez quelques mots sur l’échange avant d’enregistrer.')
      return
    }
    onAjouter({ type, texte: texte.trim(), contact_id: contactId || null })
    setTexte('')
    setErreur('')
  }

  return (
    <form onSubmit={enregistrer} className="rounded-lg border border-border p-3">
      <label htmlFor="saisie-echange" className="sr-only">
        Écrire une note ou ajouter un échange
      </label>
      <Textarea
        id="saisie-echange"
        value={texte}
        onChange={(e) => setTexte(e.target.value)}
        placeholder="Ex. : Appel avec Claire, elle valide la proposition mais veut décaler le démarrage à janvier."
        aria-describedby={erreur ? 'erreur-echange' : undefined}
        className="min-h-20 resize-y border-0 p-1 shadow-none focus-visible:ring-0"
      />
      {erreur && (
        <p id="erreur-echange" className="px-1 text-sm text-destructive">
          {erreur}
        </p>
      )}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Select value={type} onValueChange={(v) => setType(v as TypeEchange)}>
          <SelectTrigger className="h-10! w-auto" aria-label="Type d’échange">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(LIBELLES_TYPE_ECHANGE) as TypeEchange[]).map((t) => {
              const Icone = ICONES[t]
              return (
                <SelectItem key={t} value={t} className="min-h-10">
                  <Icone aria-hidden="true" />
                  {LIBELLES_TYPE_ECHANGE[t]}
                </SelectItem>
              )
            })}
          </SelectContent>
        </Select>
        {contacts.length > 1 && (
          <Select value={contactId} onValueChange={setContactId}>
            <SelectTrigger className="h-10! w-auto" aria-label="Avec quel contact">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {contacts.map((c) => (
                <SelectItem key={c.id} value={c.id} className="min-h-10">
                  {nomContact(c)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        <Button type="submit" variant="outline" className="ml-auto h-10">
          Enregistrer
        </Button>
      </div>
    </form>
  )
}

/** Historique des échanges : saisie, onglets, ligne de temps verticale (le plus récent en haut) */
export default function Historique({ opportuniteId, contacts, elements, aVenir, aujourdHui, onAjouter, onPlanifier }: HistoriqueProps) {
  const [onglet, setOnglet] = useState<Onglet>('tous')
  const [toutVoir, setToutVoir] = useState(false)

  const types: readonly TypeEchange[] | null = ONGLETS[onglet].types
  const filtres = types
    ? elements.filter((el) => el.genre === 'echange' && types.includes(el.echange.type))
    : elements
  const visibles = toutVoir ? filtres : filtres.slice(0, NOMBRE_VISIBLE)
  const contactDe = (id: string | null) => contacts.find((c) => c.id === id)

  return (
    <Bloc
      id="bloc-historique"
      titre="Historique des échanges"
      aDroite={
        <div className="flex items-center gap-3">
          {/* Un rendez-vous à venir ne se saisit pas dans l'historique (le passé) : il se planifie */}
          {opportuniteId && (
            <Button size="sm" variant="outline" onClick={onPlanifier}>
              Planifier un rendez-vous
            </Button>
          )}
          <span className="rounded-md bg-secondary px-2 py-0.5 text-xs font-semibold">
            {elements.length}
            <span className="sr-only"> élément{elements.length > 1 ? 's' : ''}</span>
          </span>
        </div>
      }
    >
      {aVenir.length > 0 && (
        <section aria-labelledby="titre-a-venir" className="mb-5 rounded-lg bg-secondary p-4">
          <h3 id="titre-a-venir" className="text-sm font-semibold">
            À venir
          </h3>
          <ul className="mt-2 flex flex-col gap-2">
            {aVenir.map((e) => {
              const Icone = ICONES[e.type]
              return (
                <li key={e.id} className="flex items-start gap-3 text-sm">
                  <Icone aria-hidden="true" size={16} className="mt-0.5 shrink-0 text-violet-texte" />
                  <div className="min-w-0">
                    <p>
                      <span className="font-semibold">{titreEchange(e)}</span>
                      <span className="text-muted-foreground"> · {dateEtHeure(e.date, aujourdHui)}</span>
                    </p>
                    <p className="text-muted-foreground">{e.resume}</p>
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {opportuniteId && <SaisieEchange contacts={contacts} onAjouter={onAjouter} />}

      <Tabs
        value={onglet}
        onValueChange={(v) => {
          setOnglet(v as Onglet)
          setToutVoir(false)
        }}
        className="mt-5"
      >
        <TabsList variant="line" className="h-auto! min-h-10 w-full flex-wrap justify-start gap-0 border-b border-border sm:gap-1">
          {(Object.keys(ONGLETS) as Onglet[]).map((cle) => (
            <TabsTrigger key={cle} value={cle} className="h-10 flex-none px-1.5 sm:px-3">
              {ONGLETS[cle].libelle}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* Un seul panneau, celui de l'onglet actif : la liste filtrée */}
        <TabsContent value={onglet}>
      {visibles.length === 0 ? (
        <p className="py-6 text-sm text-muted-foreground">Aucun échange de ce type pour l’instant.</p>
      ) : (
        <ol className="mt-3">
          {visibles.map((el, i) => {
            const annulee = el.genre === 'action' && el.action.statut === 'annulee'
            const Icone = el.genre === 'echange' ? ICONES[el.echange.type] : annulee ? XCircleIcon : CheckCircleIcon
            const titre =
              el.genre === 'echange'
                ? titreEchange(el.echange)
                : annulee
                  ? titreAnnulation(el.action, aujourdHui)
                  : `Action faite : ${LIBELLES_TYPE_ACTION[el.action.type]}`
            // Une annulation tient en une ligne
            const texte = el.genre === 'echange' ? el.echange.resume : annulee ? null : el.action.contexte
            const contact = contactDe(el.genre === 'echange' ? el.echange.contact_id : el.action.contact_id)
            const dernier = i === visibles.length - 1
            return (
              <li key={el.id} className="relative flex gap-4 pb-6 last:pb-0">
                {/* Ligne verticale qui relie les icônes */}
                {!dernier && <span aria-hidden="true" className="absolute top-10 bottom-1 left-[19px] w-px bg-border" />}
                <span
                  aria-hidden="true"
                  // Icônes de l'historique : 16 px, violettes, dans une pastille violet pâle
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-violet-pastel text-violet-texte"
                >
                  <Icone size={16} />
                </span>
                <div className="min-w-0 flex-1 pt-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                    <h3 className="text-sm font-semibold">
                      {titre}
                      {contact && contacts.length > 1 && (
                        <span className="font-normal text-muted-foreground"> · avec {nomContact(contact)}</span>
                      )}
                    </h3>
                    <time dateTime={el.date} className="text-xs text-muted-foreground">
                      {dateEtHeure(el.date, aujourdHui)}
                    </time>
                  </div>
                  {texte && <p className="mt-1 text-sm whitespace-pre-line">{texte}</p>}
                </div>
              </li>
            )
          })}
        </ol>
      )}

      {filtres.length > NOMBRE_VISIBLE && (
        <Button variant="ghost" className="mt-4 h-10 self-start" onClick={() => setToutVoir(!toutVoir)}>
          {toutVoir ? 'Voir moins' : `Voir tout (${filtres.length})`}
        </Button>
      )}
        </TabsContent>
      </Tabs>
    </Bloc>
  )
}
