import { CheckCircleIcon, WarningIcon } from '@phosphor-icons/react'

import Bloc from '@/components/commun/Bloc'
import type { PassageAgent } from '@/hooks/useCoulisses'
import MiseAJour from './MiseAJour'

/** Coûts de l'API en dollars (facturation Anthropic), jusqu'au dixième de centime */
const DOLLARS = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'USD',
  currencyDisplay: 'narrowSymbol',
  minimumFractionDigits: 2,
  maximumFractionDigits: 4,
})
const dollars = (n: number) => DOLLARS.format(n).replace(/ /g, ' ')
const DATE_HEURE = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

const NOMS_AGENT: Record<string, string> = {
  saisie_phrase: 'Saisie en une phrase',
  preparation_message: 'Préparation de message',
  pseudonymisation_3_ans: 'Pseudonymisation à 3 ans',
  preparer_seances: 'Préparer mes séances',
}
const nomAgent = (n: string) => NOMS_AGENT[n] ?? n
function nomModele(modele: string | null) {
  if (!modele) return 'Inconnu'
  if (modele.includes('sonnet')) return 'Sonnet'
  if (modele.includes('haiku')) return 'Haiku'
  if (modele.includes('opus')) return 'Opus'
  return modele
}

/** Abonnements de la stack : tous en plan gratuit pour le MVP */
const ABONNEMENTS = [
  { nom: 'Supabase', plan: 'Free' },
  { nom: 'Vercel', plan: 'Hobby' },
  { nom: 'GitHub', plan: 'Free' },
]

function Chiffre({ libelle, valeur, detail }: { libelle: string; valeur: string; detail?: string }) {
  return (
    <div className="rounded-carte bg-background px-4 py-3">
      <dt className="text-sm text-muted-foreground">{libelle}</dt>
      <dd className="mt-1 font-heading text-xl font-semibold tracking-tight tabular-nums">{valeur}</dd>
      {detail && <dd className="text-xs text-muted-foreground">{detail}</dd>}
    </div>
  )
}

/** Niveau base de données : le journal des agents IA (agent_logs), avec le coût par appel, cumulé et par modèle */
export default function JournalAgents({ journal, majLe }: { journal?: PassageAgent[]; majLe?: Date }) {
  if (!journal) {
    return (
      <Bloc id="coulisses-journal" titre="Journal des agents IA">
        <p className="text-sm text-muted-foreground">Chargement…</p>
      </Bloc>
    )
  }

  const maintenant = new Date()
  const ceMois = journal.filter((p) => {
    const d = new Date(p.created_at)
    return d.getFullYear() === maintenant.getFullYear() && d.getMonth() === maintenant.getMonth()
  })
  const cout = (liste: PassageAgent[]) => liste.reduce((s, p) => s + (p.cout_usd ?? 0), 0)
  const echecs = journal.filter((p) => p.statut === 'echec').length
  const coutMois = cout(ceMois)

  // Coût comparé par modèle (Sonnet / Haiku)
  const parModele = new Map<string, PassageAgent[]>()
  for (const p of journal) {
    const nom = nomModele(p.modele)
    parModele.set(nom, [...(parModele.get(nom) ?? []), p])
  }
  const modeles = [...parModele.entries()]
    .map(([nom, liste]) => ({ nom, passages: liste.length, total: cout(liste), moyen: cout(liste) / liste.length }))
    .sort((a, b) => b.passages - a.passages)
  const moyenMax = Math.max(...modeles.map((m) => m.moyen), Number.EPSILON)

  return (
    <Bloc id="coulisses-journal" titre="Journal des agents IA" aDroite={<MiseAJour le={majLe} />}>
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Chiffre libelle="Coût ce mois" valeur={dollars(coutMois)} detail={`${ceMois.length} passages`} />
        <Chiffre libelle="Coût sur 90 jours" valeur={dollars(cout(journal))} detail="Journal purgé à 90 jours" />
        <Chiffre libelle="Passages sur 90 jours" valeur={String(journal.length)} detail={`dont ${echecs} en échec`} />
        <Chiffre
          libelle="Coût moyen par passage"
          valeur={journal.length ? dollars(cout(journal) / journal.length) : '–'}
        />
      </dl>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="coulisses-modeles">
          <h3 id="coulisses-modeles" className="text-sm font-semibold">
            Coût moyen par modèle
          </h3>
          {modeles.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">Aucun passage pour l’instant.</p>
          ) : (
            <dl className="mt-3 flex flex-col gap-3">
              {modeles.map((m) => (
                <div key={m.nom}>
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <dt className="font-medium">{m.nom}</dt>
                    <dd className="tabular-nums">
                      <span className="font-semibold">{dollars(m.moyen)}</span>
                      <span className="text-muted-foreground"> par passage · {m.passages} passages · {dollars(m.total)}</span>
                    </dd>
                  </div>
                  <div aria-hidden="true" className="mt-1 h-2 rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full bg-linear-to-r from-violet to-rose"
                      style={{ width: `${(m.moyen / moyenMax) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </dl>
          )}
        </section>

        <section aria-labelledby="coulisses-cout-outil" className="rounded-carte bg-background p-4">
          <h3 id="coulisses-cout-outil" className="text-sm font-semibold">
            Coût mensuel de l’outil
          </h3>
          <dl className="mt-3 flex flex-col gap-1.5 text-sm">
            <div className="flex justify-between gap-2">
              <dt>API Claude (réel, ce mois)</dt>
              <dd className="font-semibold tabular-nums">{dollars(coutMois)}</dd>
            </div>
            {ABONNEMENTS.map((a) => (
              <div key={a.nom} className="flex justify-between gap-2">
                <dt>
                  {a.nom} <span className="text-muted-foreground">· plan {a.plan}</span>
                </dt>
                <dd className="tabular-nums">0 €</dd>
              </div>
            ))}
            <div className="mt-1 flex justify-between gap-2 border-t border-border pt-2 font-semibold">
              <dt>Total</dt>
              <dd className="tabular-nums">{dollars(coutMois)}</dd>
            </div>
          </dl>
        </section>
      </div>

      <section aria-labelledby="coulisses-passages" className="mt-6">
        <h3 id="coulisses-passages" className="text-sm font-semibold">
          Derniers passages
        </h3>
        {journal.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">Aucun passage pour l’instant.</p>
        ) : (
          <div className="mt-2 overflow-x-auto">
            <table className="w-full min-w-xl text-left text-sm">
              <thead className="text-xs text-muted-foreground">
                <tr className="border-b border-border">
                  <th scope="col" className="py-2 pr-3 font-medium">Date</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Agent</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Modèle</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Statut</th>
                  <th scope="col" className="py-2 pr-3 text-right font-medium">Durée</th>
                  <th scope="col" className="py-2 text-right font-medium">Coût</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {journal.slice(0, 10).map((p) => (
                  <tr key={p.id}>
                    <td className="py-2 pr-3 whitespace-nowrap">{DATE_HEURE.format(new Date(p.created_at))}</td>
                    <td className="py-2 pr-3">{nomAgent(p.nom_agent)}</td>
                    <td className="py-2 pr-3">{nomModele(p.modele)}</td>
                    <td className="py-2 pr-3">
                      {p.statut === 'succes' ? (
                        <span className="inline-flex items-center gap-1.5">
                          <CheckCircleIcon aria-hidden="true" size={16} className="text-success" />
                          Succès
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-destructive" title={p.erreur ?? undefined}>
                          <WarningIcon aria-hidden="true" size={16} />
                          Échec{p.erreur ? ` : ${p.erreur}` : ''}
                        </span>
                      )}
                    </td>
                    <td className="py-2 pr-3 text-right tabular-nums">
                      {p.duree_ms === null ? '–' : `${(p.duree_ms / 1000).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} s`}
                    </td>
                    <td className="py-2 text-right tabular-nums">
                      {p.nom_agent === 'preparer_seances'
                        ? 'inclus (abonnement)'
                        : p.cout_usd === null
                          ? '–'
                          : dollars(p.cout_usd)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </Bloc>
  )
}
