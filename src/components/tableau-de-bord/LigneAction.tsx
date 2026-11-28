import { useState } from 'react'
import { Link } from 'react-router'
import { ArrowCircleDownIcon, ArrowCircleRightIcon, ClockIcon } from '@phosphor-icons/react'

import BoutonCopier from '@/components/commun/BoutonCopier'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { jourCourt } from '@/lib/dates'
import { nomContact } from '@/lib/format'
import type { ActionDuJour } from '@/lib/tableau-de-bord'
import type { Contact } from '@/types/database'
import { LIBELLES_TYPE_ACTION } from '@/types/libelles'
import { COULEURS_TYPE_ACTION } from '@/lib/couleurs'
import { cn } from '@/lib/utils'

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
  const couleur = COULEURS_TYPE_ACTION[action.type]

  return (
    <li className={cn('flex gap-3 rounded-carte border-l-4 bg-background p-3', couleur.bordure)}>
      {/* Zone cliquable de 40 px autour de la case, « Fait » écrit dessous */}
      <label
        htmlFor={idCase}
        className="-ml-2 flex w-10 shrink-0 cursor-pointer flex-col items-center gap-1 self-start pt-0.5"
      >
        <Checkbox
          id={idCase}
          checked={false}
          onCheckedChange={(v) => v === true && onFaite()}
          aria-label={`Marquer comme faite : ${type}, ${opportunite.entreprise.nom}`}
          // Petits contrôles en gris foncé, jamais en lime
          className="size-5 data-checked:border-foreground data-checked:bg-foreground data-checked:text-background"
        />
        <span aria-hidden="true" className="text-xs text-muted-foreground">
          Fait
        </span>
      </label>

      <div className="min-w-0 flex-1">
        {/* Texte à gauche ; boutons empilés à droite (sous le texte sur téléphone) */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              {action.heure && (
                <span className="inline-flex items-center gap-1 text-sm font-semibold">
                  <ClockIcon aria-hidden="true" size={16} />
                  {action.heure.replace(':', 'h')}
                </span>
              )}
              <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-semibold', couleur.etiquette)}>{type}</span>
              <span className="font-semibold">{opportunite.entreprise.nom}</span>
              {contact && <span className="text-sm text-muted-foreground">· {nomContact(contact)}</span>}
              {enRetard && <span className="text-xs text-muted-foreground">· prévue le {jourCourt(action.date_prevue, aujourdHui)}</span>}
            </div>
            {action.contexte && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{action.contexte}</p>}
            {action.brouillon && (
              <Button
                size="sm"
                variant="link"
                className="mt-1 px-0"
                aria-expanded={brouillonVisible}
                aria-controls={idBrouillon}
                onClick={() => setBrouillonVisible(!brouillonVisible)}
              >
                {brouillonVisible ? (
                  <ArrowCircleDownIcon aria-hidden="true" size={16} />
                ) : (
                  <ArrowCircleRightIcon aria-hidden="true" size={16} />
                )}
                <span>{brouillonVisible ? 'Masquer le brouillon' : 'Voir le brouillon'}</span>
              </Button>
            )}
          </div>

          {/* Boutons texte empilés, même largeur : plein = action principale, bordure = action secondaire */}
          <div className="flex flex-wrap gap-2 sm:w-40 sm:shrink-0 sm:flex-col sm:items-stretch">
            <Button asChild size="sm">
              <Link to={`/prospects/${opportunite.entreprise_id}`} aria-label={`Ouvrir la fiche ${opportunite.entreprise.nom}`}>
                Ouvrir la fiche
              </Link>
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={onReporter}
              aria-label={`Reporter : ${type}, ${opportunite.entreprise.nom}`}
            >
              Reporter
            </Button>
          </div>
        </div>

        {action.brouillon && brouillonVisible && (
          <div id={idBrouillon} className="mt-2 flex items-start gap-2 rounded-carte bg-card p-3 shadow-xs">
            <p className="flex-1 text-sm whitespace-pre-line">{action.brouillon}</p>
            <BoutonCopier texte={action.brouillon} libelle="Copier le brouillon" />
          </div>
        )}
      </div>
    </li>
  )
}
