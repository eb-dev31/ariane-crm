import { useState } from 'react'
import { Link } from 'react-router'
import { ArrowRightIcon, ClockIcon } from '@phosphor-icons/react'

import BoutonCopier from '@/components/commun/BoutonCopier'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { jourCourt } from '@/lib/dates'
import { nomContact } from '@/lib/format'
import type { ActionDuJour } from '@/lib/tableau-de-bord'
import type { Contact } from '@/types/database'
import { LIBELLES_TYPE_ACTION } from '@/types/libelles'

interface LigneActionProps {
  element: ActionDuJour
  contact: Contact | undefined
  enRetard: boolean
  aujourdHui: Date
  onFaite: () => void
  onReporter: () => void
}

/** Une tâche du jour : case à cocher, type, entreprise, contact, contexte, brouillon, Ouvrir la fiche / Reporter */
export default function LigneAction({ element, contact, enRetard, aujourdHui, onFaite, onReporter }: LigneActionProps) {
  const { action, opportunite } = element
  const [brouillonVisible, setBrouillonVisible] = useState(false)
  const idCase = `faite-${action.id}`
  const idBrouillon = `brouillon-${action.id}`
  const type = LIBELLES_TYPE_ACTION[action.type]

  return (
    <li className="flex gap-3 py-4 first:pt-0 last:pb-0">
      {/* Zone cliquable de 40 px autour de la case */}
      <label htmlFor={idCase} className="-mt-2 -ml-2 flex size-10 shrink-0 cursor-pointer items-center justify-center">
        <Checkbox
          id={idCase}
          checked={false}
          onCheckedChange={(v) => v === true && onFaite()}
          aria-label={`Marquer comme faite : ${type}, ${opportunite.entreprise.nom}`}
          // Petits contrôles en gris foncé, jamais en lime
          className="size-5 data-checked:border-foreground data-checked:bg-foreground data-checked:text-background"
        />
      </label>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {action.heure && (
            <span className="inline-flex items-center gap-1 text-sm font-semibold">
              <ClockIcon aria-hidden="true" size={16} />
              {action.heure.replace(':', 'h')}
            </span>
          )}
          <span className="rounded-md bg-secondary px-2 py-0.5 text-xs font-medium">{type}</span>
          <span className="font-semibold">{opportunite.entreprise.nom}</span>
          {contact && <span className="text-sm text-muted-foreground">· {nomContact(contact)}</span>}
          {enRetard && <span className="text-xs text-muted-foreground">· prévue le {jourCourt(action.date_prevue, aujourdHui)}</span>}
        </div>
        {action.contexte && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{action.contexte}</p>}

        {action.brouillon && (
          <>
            <Button
              variant="ghost"
              className="mt-1 -ml-2 h-10 px-2 text-sm"
              aria-expanded={brouillonVisible}
              aria-controls={idBrouillon}
              onClick={() => setBrouillonVisible(!brouillonVisible)}
            >
              {brouillonVisible ? 'Masquer le brouillon' : 'Voir le brouillon'}
            </Button>
            {brouillonVisible && (
              <div id={idBrouillon} className="mt-1 flex items-start gap-2 rounded-md bg-secondary p-3">
                <p className="flex-1 text-sm whitespace-pre-line">{action.brouillon}</p>
                <BoutonCopier texte={action.brouillon} libelle="Copier le brouillon" />
              </div>
            )}
          </>
        )}
      </div>

      <div className="flex shrink-0 flex-col items-stretch gap-1 sm:flex-row sm:items-start">
        <Button asChild variant="outline" className="h-10 gap-1.5">
          <Link to={`/prospects/${opportunite.entreprise_id}`} aria-label={`Ouvrir la fiche ${opportunite.entreprise.nom}`}>
            <span className="hidden sm:inline">Ouvrir la fiche</span>
            <span className="sm:hidden">Fiche</span>
            <ArrowRightIcon aria-hidden="true" />
          </Link>
        </Button>
        <Button
          variant="ghost"
          className="h-10"
          onClick={onReporter}
          aria-label={`Reporter : ${type}, ${opportunite.entreprise.nom}`}
        >
          Reporter
        </Button>
      </div>
    </li>
  )
}
