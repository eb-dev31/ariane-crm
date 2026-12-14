import { ArrowSquareOutIcon, FileTextIcon, LinkSimpleIcon } from '@phosphor-icons/react'

import { Button } from '@/components/ui/button'
import type { Document } from '@/types/database'
import Rubrique from './Rubrique'

/** Documents de l'opportunité : fichiers (Storage, à venir) et liens, dans le bloc Entreprise */
export default function RubriqueDocuments({ documents }: { documents: Document[] }) {
  return (
    <Rubrique id="rubrique-documents" titre="Documents">
      {documents.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucun document pour l’instant.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {documents.map((doc) => {
            const Icone = doc.type === 'lien' ? LinkSimpleIcon : FileTextIcon
            return (
              <li key={doc.id} className="flex min-h-14 items-center gap-3 rounded-carte bg-background py-2 pr-1 pl-3">
                {/* Lien en graisse « regular » : en « fill », l'icône est trop massive */}
                <Icone
                  aria-hidden="true"
                  weight={doc.type === 'lien' ? 'regular' : undefined}
                  className="shrink-0 text-muted-foreground"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium" title={doc.nom}>
                    {doc.nom}
                  </p>
                  {doc.description && <p className="truncate text-xs text-muted-foreground">{doc.description}</p>}
                </div>
                {doc.type === 'lien' && doc.url && (
                  <Button asChild variant="ghost" size="icon" className="size-10 shrink-0 rounded-full">
                    <a href={doc.url} target="_blank" rel="noreferrer" aria-label={`Ouvrir ${doc.nom} (nouvel onglet)`}>
                      <ArrowSquareOutIcon aria-hidden="true" />
                    </a>
                  </Button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </Rubrique>
  )
}
