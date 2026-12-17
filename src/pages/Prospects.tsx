import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { SparkleIcon } from '@phosphor-icons/react'

import Bloc from '@/components/commun/Bloc'
import Champ from '@/components/commun/Champ'
import EnTetePage from '@/components/commun/EnTetePage'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { tables } from '@/data/memoire'
import { useAjoutProspect } from '@/hooks/useAjoutProspect'
import { useChargement } from '@/hooks/useChargement'
import { useOpportunites } from '@/hooks/useOpportunites'
import { useTable } from '@/hooks/useTable'
import { COULEURS_ETAPE } from '@/lib/couleurs'
import { jourCourt, jourISO } from '@/lib/dates'
import { filtrerEtTrier, lignesProspects, type LigneProspect, type TriProspects } from '@/lib/prospects'
import { cn } from '@/lib/utils'
import type { Etape } from '@/types/database'
import { LIBELLES_ETAPE } from '@/types/libelles'

const TRIS: Record<TriProspects, string> = {
  nom: 'Nom',
  score: 'Score',
  dernier_echange: 'Dernier échange',
}

/** Étape de la carte en cours, en étiquette pastel (mêmes couleurs que le kanban), ou « Sans carte » */
function EtiquetteEtape({ etape }: { etape: Etape | null }) {
  if (!etape) return <span className="text-xs text-muted-foreground">Sans carte</span>
  return (
    <span className={cn('inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap', COULEURS_ETAPE[etape].etiquette)}>
      {LIBELLES_ETAPE[etape]}
    </span>
  )
}

const score = (l: LigneProspect) => (l.score === null ? '–' : `${l.score} / 100`)
const echange = (l: LigneProspect) => (l.dernierEchange ? jourCourt(jourISO(new Date(l.dernierEchange))) : 'Aucun')

/**
 * Prospects (PRD, version simple) : entreprises non archivées et porteurs de projet, en lecture seule.
 * Recherche par nom, tri par nom, score ou dernier échange ; une ligne ouvre la fiche.
 */
export default function Prospects() {
  const chargement = useChargement(tables.entreprises, tables.contacts, tables.postes, tables.opportunites, tables.echanges)
  const { opportunites } = useOpportunites()
  const entreprises = useTable(tables.entreprises)
  const contacts = useTable(tables.contacts)
  const postes = useTable(tables.postes)
  const echanges = useTable(tables.echanges)
  const ajouter = useAjoutProspect()
  const [recherche, setRecherche] = useState('')
  const [tri, setTri] = useState<TriProspects>('nom')

  const toutes = useMemo(
    () => lignesProspects(entreprises, contacts, postes, opportunites, echanges),
    [entreprises, contacts, postes, opportunites, echanges],
  )
  const lignes = useMemo(() => filtrerEtTrier(toutes, recherche, tri), [toutes, recherche, tri])

  const entete = <EnTetePage titre="Prospects" description="Toutes vos entreprises et vos porteurs de projet." />

  if (chargement === 'chargement' && toutes.length === 0) {
    return (
      <>
        {entete}
        <p role="status" className="py-10 text-center text-sm text-muted-foreground">
          Chargement de vos prospects…
        </p>
      </>
    )
  }

  if (toutes.length === 0) {
    return (
      <>
        {entete}
        <div className="flex flex-col items-center gap-4 rounded-lg bg-card px-5 py-12 text-center shadow-sm">
          <p className="font-heading text-base font-semibold">Aucun prospect pour l’instant</p>
          <Button size="sm" className="font-semibold" onClick={ajouter}>
            <SparkleIcon aria-hidden="true" size={16} />
            Ajouter un prospect
          </Button>
        </div>
      </>
    )
  }

  const titre = `${lignes.length} prospect${lignes.length > 1 ? 's' : ''}`

  return (
    <>
      {entete}
      <Bloc id="liste-prospects" titre={titre}>
        <div className="mb-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_14rem]">
          <Champ id="prospects-recherche" libelle="Rechercher par nom">
            <Input
              id="prospects-recherche"
              type="search"
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              placeholder="Entreprise ou contact"
              autoComplete="off"
              className="h-10"
            />
          </Champ>
          <Champ id="prospects-tri" libelle="Trier par">
            <Select value={tri} onValueChange={(v) => setTri(v as TriProspects)}>
              <SelectTrigger id="prospects-tri" className="h-10! w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(TRIS) as TriProspects[]).map((t) => (
                  <SelectItem key={t} value={t} className="min-h-10">
                    {TRIS[t]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Champ>
        </div>
        {/* Nombre de résultats annoncé aux lecteurs d'écran pendant la recherche */}
        <p role="status" className="sr-only">
          {recherche.trim() ? `${titre} pour « ${recherche.trim()} »` : ''}
        </p>

        {lignes.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            Aucun prospect ne correspond à « {recherche.trim()} ».
          </p>
        ) : (
          <>
            {/* Ordinateur : tableau ; le nom est un lien étendu à toute la ligne */}
            <table className="hidden w-full text-left text-sm md:table">
              <thead className="text-xs text-muted-foreground">
                <tr className="border-b border-border">
                  <th scope="col" className="py-2 pr-3 font-medium">Nom</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Ville</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Contact principal</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Étape</th>
                  <th scope="col" className="py-2 pr-3 text-right font-medium">Score</th>
                  <th scope="col" className="py-2 text-right font-medium">Dernier échange</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {lignes.map((l) => (
                  <tr key={l.id} className="relative hover:bg-background">
                    <td className="py-2.5 pr-3">
                      <Link
                        to={l.lien}
                        className="font-semibold after:absolute after:inset-0 after:rounded-carte hover:underline focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-ring"
                      >
                        {l.nom}
                      </Link>
                      {l.raisonSociale && <p className="text-xs text-muted-foreground">{l.raisonSociale}</p>}
                    </td>
                    <td className="py-2.5 pr-3">{l.ville ?? <span className="text-muted-foreground">–</span>}</td>
                    <td className="py-2.5 pr-3">{l.contact ?? <span className="text-muted-foreground">–</span>}</td>
                    <td className="py-2.5 pr-3">
                      <EtiquetteEtape etape={l.etape} />
                    </td>
                    <td className="py-2.5 pr-3 text-right tabular-nums">{score(l)}</td>
                    <td className="py-2.5 text-right whitespace-nowrap">{echange(l)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Téléphone : une carte par prospect */}
            <ul className="flex flex-col gap-2 md:hidden">
              {lignes.map((l) => (
                <li key={l.id}>
                  <Link to={l.lien} className="block rounded-carte bg-background p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{l.nom}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {[l.ville, l.contact].filter(Boolean).join(' · ') || '–'}
                        </p>
                      </div>
                      <EtiquetteEtape etape={l.etape} />
                    </div>
                    <p className="mt-2 flex justify-between gap-2 text-xs text-muted-foreground">
                      <span>
                        Score <span className="font-semibold text-foreground tabular-nums">{score(l)}</span>
                      </span>
                      <span>Dernier échange : {echange(l)}</span>
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </Bloc>
    </>
  )
}
