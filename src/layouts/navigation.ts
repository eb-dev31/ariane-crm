import {
  CalendarCheckIcon,
  GearSixIcon,
  LightbulbIcon,
  SquaresFourIcon,
  UsersThreeIcon,
  type Icon,
} from '@phosphor-icons/react'

export interface EntreeNavigation {
  libelle: string
  chemin: string
  icone: Icon
}

/** Entrées principales de la barre latérale (ordinateur) et de la barre du bas (téléphone). « Aide » est à part, en bas de la barre latérale. */
export const NAVIGATION: EntreeNavigation[] = [
  { libelle: 'Tableau de bord', chemin: '/tableau-de-bord', icone: SquaresFourIcon },
  { libelle: 'Opportunités', chemin: '/opportunites', icone: LightbulbIcon },
  { libelle: 'Prospects', chemin: '/prospects', icone: UsersThreeIcon },
  { libelle: 'Rendez-vous', chemin: '/rendez-vous', icone: CalendarCheckIcon },
  { libelle: 'Paramètres', chemin: '/parametres', icone: GearSixIcon },
]

/** Informations de page portées par chaque route (fil d'Ariane, titre de l'onglet) */
export interface InfosRoute {
  titre: string
  parent?: { libelle: string; chemin: string }
}
