import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { CaretRightIcon } from '@phosphor-icons/react'

import Bloc from '@/components/commun/Bloc'
import DialoguePlanifierRendezVous from '@/components/commun/DialoguePlanifierRendezVous'
import { Button } from '@/components/ui/button'
import EnTetePage from '@/components/commun/EnTetePage'
import CalendrierRendezVous from '@/components/rendez-vous/CalendrierRendezVous'
import { MODES_RENDEZ_VOUS } from '@/components/commun/ModesRendezVous'
import { tables } from '@/data/memoire'
import { COULEURS_ETAPE } from '@/lib/couleurs'
import { cn } from '@/lib/utils'
import { useAujourdhui } from '@/hooks/useAujourdhui'
import { useChargement } from '@/hooks/useChargement'
import { useOpportunites } from '@/hooks/useOpportunites'
import { useTable } from '@/hooks/useTable'
import { dateCourte, dateLongue, jourISO, lireJour } from '@/lib/dates'
import { nomContact } from '@/lib/format'
import { prochainsRendezVous, rendezVousPasses, type RendezVous } from '@/lib/tableau-de-bord'
import type { Contact } from '@/types/database'
import { LIBELLES_TYPE_ECHANGE } from '@/types/libelles'

const heure = (date: string) => {
  const d = new Date(date)
  return `${d.getHours()}h${String(d.getMinutes()).padStart(2, '0')}`
}

/** Regroupe des rendez-vous (déjà triés) par jour local, dans le même ordre */
function parJour(liste: RendezVous[]): [jour: string, RendezVous[]][] {
  const groupes = new Map<string, RendezVous[]>()
  for (const r of liste) {
    const jour = jourISO(new Date(r.echange.date))
    groupes.set(jour, [...(groupes.get(jour) ?? []), r])
  }
  return [...groupes.entries()]
}

/** Rendez-vous à venir en rose (étape « En discussion ») ; passés en gris neutre */
const ROSE = COULEURS_ETAPE.en_discussion

/** Un rendez-vous : date et heure, mode, entreprise (lien vers la fiche), contact et objet */
function LigneRendezVous({
  rendezVous,
  contacts,
  maintenant,
}: {
  rendezVous: RendezVous
  contacts: Contact[]
  maintenant: Date
}) {
  const { echange, opportunite } = rendezVous
  const aVenir = new Date(echange.date).getTime() > maintenant.getTime()
  const mode = MODES_RENDEZ_VOUS[echange.type]
  const Icone = mode?.icone
  const contact =
    contacts.find((c) => c.id === echange.contact_id && !c.pseudonymise_le) ?? opportunite.contactPrincipal
  return (
    <li
      className={cn('flex gap-3 rounded-carte border-l-4 bg-background p-3', aVenir ? ROSE.bordure : 'border-l-border')}
    >
      {/* Largeur fixe : les noms restent alignés d'une ligne à l'autre */}
      <time
        dateTime={echange.date}
        className={cn(
          'flex h-fit w-24 shrink-0 flex-col items-center rounded-carte px-2 py-1.5 text-center text-xs tabular-nums',
          aVenir ? ROSE.etiquette : 'bg-secondary text-foreground',
        )}
      >
        <span>{dateCourte(new Date(echange.date)).replace(/ \d{4}$/, '')}</span>
        <span className="font-semibold">{heure(echange.date)}</span>
      </time>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <Link to={opportunite.lienFiche} className="font-semibold hover:underline">
            {opportunite.nom}
          </Link>
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            {Icone && <Icone aria-hidden="true" size={14} />}
            {mode?.libelle ?? LIBELLES_TYPE_ECHANGE[echange.type]}
          </span>
        </div>
        {contact && <p className="text-sm">{nomContact(contact)}</p>}
        {echange.resume && <p className="line-clamp-2 text-sm text-muted-foreground">{echange.resume}</p>}
      </div>
    </li>
  )
}

/**
 * Rendez-vous : calendrier du mois (clic sur un jour = ses rendez-vous seuls), puis les échanges à venir (même règle que « Prochains rendez-vous »
 * du tableau de bord : visio, sur place, appel datés dans le futur), regroupés par jour ; dessous, repliés,
 * les rendez-vous des 30 derniers jours.
 */
export default function RendezVousPage() {
  const chargement = useChargement(tables.opportunites, tables.entreprises, tables.contacts, tables.echanges)
  const { opportunites } = useOpportunites()
  const echanges = useTable(tables.echanges)
  const contacts = useTable(tables.contacts)
  const maintenant = useAujourdhui()
  const [planification, setPlanification] = useState(false)
  const [annonce, setAnnonce] = useState('')

  const [jourChoisi, setJourChoisi] = useState<string | null>(null)

  const aVenir = useMemo(
    () => prochainsRendezVous(echanges, opportunites, maintenant, Infinity),
    [echanges, opportunites, maintenant],
  )
  const passes = useMemo(
    () => rendezVousPasses(echanges, opportunites, maintenant),
    [echanges, opportunites, maintenant],
  )
  // Le calendrier montre aussi les rendez-vous passés de plus de 30 jours
  const tousPasses = useMemo(
    () => rendezVousPasses(echanges, opportunites, maintenant, Infinity),
    [echanges, opportunites, maintenant],
  )
  const nombreParJour = useMemo(() => {
    const nombres = new Map<string, number>()
    for (const r of [...tousPasses, ...aVenir]) {
      const jour = jourISO(new Date(r.echange.date))
      nombres.set(jour, (nombres.get(jour) ?? 0) + 1)
    }
    return nombres
  }, [tousPasses, aVenir])
  const duJour = useMemo(
    () =>
      jourChoisi
        ? [...tousPasses, ...aVenir]
            .filter((r) => jourISO(new Date(r.echange.date)) === jourChoisi)
            .sort((a, b) => new Date(a.echange.date).getTime() - new Date(b.echange.date).getTime())
        : [],
    [jourChoisi, tousPasses, aVenir],
  )

  function choisirJour(jour: string) {
    const nouveau = jour === jourChoisi ? null : jour
    setJourChoisi(nouveau)
    if (!nouveau) return setAnnonce('Tous les rendez-vous sont affichés.')
    const n = nombreParJour.get(nouveau) ?? 0
    setAnnonce(`${n === 0 ? 'Aucun' : n} rendez-vous le ${dateLongue(lireJour(nouveau))}.`)
  }

  function voirTous() {
    setJourChoisi(null)
    setAnnonce('Tous les rendez-vous sont affichés.')
  }

  const entete = (
    <EnTetePage titre="Rendez-vous" description="Vos rendez-vous à venir avec vos prospects.">
      <Button size="sm" className="font-semibold" onClick={() => setPlanification(true)}>
        Planifier un rendez-vous
      </Button>
    </EnTetePage>
  )

  if (chargement === 'chargement' && echanges.length === 0) {
    return (
      <>
        {entete}
        <p role="status" className="py-10 text-center text-sm text-muted-foreground">
          Chargement de vos rendez-vous…
        </p>
      </>
    )
  }

  return (
    <>
      {entete}
      <DialoguePlanifierRendezVous
        ouvert={planification}
        onFermer={() => setPlanification(false)}
        onPlanifie={setAnnonce}
      />
      <p role="status" className="sr-only">
        {annonce}
      </p>
      {/* Liste sur 2/3 à gauche, calendrier sur 1/3 à droite ; sur téléphone, calendrier (replié) au-dessus */}
      <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
        <div className="lg:order-2">
          <CalendrierRendezVous
            nombreParJour={nombreParJour}
            jourChoisi={jourChoisi}
            onChoisir={choisirJour}
            aujourdHui={maintenant}
          />
        </div>

        <div className="flex flex-col gap-6 lg:order-1 lg:col-span-2">
          {jourChoisi ? (
            <Bloc
              id="rendez-vous-du-jour"
              titre={dateLongue(lireJour(jourChoisi))}
              aDroite={
                <Button size="sm" variant="outline" onClick={voirTous}>
                  Voir tous
                </Button>
              }
            >
              {duJour.length === 0 ? (
                <p className="text-sm text-muted-foreground">Aucun rendez-vous ce jour-là.</p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {duJour.map((r) => (
                    <LigneRendezVous key={r.echange.id} rendezVous={r} contacts={contacts} maintenant={maintenant} />
                  ))}
                </ul>
              )}
            </Bloc>
          ) : (
            <>
              <Bloc id="rendez-vous-a-venir" titre="À venir">
                {aVenir.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Aucun rendez-vous prévu</p>
                ) : (
                  <div className="flex flex-col gap-5">
                    {parJour(aVenir).map(([jour, liste]) => (
                      <section key={jour} aria-labelledby={`jour-${jour}`}>
                        <h3 id={`jour-${jour}`} className="mb-2 text-sm font-semibold">
                          {dateLongue(lireJour(jour))}
                        </h3>
                        <ul className="flex flex-col gap-2">
                          {liste.map((r) => (
                            <LigneRendezVous
                              key={r.echange.id}
                              rendezVous={r}
                              contacts={contacts}
                              maintenant={maintenant}
                            />
                          ))}
                        </ul>
                      </section>
                    ))}
                  </div>
                )}
              </Bloc>

              {/* Repliés par défaut (details natif : ouvert ou fermé au clavier, état annoncé par les lecteurs d'écran) */}
              <details className="group rounded-lg bg-card p-5 shadow-sm md:p-6">
                <summary className="-m-2 flex min-h-10 cursor-pointer list-none items-center gap-2 rounded-full p-2 [&::-webkit-details-marker]:hidden">
                  <CaretRightIcon
                    aria-hidden="true"
                    size={16}
                    className="transition-transform group-open:rotate-90 motion-reduce:transition-none"
                  />
                  <h2 className="text-base font-semibold">Rendez-vous passés</h2>
                  <span className="text-sm text-muted-foreground">· 30 derniers jours · {passes.length}</span>
                </summary>
                <div className="mt-4">
                  {passes.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Aucun rendez-vous ces 30 derniers jours.</p>
                  ) : (
                    <ul className="flex flex-col gap-2">
                      {passes.map((r) => (
                        <LigneRendezVous
                          key={r.echange.id}
                          rendezVous={r}
                          contacts={contacts}
                          maintenant={maintenant}
                        />
                      ))}
                    </ul>
                  )}
                </div>
              </details>
            </>
          )}
        </div>
      </div>
    </>
  )
}
