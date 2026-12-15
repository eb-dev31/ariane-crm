import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { ArrowCircleDownIcon, WarningIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'

/** Encart d'avertissement (jaune, icône Warning, titre en gras) : visible sans faire peur, non bloquant */
function Avertissement({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <div role="status" className="mt-3 flex items-start gap-2.5 rounded-carte bg-warning-bg p-3 text-sm">
      <WarningIcon aria-hidden="true" className="mt-0.5 shrink-0 text-warning" />
      <p>
        <span className="font-semibold text-warning">{titre}.</span> {children}
      </p>
    </div>
  )
}

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { lireJour } from '@/lib/dates'
import { siret as formaterSiret } from '@/lib/format'
import {
  enCasseTitre,
  rechercherEntreprises,
  type PorteeRecherche,
  type ResultatEntreprise,
} from '@/lib/recherche-entreprises'

/** Résultats visibles avant « Voir plus » */
const NB_VISIBLES = 3

type Etat =
  | { genre: 'attente' }
  | { genre: 'recherche' }
  | { genre: 'resultats'; resultats: ResultatEntreprise[]; portee: PorteeRecherche; tout: boolean }
  | { genre: 'erreur' }
  | { genre: 'choisi' }
  | { genre: 'aucune' }

interface RechercheEntrepriseProps {
  nomInitial: string
  villeInitiale: string
  /** Départements de prospection, qui limitent la recherche quand la ville n'est pas connue */
  departements: string[]
  /** Résultat choisi : ses données remplissent le formulaire */
  onChoisir: (resultat: ResultatEntreprise) => void
  /** « Aucune ne correspond » : l'entreprise sera enregistrée sans les données officielles */
  onAucune: () => void
  /** Lance la recherche dès l'ouverture (ajout en une phrase : le nom et la ville viennent de la phrase) */
  rechercheAuto?: boolean
}

const moisAnnee = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' })

function textePortee(portee: PorteeRecherche): string {
  switch (portee.genre) {
    case 'commune':
      return `à ${portee.nom}${portee.departement ? ` (${portee.departement})` : ''}`
    case 'departements':
      return `dans vos départements de prospection (${portee.departements.join(', ')})`
    case 'ville_texte':
      return `avec « ${portee.ville} » (commune introuvable)`
    case 'france':
      return 'dans toute la France'
  }
}

/**
 * « Retrouver l'entreprise » dans la base Sirene : nom ou SIRET, limité à la ville si elle est connue,
 * sinon aux départements de prospection. 3 propositions, « Voir plus » jusqu'à 10, ou « Aucune ne correspond ».
 * Rien n'est enregistré ici : le choix remplit le formulaire, que l'utilisateur vérifie puis enregistre.
 */
export default function RechercheEntreprise({
  nomInitial,
  villeInitiale,
  departements,
  onChoisir,
  onAucune,
  rechercheAuto = false,
}: RechercheEntrepriseProps) {
  const [texte, setTexte] = useState(nomInitial)
  const [ville, setVille] = useState(villeInitiale)
  const [etat, setEtat] = useState<Etat>({ genre: 'attente' })
  const [annonce, setAnnonce] = useState('')
  const dejaLancee = useRef(false)

  useEffect(() => {
    if (rechercheAuto && !dejaLancee.current && nomInitial.trim()) {
      dejaLancee.current = true
      void rechercher()
    }
    // Une seule fois, à l'ouverture
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function rechercher() {
    if (!texte.trim()) {
      setAnnonce('Saisissez un nom ou un SIRET pour lancer la recherche.')
      return
    }
    setEtat({ genre: 'recherche' })
    setAnnonce('Recherche en cours…')
    try {
      const { resultats, portee } = await rechercherEntreprises({ texte, ville, departements })
      setEtat({ genre: 'resultats', resultats, portee, tout: false })
      const n = resultats.length
      setAnnonce(
        n === 0
          ? `Aucune entreprise trouvée ${textePortee(portee)}.`
          : `${n} entreprise${n > 1 ? 's' : ''} trouvée${n > 1 ? 's' : ''} ${textePortee(portee)}.`,
      )
    } catch {
      setEtat({ genre: 'erreur' })
      setAnnonce('La recherche n’a pas abouti.')
    }
  }

  function toucheEntree(e: KeyboardEvent) {
    if (e.key === 'Enter') {
      e.preventDefault()
      void rechercher()
    }
  }

  return (
    <section aria-labelledby="recherche-entreprise-titre" className="min-w-0 rounded-carte bg-surface-neutre p-4">
      <h3 id="recherche-entreprise-titre" className="font-heading text-sm font-semibold">
        Retrouver l’entreprise
      </h3>
      <p className="text-xs text-muted-foreground">
        Dans la base Sirene de l’INSEE, par son nom ou son SIRET. Sans ville, la recherche se limite à vos
        départements de prospection.
      </p>

      {/* Pas de <form> imbriqué dans le formulaire de la fenêtre : Entrée lance la recherche à la main */}
      <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,12rem)_auto] sm:items-end">
        <div className="grid min-w-0 gap-1.5">
          <Label htmlFor="recherche-entreprise-texte">Nom ou SIRET</Label>
          <Input
            id="recherche-entreprise-texte"
            value={texte}
            onChange={(e) => setTexte(e.target.value)}
            onKeyDown={toucheEntree}
            className="h-10 bg-card"
          />
        </div>
        <div className="grid min-w-0 gap-1.5">
          <Label htmlFor="recherche-entreprise-ville">Ville</Label>
          <Input
            id="recherche-entreprise-ville"
            value={ville}
            onChange={(e) => setVille(e.target.value)}
            onKeyDown={toucheEntree}
            placeholder="Ex. : Montauban"
            className="h-10 bg-card"
          />
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-10 justify-self-start"
          disabled={etat.genre === 'recherche'}
          onClick={() => void rechercher()}
        >
          {etat.genre === 'recherche' ? 'Recherche…' : 'Rechercher'}
        </Button>
      </div>

      <p aria-live="polite" className="sr-only">
        {annonce}
      </p>

      {etat.genre === 'choisi' && (
        <p className="mt-3 text-sm text-muted-foreground">
          Champs remplis depuis la base Sirene. Vérifiez-les, puis enregistrez.
        </p>
      )}

      {/* Entreprise non retrouvée : avertissement visible (pas une erreur, ce n'est pas bloquant) */}
      {etat.genre === 'aucune' && (
        <Avertissement titre="Entreprise non retrouvée">
          Remplissez les champs vous-même : l’entreprise sera enregistrée sans SIRET. Vous pourrez la retrouver plus
          tard.
        </Avertissement>
      )}

      {etat.genre === 'erreur' && (
        <Avertissement titre="La recherche n’a pas abouti">
          Réessayez dans un instant, ou remplissez les champs vous-même.
        </Avertissement>
      )}

      {etat.genre === 'resultats' && etat.resultats.length === 0 && (
        <Avertissement titre="Entreprise non retrouvée dans la base Sirene">
          Aucune entreprise active trouvée {textePortee(etat.portee)}. Vérifiez l’orthographe ou la ville, ou
          enregistrez-la sans SIRET.
        </Avertissement>
      )}

      {etat.genre === 'resultats' && etat.resultats.length > 0 && (
        <>
          <p className="mt-3 text-xs text-muted-foreground">Recherche {textePortee(etat.portee)}</p>
          <ul className="mt-2 flex flex-col gap-2">
            {(etat.tout ? etat.resultats : etat.resultats.slice(0, NB_VISIBLES)).map((r) => (
              <LigneResultat
                key={r.donnees.siret ?? r.nomComplet}
                resultat={r}
                onChoisir={() => {
                  onChoisir(r)
                  setEtat({ genre: 'choisi' })
                  setAnnonce('Champs remplis depuis la base Sirene. Vérifiez-les, puis enregistrez.')
                }}
              />
            ))}
          </ul>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
            {!etat.tout && etat.resultats.length > NB_VISIBLES && (
              <Button
                type="button"
                size="sm"
                variant="link"
                onClick={() => {
                  setEtat({ ...etat, tout: true })
                  setAnnonce(`${etat.resultats.length - NB_VISIBLES} entreprises de plus affichées.`)
                }}
              >
                <ArrowCircleDownIcon aria-hidden="true" />
                <span>Voir plus ({etat.resultats.length - NB_VISIBLES})</span>
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                onAucune()
                setEtat({ genre: 'aucune' })
                setAnnonce('Aucune entreprise retenue : remplissez les champs vous-même.')
              }}
            >
              Aucune ne correspond
            </Button>
          </div>
        </>
      )}
    </section>
  )
}

function LigneResultat({ resultat: r, onChoisir }: { resultat: ResultatEntreprise; onChoisir: () => void }) {
  const d = r.donnees
  const enseigne = r.enseignes[0] ? enCasseTitre(r.enseignes[0]) : null
  const lieu = [d.ville, d.code_postal && `(${d.code_postal})`].filter(Boolean).join(' ') || 'Ville inconnue'
  const creee = d.date_creation ? `Créée en ${moisAnnee.format(lireJour(d.date_creation))}` : 'Date de création inconnue'
  return (
    <li className="flex flex-col gap-2 rounded-carte bg-card p-3 sm:flex-row sm:items-center sm:gap-3">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium" title={r.nomComplet}>
          {enseigne && `${enseigne} · `}
          {r.nomComplet}
        </p>
        <p className="text-xs text-muted-foreground">
          {lieu}
          {d.est_siege === false && ' · établissement secondaire'}
        </p>
        <p className="line-clamp-2 text-xs text-muted-foreground" title={d.secteur_libelle ?? undefined}>
          {d.secteur_libelle ?? 'Activité inconnue'}
        </p>
        <p className="text-xs text-muted-foreground">
          {creee}
          {d.siret && ` · SIRET ${formaterSiret(d.siret)}`}
        </p>
      </div>
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="self-start sm:self-center"
        aria-label={`Choisir ${r.nomComplet}${d.ville ? `, ${d.ville}` : ''}`}
        onClick={onChoisir}
      >
        Choisir
      </Button>
    </li>
  )
}
