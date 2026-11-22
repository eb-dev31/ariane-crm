import { ArrowSquareOutIcon, FileTextIcon, LinkSimpleIcon } from '@phosphor-icons/react'

import { Button } from '@/components/ui/button'
import type { Document } from '@/types/database'
import BlocFiche from './BlocFiche'

/** Documents de l'opportunité : fichiers (Storage, étape 3) et liens */
export default function BlocDocuments({ documents }: { documents: Document[] }) {
  return (
    <BlocFiche id="bloc-documents" titre="Documents">
      {documents.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucun document pour l’instant.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {documents.map((doc) => {
            const Icone = doc.type === 'lien' ? LinkSimpleIcon : FileTextIcon
            return (
              <li key={doc.id} className="flex min-h-14 items-center gap-3 rounded-md border border-border py-2 pr-1 pl-3">
                <Icone aria-hidden="true" className="shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium" title={doc.nom}>
                    {doc.nom}
                  </p>
                  {doc.description && <p className="truncate text-xs text-muted-foreground">{doc.description}</p>}
                </div>
                {doc.type === 'lien' && doc.url && (
                  <Button asChild variant="ghost" size="icon" className="size-10 shrink-0">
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
    </BlocFiche>
  )
}
