import type { ReactNode } from 'react'
import { ArrowSquareOutIcon, InfoIcon, PencilSimpleIcon, SparkleIcon } from '@phosphor-icons/react'

import { Button } from '@/components/ui/button'
import { siret } from '@/lib/format'
import type { Entreprise } from '@/types/database'
import { libelleEffectif } from '@/types/libelles'
import Bloc from '@/components/commun/Bloc'

function SiteWeb({ entreprise }: { entreprise: Entreprise }) {
  const aRefaire = entreprise.site_statut === 'a_refaire'
  if ((entreprise.site_statut === 'renseigne' || aRefaire) && entreprise.site_web) {
    const url = entreprise.site_web.startsWith('http') ? entreprise.site_web : `https://${entreprise.site_web}`
    return (
      <>
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1 font-medium underline underline-offset-2"
      >
        {entreprise.site_web}
        <ArrowSquareOutIcon aria-hidden="true" size={16} />
        <span className="sr-only">(nouvel onglet)</span>
      </a>
      {aRefaire && <> · à refaire</>}
      </>
    )
  }
  if (aRefaire) return <>Site à refaire</>
  if (entreprise.site_statut === 'pas_de_site') return <>Pas de site</>
  // L'outil ne devine pas le site : il reste « à vérifier » tant que l'utilisateur ne l'a pas saisi
  return <span className="text-muted-foreground">À vérifier</span>
}

/**
 * Place de l'établissement enregistré dans l'entreprise, seulement quand elle en compte plusieurs :
 * « Établissement de Montauban · l'entreprise en compte 5 · siège à Toulouse », ou « Siège · 5 établissements ».
 */
function texteEtablissements(e: Entreprise): string | null {
  const n = e.nb_etablissements
  if (n === null || n < 2) return null
  if (e.est_siege) return `Siège · ${n} établissements`
  if (e.est_siege === false) {
    return [
      e.ville ? `Établissement de ${e.ville}` : 'Établissement secondaire',
      `l’entreprise en compte ${n}`,
      e.ville_siege && `siège à ${e.ville_siege}`,
    ]
      .filter(Boolean)
      .join(' · ')
  }
  // Siège ou non : inconnu (entreprise complétée avant que l'information soit enregistrée)
  return `L’entreprise compte ${n} établissements`
}

/** Porteur de projet sans entreprise : on propose d'en rattacher une */
function PasEncoreDEntreprise({ onRattacher }: { onRattacher: () => void }) {
  return (
    <Bloc id="bloc-entreprise" titre="Entreprise">
      <p className="text-sm text-muted-foreground">Pas encore d’entreprise.</p>
      <div className="mt-auto pt-4">
        <Button size="sm" variant="outline" onClick={onRattacher}>
          Rattacher une entreprise
        </Button>
      </div>
    </Bloc>
  )
}

interface CarteEntrepriseProps {
  /** null : porteur de projet sans entreprise */
  entreprise: Entreprise | null
  /** Modifier l'entreprise, ou en rattacher une s'il n'y en a pas */
  onModifier: () => void
}

/** Données de l'entreprise, auto-complétées depuis la base Sirene quand c'est le cas */
export default function CarteEntreprise({ entreprise, onModifier }: CarteEntrepriseProps) {
  if (!entreprise) return <PasEncoreDEntreprise onRattacher={onModifier} />
  const etablissements = texteEtablissements(entreprise)
  // [libellé, valeur, la valeur peut-elle passer à la ligne ?]
  const lignes: [string, ReactNode, boolean?][] = [
    ['Raison sociale', entreprise.raison_sociale ?? 'Non renseignée'],
    ['SIRET', entreprise.siret ? siret(entreprise.siret) : 'Non trouvé'],
    // Le libellé seul : il vient de la nomenclature NAF 2025 (modifiable) ; le code sert aux critères
    ['Secteur', entreprise.secteur_libelle ?? 'Non renseigné'],
    ['Effectif', libelleEffectif(entreprise.effectif) ?? 'Non renseigné'],
    [
      'Adresse',
      [entreprise.adresse, entreprise.ville].filter(Boolean).join(', ') +
        (entreprise.departement ? ` (${entreprise.departement})` : '') || 'Non renseignée',
    ],
    ...(etablissements ? [['Établissement', etablissements, true] as [string, ReactNode, boolean]] : []),
    ['Site web', <SiteWeb key="site" entreprise={entreprise} />],
  ]

  return (
    <Bloc
      id="bloc-entreprise"
      titre="Entreprise"
      aDroite={
        <div className="-mr-2 flex items-center gap-1">
          {entreprise.auto_completee && (
            <span className="inline-flex items-center gap-1 rounded-md bg-ia/10 px-2 py-0.5 text-xs font-medium text-ia">
              <SparkleIcon aria-hidden="true" size={14} />
              Auto-complété
            </span>
          )}
          <Button variant="ghost" size="icon" className="size-10" aria-label="Modifier l’entreprise" onClick={onModifier}>
            <PencilSimpleIcon aria-hidden="true" />
          </Button>
        </div>
      }
    >
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
        {lignes.map(([libelle, valeur, aLaLigne]) => (
          <div key={libelle} className="contents">
            <dt className="text-muted-foreground">{libelle}</dt>
            <dd
              className={aLaLigne ? 'min-w-0 break-words' : 'min-w-0 truncate'}
              title={typeof valeur === 'string' && !aLaLigne ? valeur : undefined}
            >
              {valeur}
            </dd>
          </div>
        ))}
      </dl>
      {entreprise.auto_completee && (
        <p className="mt-auto flex items-center gap-1.5 pt-4 text-xs text-muted-foreground">
          <InfoIcon aria-hidden="true" size={16} />
          Source : INSEE (base Sirene)
        </p>
      )}
    </Bloc>
  )
}
