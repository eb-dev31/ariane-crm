import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'

import { Button } from '@/components/ui/button'
import { COULEURS_ETAPE } from '@/lib/couleurs'
import { jourISO, lireJour } from '@/lib/dates'
import { cn } from '@/lib/utils'

const FORMAT_MOIS = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' })
const FORMAT_JOUR = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const JOURS_SEMAINE = [
  ['L', 'lundi'],
  ['M', 'mardi'],
  ['M', 'mercredi'],
  ['J', 'jeudi'],
  ['V', 'vendredi'],
  ['S', 'samedi'],
  ['D', 'dimanche'],
] as const

/** Pastille des jours qui ont un rendez-vous : même rose que les rendez-vous (étape « En discussion ») */
const ROSE = COULEURS_ETAPE.en_discussion

const majuscule = (texte: string) => texte.charAt(0).toUpperCase() + texte.slice(1)
const premierDuMois = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1)
const ajouterJours = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)

/** Semaines du mois (lundi en premier) ; null = case vide avant le 1er ou après le dernier jour */
function semainesDuMois(mois: Date): (Date | null)[][] {
  const decalage = (mois.getDay() + 6) % 7
  const nbJours = new Date(mois.getFullYear(), mois.getMonth() + 1, 0).getDate()
  const cases: (Date | null)[] = [
    ...Array<null>(decalage).fill(null),
    ...Array.from({ length: nbJours }, (_, i) => new Date(mois.getFullYear(), mois.getMonth(), i + 1)),
  ]
  while (cases.length % 7) cases.push(null)
  return Array.from({ length: cases.length / 7 }, (_, i) => cases.slice(i * 7, i * 7 + 7))
}

interface CalendrierRendezVousProps {
  /** Nombre de rendez-vous par jour « AAAA-MM-JJ » */
  nombreParJour: Map<string, number>
  jourChoisi: string | null
  onChoisir: (jour: string) => void
  aujourdHui: Date
}

/**
 * Calendrier mensuel en lecture seule, au-dessus de la liste des rendez-vous : aujourd'hui mis en évidence, pastille
 * sur les jours qui ont un rendez-vous, clic sur un jour = filtre de la liste. Au clavier : un seul jour dans l'ordre
 * de tabulation, flèches (jour, semaine), Début / Fin (semaine), Page précédente / suivante (mois).
 * Sur téléphone, replié par défaut.
 */
export default function CalendrierRendezVous({ nombreParJour, jourChoisi, onChoisir, aujourdHui }: CalendrierRendezVousProps) {
  const [mois, setMois] = useState(() => premierDuMois(jourChoisi ? lireJour(jourChoisi) : aujourdHui))
  const [jourActif, setJourActif] = useState(() => jourChoisi ?? jourISO(aujourdHui))
  const [ouvert, setOuvert] = useState(() => window.matchMedia('(min-width: 768px)').matches)
  const grille = useRef<HTMLTableElement>(null)
  const focaliser = useRef(false)

  // Le jour qui reçoit la tabulation reste dans le mois affiché
  const actif = lireJour(jourActif)
  const jourTabulable =
    actif.getMonth() === mois.getMonth() && actif.getFullYear() === mois.getFullYear() ? jourActif : jourISO(mois)

  useEffect(() => {
    if (!focaliser.current) return
    focaliser.current = false
    grille.current?.querySelector<HTMLButtonElement>(`[data-jour="${jourActif}"]`)?.focus()
  }, [jourActif, mois])

  function changerMois(ecart: number) {
    const nouveau = new Date(mois.getFullYear(), mois.getMonth() + ecart, 1)
    setMois(nouveau)
    setJourActif(jourISO(nouveau))
  }

  function deplacer(cible: Date) {
    focaliser.current = true
    setJourActif(jourISO(cible))
    if (cible.getMonth() !== mois.getMonth() || cible.getFullYear() !== mois.getFullYear()) setMois(premierDuMois(cible))
  }

  function auClavier(evenement: KeyboardEvent<HTMLTableElement>) {
    const d = lireJour(jourTabulable)
    const lundi = ajouterJours(d, -((d.getDay() + 6) % 7))
    const cibles: Record<string, () => Date> = {
      ArrowLeft: () => ajouterJours(d, -1),
      ArrowRight: () => ajouterJours(d, 1),
      ArrowUp: () => ajouterJours(d, -7),
      ArrowDown: () => ajouterJours(d, 7),
      Home: () => lundi,
      End: () => ajouterJours(lundi, 6),
      PageUp: () => new Date(d.getFullYear(), d.getMonth() - 1, Math.min(d.getDate(), 28)),
      PageDown: () => new Date(d.getFullYear(), d.getMonth() + 1, Math.min(d.getDate(), 28)),
    }
    const cible = cibles[evenement.key]
    if (!cible) return
    evenement.preventDefault()
    deplacer(cible())
  }

  const aujourdHuiISO = jourISO(aujourdHui)
  const libelleMois = majuscule(FORMAT_MOIS.format(mois))
  const boutonMois =
    'inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-border bg-card hover:bg-accent'

  return (
    <section aria-labelledby="titre-calendrier" className="rounded-lg bg-card p-5 shadow-sm md:p-6">
      <div className="flex min-h-8 items-center justify-between gap-3">
        <h2 id="titre-calendrier" className="text-base font-semibold">
          Calendrier
        </h2>
        <Button
          size="sm"
          variant="outline"
          className="md:hidden"
          aria-expanded={ouvert}
          aria-controls="calendrier-contenu"
          onClick={() => setOuvert((o) => !o)}
        >
          {ouvert ? 'Masquer le calendrier' : 'Afficher le calendrier'}
        </Button>
      </div>

      <div id="calendrier-contenu" className={cn('mt-4', !ouvert && 'hidden md:block')}>
        <div className="mb-3 flex items-center justify-between gap-3">
          <button type="button" className={boutonMois} aria-label="Mois précédent" onClick={() => changerMois(-1)}>
            <CaretLeftIcon aria-hidden="true" size={16} />
          </button>
          <p id="mois-calendrier" aria-live="polite" className="font-heading text-sm font-semibold">
            {libelleMois}
          </p>
          <button type="button" className={boutonMois} aria-label="Mois suivant" onClick={() => changerMois(1)}>
            <CaretRightIcon aria-hidden="true" size={16} />
          </button>
        </div>

        <table ref={grille} role="grid" aria-labelledby="mois-calendrier" className="w-full table-fixed border-collapse" onKeyDown={auClavier}>
          <thead>
            <tr>
              {JOURS_SEMAINE.map(([court, long]) => (
                <th key={long} scope="col" abbr={long} className="pb-1 text-xs font-medium text-muted-foreground">
                  <span aria-hidden="true">{court}</span>
                  <span className="sr-only">{long}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {semainesDuMois(mois).map((semaine, i) => (
              <tr key={i}>
                {semaine.map((date, j) => {
                  if (!date) return <td key={j} />
                  const jour = jourISO(date)
                  const nombre = nombreParJour.get(jour) ?? 0
                  const estAujourdHui = jour === aujourdHuiISO
                  const estChoisi = jour === jourChoisi
                  const libelle = [
                    FORMAT_JOUR.format(date),
                    estAujourdHui && 'aujourd’hui',
                    nombre > 0 && `${nombre} rendez-vous`,
                  ]
                    .filter(Boolean)
                    .join(', ')
                  return (
                    <td key={j} className="p-0.5 text-center">
                      <button
                        type="button"
                        data-jour={jour}
                        tabIndex={jour === jourTabulable ? 0 : -1}
                        aria-label={libelle}
                        aria-pressed={estChoisi}
                        aria-current={estAujourdHui ? 'date' : undefined}
                        onClick={() => {
                          setJourActif(jour)
                          onChoisir(jour)
                        }}
                        className={cn(
                          'relative mx-auto flex size-10 cursor-pointer items-center justify-center rounded-full text-sm tabular-nums hover:bg-accent',
                          estAujourdHui && !estChoisi && 'bg-violet-pastel font-semibold text-violet-texte ring-1 ring-violet-texte/45',
                          estChoisi && 'bg-primary font-semibold text-primary-foreground hover:bg-primary',
                        )}
                      >
                        {date.getDate()}
                        {nombre > 0 && (
                          <span
                            aria-hidden="true"
                            className={cn('absolute bottom-1 size-1.5 rounded-full', estChoisi ? 'bg-primary-foreground' : ROSE.pastille)}
                          />
                        )}
                      </button>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 flex items-start gap-1.5 text-xs text-muted-foreground">
          <span aria-hidden="true" className={cn('mt-1.5 size-1.5 shrink-0 rounded-full', ROSE.pastille)} />
          Jour avec un rendez-vous · cliquez sur un jour pour n’afficher que ses rendez-vous
        </p>
      </div>
    </section>
  )
}
