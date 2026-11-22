import type { ReactNode } from 'react'
import { CalendarBlankIcon, PlusIcon, WarningCircleIcon } from '@phosphor-icons/react'

import Bloc from '@/components/commun/Bloc'
import { ID_AJOUT_UNE_PHRASE } from '@/components/commun/AjoutEnUnePhrase'
import { Button } from '@/components/ui/button'
import type { ActionDuJour } from '@/lib/tableau-de-bord'
import type { Contact } from '@/types/database'
import LigneAction from './LigneAction'

interface AFaireAujourdhuiProps {
  enRetard: ActionDuJour[]
  aujourdhui: ActionDuJour[]
  contacts: Contact[]
  aujourdHui: Date
  /** Dernière action traitée, avec un bouton « Annuler » */
  derniere: { texte: string; onAnnuler: () => void } | null
  onFaite: (element: ActionDuJour) => void
  onReporter: (element: ActionDuJour) => void
}

function Groupe({
  id,
  titre,
  icone,
  elements,
  enRetard,
  ...props
}: Pick<AFaireAujourdhuiProps, 'contacts' | 'aujourdHui' | 'onFaite' | 'onReporter'> & {
  id: string
  titre: string
  icone: ReactNode
  elements: ActionDuJour[]
  enRetard: boolean
}) {
  if (elements.length === 0) return null
  return (
    <section aria-labelledby={id} className="mt-6 first:mt-0">
      <h3 id={id} className="mb-3 flex items-center gap-1.5 text-sm font-semibold">
        {icone}
        {titre}
        <span className="text-muted-foreground">({elements.length})</span>
      </h3>
      <ul className="divide-y divide-border">
        {elements.map((el) => (
          <LigneAction
            key={el.action.id}
            element={el}
            contact={props.contacts.find((c) => c.id === el.action.contact_id)}
            enRetard={enRetard}
            aujourdHui={props.aujourdHui}
            onFaite={() => props.onFaite(el)}
            onReporter={() => props.onReporter(el)}
          />
        ))}
      </ul>
    </section>
  )
}

function allerAuChampAjout() {
  const champ = document.getElementById(ID_AJOUT_UNE_PHRASE)
  champ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  champ?.focus({ preventScroll: true })
}

/** Grand bloc « À faire aujourd'hui » : En retard puis Aujourd'hui */
export default function AFaireAujourdhui({ enRetard, aujourdhui, derniere, ...commun }: AFaireAujourdhuiProps) {
  const total = enRetard.length + aujourdhui.length

  return (
    <Bloc
      id="bloc-a-faire"
      titre="À faire aujourd’hui"
      aDroite={
        <span className="rounded-md bg-secondary px-2 py-0.5 text-sm font-semibold">
          {total}
          <span className="sr-only"> action{total > 1 ? 's' : ''}</span>
        </span>
      }
    >
      {/* Retour visible et annoncé après « faite » ou « reporter », avec possibilité d'annuler */}
      <div aria-live="polite">
        {derniere && (
          <p className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-md bg-secondary px-3 py-1 text-sm">
            {derniere.texte}
            <Button variant="ghost" className="h-10 px-2 underline underline-offset-2" onClick={derniere.onAnnuler}>
              Annuler
            </Button>
          </p>
        )}
      </div>

      {total === 0 ? (
        <div className="flex flex-col items-start gap-3 py-2">
          <p className="text-sm text-muted-foreground">
            Rien de prévu aujourd’hui. C’est le bon moment pour ajouter un prospect rencontré récemment.
          </p>
          <Button variant="outline" className="h-10 gap-2" onClick={allerAuChampAjout}>
            <PlusIcon aria-hidden="true" />
            Ajouter un prospect
          </Button>
        </div>
      ) : (
        <>
          <Groupe
            {...commun}
            id="groupe-en-retard"
            titre="En retard"
            icone={<WarningCircleIcon aria-hidden="true" weight="fill" className="text-destructive" />}
            elements={enRetard}
            enRetard
          />
          <Groupe
            {...commun}
            id="groupe-aujourdhui"
            titre="Aujourd’hui"
            icone={<CalendarBlankIcon aria-hidden="true" />}
            elements={aujourdhui}
            enRetard={false}
          />
        </>
      )}
    </Bloc>
  )
}
