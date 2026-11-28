import type { ReactNode } from 'react'
import {
  ArrowSquareOutIcon,
  EnvelopeSimpleIcon,
  LinkedinLogoIcon,
  PencilSimpleIcon,
  PhoneIcon,
  UserPlusIcon,
} from '@phosphor-icons/react'

import { Button } from '@/components/ui/button'
import { initiales, nomContact } from '@/lib/format'
import type { ContactFiche } from '@/types/vues'
import Bloc from '@/components/commun/Bloc'
import BoutonCopier from '@/components/commun/BoutonCopier'

function Ligne({ icone, children, action }: { icone: ReactNode; children: ReactNode; action: ReactNode }) {
  return (
    <li className="flex min-h-10 items-center gap-3 rounded-md bg-secondary pl-3">
      <span aria-hidden="true" className="text-muted-foreground">
        {icone}
      </span>
      <span className="min-w-0 flex-1 truncate text-sm font-medium">{children}</span>
      {action}
    </li>
  )
}

function urlLinkedin(valeur: string): string {
  return valeur.startsWith('http') ? valeur : `https://www.linkedin.com/${valeur.replace(/^\//, '')}`
}

/** Contact principal (email à copier, téléphone à appeler, LinkedIn) + les autres contacts de l'entreprise */
interface CarteContactProps {
  contacts: ContactFiche[]
  /** Absent : on ne peut pas ajouter de contact (porteur de projet sans entreprise) */
  onAjouter?: () => void
  onModifier: (contact: ContactFiche) => void
}

export default function CarteContact({ contacts, onAjouter, onModifier }: CarteContactProps) {
  const [principal, ...autres] = contacts

  return (
    <Bloc
      id="bloc-contact"
      titre={contacts.length > 1 ? 'Contacts' : 'Contact'}
      aDroite={
        <div className="-mr-2 flex">
          {onAjouter && (
            <Button variant="ghost" size="icon" className="size-10" aria-label="Ajouter un contact" onClick={onAjouter}>
              <UserPlusIcon aria-hidden="true" />
            </Button>
          )}
          {principal && (
            <Button
              variant="ghost"
              size="icon"
              className="size-10"
              aria-label={`Modifier ${nomContact(principal)}`}
              onClick={() => onModifier(principal)}
            >
              <PencilSimpleIcon aria-hidden="true" />
            </Button>
          )}
        </div>
      }
    >
      {principal ? (
        <>
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-semibold"
            >
              {initiales(nomContact(principal))}
            </span>
            <div className="min-w-0">
              <p className="truncate font-semibold">{nomContact(principal)}</p>
              {principal.fonction && <p className="truncate text-sm text-muted-foreground">{principal.fonction}</p>}
            </div>
          </div>

          <ul className="mt-4 flex flex-col gap-2">
            {principal.email && (
              <Ligne
                icone={<EnvelopeSimpleIcon />}
                action={<BoutonCopier texte={principal.email} libelle={`Copier l’email de ${nomContact(principal)}`} />}
              >
                {principal.email}
              </Ligne>
            )}
            {principal.telephone && (
              <Ligne
                icone={<PhoneIcon />}
                action={
                  <Button asChild variant="ghost" size="icon" className="size-10">
                    <a href={`tel:${principal.telephone.replace(/\s/g, '')}`} aria-label={`Appeler ${nomContact(principal)}`}>
                      <PhoneIcon aria-hidden="true" />
                    </a>
                  </Button>
                }
              >
                {principal.telephone}
              </Ligne>
            )}
            {principal.linkedin && (
              <Ligne
                icone={<LinkedinLogoIcon />}
                action={
                  <Button asChild variant="ghost" size="icon" className="size-10">
                    <a
                      href={urlLinkedin(principal.linkedin)}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Profil LinkedIn de ${nomContact(principal)} (nouvel onglet)`}
                    >
                      <ArrowSquareOutIcon aria-hidden="true" />
                    </a>
                  </Button>
                }
              >
                {principal.linkedin}
              </Ligne>
            )}
            {!principal.email && !principal.telephone && !principal.linkedin && (
              <li className="text-sm text-muted-foreground">Ni email ni téléphone pour l’instant.</li>
            )}
          </ul>

          {autres.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-x-1 text-sm text-muted-foreground">
              <span>Aussi :</span>
              {autres.map((c) => (
                <Button
                  key={c.id}
                  variant="ghost"
                  className="h-10 px-2 font-normal"
                  aria-label={`Modifier ${nomContact(c)}`}
                  onClick={() => onModifier(c)}
                >
                  <span className="underline underline-offset-2">{nomContact(c)}</span>
                  {c.fonction && <span className="text-muted-foreground">({c.fonction})</span>}
                </Button>
              ))}
            </div>
          )}
        </>
      ) : (
        <p className="text-sm text-muted-foreground">Aucun contact enregistré.</p>
      )}
    </Bloc>
  )
}
