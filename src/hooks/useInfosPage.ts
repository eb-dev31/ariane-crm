import { useEffect } from 'react'
import { useOutletContext } from 'react-router'

import type { InfosRoute } from '@/layouts/navigation'

/** Fonction transmise par AppLayout aux pages pour remplacer le titre de la route */
export type DefinirInfosPage = (infos: InfosRoute | null) => void

/**
 * Remplace le titre du fil d'Ariane et de l'onglet par un titre propre à la page
 * (ex. le nom de l'entreprise sur la fiche prospect). Revient au titre de la route en quittant la page.
 */
export function useInfosPage(titre: string | undefined, parent?: InfosRoute['parent']) {
  const definir = useOutletContext<DefinirInfosPage>()
  const libelleParent = parent?.libelle
  const cheminParent = parent?.chemin

  useEffect(() => {
    if (!titre) return
    definir({ titre, parent: libelleParent && cheminParent ? { libelle: libelleParent, chemin: cheminParent } : undefined })
    return () => definir(null)
  }, [definir, titre, libelleParent, cheminParent])
}
