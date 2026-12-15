import { useState, type KeyboardEvent } from 'react'
import { CalendarIcon, CaretLeftIcon, CaretRightIcon, CheckSquareIcon, WarningIcon } from '@phosphor-icons/react'

import { Button } from '@/components/ui/button'
import { COULEURS_TYPE_ACTION } from '@/lib/couleurs'
import { heureCourte, jourCourt, jourISO } from '@/lib/dates'
import { nomContact } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Etape } from '@/types/database'
import type { ActionAvecBrouillon, ContactFiche } from '@/types/vues'
import { LIBELLES_TYPE_ACTION } from '@/types/libelles'
import Bloc from '@/components/commun/Bloc'

interface CarteProchaineActionProps {
  /** Actions à faire de la carte, la plus proche d'abord */
  actions: ActionAvecBrouillon[]
  /** Étape de la carte (null : pas de carte) */
  etape: Etape | null
  contacts: ContactFiche[]
  aujourdHui: Date
  onMarquerFaite: (id: string) => void
  onAnnuler: (id: string) => void
}

/** Pastille d'état : En retard (icône + texte), Aujourd'hui ou Prévue */
function Etat({ datePrevue, aujourdHui }: { datePrevue: string; aujourdHui: Date }) {
  const jour = jourISO(aujourdHui)
  if (datePrevue < jour) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-card px-2.5 py-0.5 text-xs font-semibold text-destructive">
        <WarningIcon aria-hidden="true" size={16} />
        En retard
      </span>
    )
  }
  return (
    <span className="rounded-full bg-violet-pastel px-2.5 py-0.5 text-xs font-semibold text-violet-texte">
      {datePrevue === jour ? 'Aujourd’hui' : 'Prévue'}
    </span>
  )
}

/**
 * Prochaine action de la carte, mise en avant sur fond violet vif (texte et bouton blancs, étiquettes pastel).
 * Plusieurs actions à faire : présentées une par une (flèches précédent / suivant, ou flèches du clavier), avec un compteur « 1 / 3 ».
 */
export default function CarteProchaineAction({ actions, etape, contacts, aujourdHui, onMarquerFaite, onAnnuler }: CarteProchaineActionProps) {
  const [position, setPosition] = useState(0)
  // Une action marquée faite disparaît de la liste : on reste dans les bornes
  const index = Math.min(position, Math.max(actions.length - 1, 0))
  const action = actions[index] ?? null
  const plusieurs = actions.length > 1
  const terminee = etape === 'signe' || etape === 'pas_pour_cette_fois'
  const contact = action ? contacts.find((c) => c.id === action.contact_id) : undefined

  const aller = (i: number) => setPosition(Math.min(Math.max(i, 0), actions.length - 1))

  function clavier(evenement: KeyboardEvent) {
    if (!plusieurs) return
    if (evenement.key === 'ArrowLeft') aller(index - 1)
    else if (evenement.key === 'ArrowRight') aller(index + 1)
    else return
    evenement.preventDefault()
  }

  return (
    <Bloc
      id="bloc-prochaine-action"
      titre={plusieurs ? 'Prochaines actions' : 'Prochaine action'}
      aDroite={
        plusieurs && (
          <div className="-mr-2 flex items-center gap-1" onKeyDown={clavier}>
            <Button
              variant="ghost"
              size="icon"
              className="size-10 rounded-full text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground disabled:opacity-40"
              aria-label="Action précédente"
              disabled={index === 0}
              onClick={() => aller(index - 1)}
            >
              <CaretLeftIcon aria-hidden="true" weight="bold" />
            </Button>
            <span className="min-w-10 text-center text-sm font-semibold tabular-nums" aria-live="polite">
              <span className="sr-only">Action </span>
              {index + 1} / {actions.length}
              <span className="sr-only"> : {action && LIBELLES_TYPE_ACTION[action.type]}</span>
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="size-10 rounded-full text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground disabled:opacity-40"
              aria-label="Action suivante"
              disabled={index === actions.length - 1}
              onClick={() => aller(index + 1)}
            >
              <CaretRightIcon aria-hidden="true" weight="bold" />
            </Button>
          </div>
        )
      }
      // Exception à la règle « violet vif réservé aux boutons » : c'est l'action à faire, elle doit sauter aux yeux
      // (le violet nuit se confondait avec le menu)
      className={cn('h-full', action && 'bg-primary text-primary-foreground')}
    >
      {action ? (
        <div className="flex flex-1 flex-col" onKeyDown={clavier}>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn('rounded-full px-2.5 py-0.5 text-xs font-semibold', COULEURS_TYPE_ACTION[action.type].etiquette)}
            >
              {LIBELLES_TYPE_ACTION[action.type]}
            </span>
            <Etat datePrevue={action.date_prevue} aujourdHui={aujourdHui} />
          </div>
          <p className="mt-3 flex items-center gap-2 font-semibold">
            <CalendarIcon aria-hidden="true" />
            {jourCourt(action.date_prevue, aujourdHui)}
            {action.heure && `, ${heureCourte(action.heure)}`}
          </p>
          {contact && <p className="mt-1 text-sm">Avec {nomContact(contact)}</p>}
          {action.contexte && <p className="mt-3 line-clamp-3 text-sm">{action.contexte}</p>}
          <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
            <Button
              variant="outline"
              className="h-10 flex-1 gap-2 border-transparent bg-card text-primary hover:bg-card/90 hover:text-primary"
              onClick={() => onMarquerFaite(action.id)}
            >
              <CheckSquareIcon aria-hidden="true" />
              Marquer comme fait
            </Button>
            {/* Bouton secondaire à bordure blanche : l'action passe en annulée, un message permet de revenir en arrière */}
            <Button
              variant="outline"
              className="h-10 border-primary-foreground bg-transparent text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground"
              onClick={() => onAnnuler(action.id)}
            >
              Annuler cette action
            </Button>
          </div>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          {terminee
            ? 'Aucune action n’est proposée à cette étape.'
            : 'Aucune action prévue. Préparez un message pour relancer la discussion.'}
        </p>
      )}
    </Bloc>
  )
}
