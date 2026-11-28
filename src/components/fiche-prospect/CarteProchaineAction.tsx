import { CalendarIcon, CheckSquareIcon, WarningIcon } from '@phosphor-icons/react'

import { Button } from '@/components/ui/button'
import { heureCourte, jourCourt, jourISO } from '@/lib/dates'
import { nomContact } from '@/lib/format'
import type { ContactFiche } from '@/types/vues'
import { LIBELLES_TYPE_ACTION } from '@/types/libelles'
import type { OpportuniteDetaillee } from '@/types/vues'
import Bloc from '@/components/commun/Bloc'

interface CarteProchaineActionProps {
  opportunite: OpportuniteDetaillee | null
  contacts: ContactFiche[]
  aujourdHui: Date
  onMarquerFaite: (id: string) => void
}

/** Pastille d'état : En retard (icône + texte), Aujourd'hui ou Prévue */
function Etat({ datePrevue, aujourdHui }: { datePrevue: string; aujourdHui: Date }) {
  const jour = jourISO(aujourdHui)
  if (datePrevue < jour) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-destructive">
        <WarningIcon aria-hidden="true" size={16} />
        En retard
      </span>
    )
  }
  return (
    <span className="rounded-full bg-card px-2.5 py-0.5 text-xs font-medium">
      {datePrevue === jour ? 'Aujourd’hui' : 'Prévue'}
    </span>
  )
}

export default function CarteProchaineAction({ opportunite, contacts, aujourdHui, onMarquerFaite }: CarteProchaineActionProps) {
  const action = opportunite?.prochaineAction ?? null
  const terminee = opportunite?.etape === 'signe' || opportunite?.etape === 'pas_pour_cette_fois'
  const contact = action ? contacts.find((c) => c.id === action.contact_id) : undefined

  return (
    <Bloc
      id="bloc-prochaine-action"
      titre="Prochaine action"
      aDroite={action && <Etat datePrevue={action.date_prevue} aujourdHui={aujourdHui} />}
      // Mise en avant : fond dégradé violet pâle → rose pâle quand une action est prévue
      className={action ? 'bg-linear-to-br from-violet-pastel to-rose-pastel' : undefined}
    >
      {action ? (
        <>
          <p className="flex items-center gap-2 font-semibold">
            <CalendarIcon aria-hidden="true" className="text-violet-texte" />
            {LIBELLES_TYPE_ACTION[action.type]} · {jourCourt(action.date_prevue, aujourdHui)}
            {action.heure && `, ${heureCourte(action.heure)}`}
          </p>
          {contact && <p className="mt-1 text-sm text-muted-foreground">Avec {nomContact(contact)}</p>}
          {action.contexte && <p className="mt-3 line-clamp-3 text-sm">{action.contexte}</p>}
          <div className="mt-auto pt-4">
            <Button variant="outline" className="h-10 w-full gap-2 bg-card" onClick={() => onMarquerFaite(action.id)}>
              <CheckSquareIcon aria-hidden="true" />
              Marquer comme fait
            </Button>
          </div>
        </>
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
