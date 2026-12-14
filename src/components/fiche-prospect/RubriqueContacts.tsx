import type { ReactNode } from 'react'
import {
  ArrowSquareOutIcon,
  EnvelopeIcon,
  LinkedinLogoIcon,
  PencilIcon,
  PhoneIcon,
  UserPlusIcon,
} from '@phosphor-icons/react'

import { Button } from '@/components/ui/button'
import { initiales, nomContact } from '@/lib/format'
import type { ContactFiche } from '@/types/vues'
import BoutonCopier from '@/components/commun/BoutonCopier'
import Rubrique from './Rubrique'

function Ligne({ icone, children, action }: { icone: ReactNode; children: ReactNode; action: ReactNode }) {
  return (
    <li className="flex min-h-10 items-center gap-2.5">
      {/* Icônes de coordonnées : petites (16 px) et violettes */}
      <span aria-hidden="true" className="text-violet-texte [&_svg]:size-4">
        {icone}
      </span>
      <span className="min-w-0 flex-1 truncate text-sm">{children}</span>
      {action}
    </li>
  )
}

function urlLinkedin(valeur: string): string {
  return valeur.startsWith('http') ? valeur : `https://www.linkedin.com/${valeur.replace(/^\//, '')}`
}

/** Un contact : nom, fonction, email à copier, téléphone à appeler, LinkedIn */
function CarteUnContact({
  contact,
  principal,
  onModifier,
}: {
  contact: ContactFiche
  principal: boolean
  onModifier: (contact: ContactFiche) => void
}) {
  const nom = nomContact(contact)
  return (
    <li className="rounded-carte bg-background p-3">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          // Même dégradé que le « A » du logo Ariane
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-violet via-rose to-orange text-sm font-semibold text-primary-foreground"
        >
          {initiales(nom)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{nom}</p>
          {(contact.fonction || principal) && (
            <p className="truncate text-xs text-muted-foreground">
              {[contact.fonction, principal && 'contact principal'].filter(Boolean).join(' · ')}
            </p>
          )}
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="size-10 shrink-0 rounded-full"
          aria-label={`Modifier ${nom}`}
          onClick={() => onModifier(contact)}
        >
          <PencilIcon aria-hidden="true" />
        </Button>
      </div>
      {(contact.email || contact.telephone || contact.linkedin) && (
        <ul className="mt-2 flex flex-col">
          {contact.email && (
            <Ligne
              icone={<EnvelopeIcon />}
              action={<BoutonCopier texte={contact.email} libelle={`Copier l’email de ${nom}`} />}
            >
              {contact.email}
            </Ligne>
          )}
          {contact.telephone && (
            <Ligne
              icone={<PhoneIcon />}
              action={
                <Button asChild variant="ghost" size="icon" className="size-10 rounded-full">
                  <a href={`tel:${contact.telephone.replace(/\s/g, '')}`} aria-label={`Appeler ${nom}`}>
                    <PhoneIcon aria-hidden="true" />
                  </a>
                </Button>
              }
            >
              {contact.telephone}
            </Ligne>
          )}
          {contact.linkedin && (
            <Ligne
              icone={<LinkedinLogoIcon />}
              action={
                <Button asChild variant="ghost" size="icon" className="size-10 rounded-full">
                  <a
                    href={urlLinkedin(contact.linkedin)}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Profil LinkedIn de ${nom} (nouvel onglet)`}
                  >
                    <ArrowSquareOutIcon aria-hidden="true" />
                  </a>
                </Button>
              }
            >
              {contact.linkedin}
            </Ligne>
          )}
        </ul>
      )}
    </li>
  )
}

interface RubriqueContactsProps {
  /** Le contact principal de la carte en premier */
  contacts: ContactFiche[]
  /** Identifiant du contact principal de la carte */
  principalId: string | null
  /** Absent : on ne peut pas ajouter de contact (porteur de projet sans entreprise) */
  onAjouter?: () => void
  onModifier: (contact: ContactFiche) => void
}

/** Contacts de l'entreprise (ou le contact seul d'un porteur de projet), dans le bloc Entreprise */
export default function RubriqueContacts({ contacts, principalId, onAjouter, onModifier }: RubriqueContactsProps) {
  return (
    <Rubrique
      id="rubrique-contacts"
      titre={contacts.length > 1 ? `Contacts (${contacts.length})` : 'Contact'}
      aDroite={
        onAjouter && (
          <Button
            variant="ghost"
            size="icon"
            className="-mr-2 size-10 rounded-full"
            aria-label="Ajouter un contact"
            onClick={onAjouter}
          >
            <UserPlusIcon aria-hidden="true" />
          </Button>
        )
      }
    >
      {contacts.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucun contact enregistré.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {contacts.map((c) => (
            <CarteUnContact key={c.id} contact={c} principal={c.id === principalId} onModifier={onModifier} />
          ))}
        </ul>
      )}
    </Rubrique>
  )
}
