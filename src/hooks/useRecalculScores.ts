import { useEffect } from 'react'

import { tables } from '@/data/memoire'
import { CARACTERISTIQUES_PORTEUR, evaluerOpportunite } from '@/lib/score'
import { useTable } from './useTable'

/**
 * Remet à jour les scores enregistrés des cartes (score_adequation, raison_adequation, score)
 * d'après l'entreprise, l'offre de la carte, les critères, les offres et les signaux.
 * N'écrit que les cartes dont le score a changé. Cartes archivées et signées : laissées telles quelles
 * (une carte signée n'affiche plus de score).
 */
export function recalculerScores(aujourdhui: Date = new Date()) {
  const criteres = tables.criteres.lire()
  const offres = tables.offres.lire()
  const entreprises = tables.entreprises.lire()
  for (const o of tables.opportunites.lire()) {
    if (o.archivee_le || o.etape === 'signe') continue
    const entreprise = o.entreprise_id ? entreprises.find((e) => e.id === o.entreprise_id) : null
    const evaluation = evaluerOpportunite(
      { caracteristiques: entreprise ?? CARACTERISTIQUES_PORTEUR, offreId: o.offre_id, signaux: o.signaux },
      criteres,
      offres,
      aujourdhui,
    )
    if (
      evaluation.score !== o.score ||
      evaluation.score_adequation !== o.score_adequation ||
      evaluation.raison_adequation !== o.raison_adequation
    ) {
      tables.opportunites.modifier(o.id, {
        score: evaluation.score,
        score_adequation: evaluation.score_adequation,
        raison_adequation: evaluation.raison_adequation,
      })
    }
  }
}

/**
 * Garde les scores à jour : dès que les offres, les critères, les entreprises ou les cartes changent
 * (fiche modifiée, offre de la carte changée, signal coché, critères modifiés dans la base), et une fois
 * tout chargé, les scores sont recalculés. Les critères pouvant changer hors de l'app tant que les
 * Paramètres n'existent pas, c'est aussi ce qui corrige les scores à l'ouverture.
 */
export function useRecalculScores() {
  const offres = useTable(tables.offres)
  const criteres = useTable(tables.criteres)
  const entreprises = useTable(tables.entreprises)
  const opportunites = useTable(tables.opportunites)

  useEffect(() => {
    const charge = [tables.offres, tables.criteres, tables.entreprises, tables.opportunites].every((t) => t.etat() === 'pret')
    if (charge) recalculerScores()
  }, [offres, criteres, entreprises, opportunites])
}
