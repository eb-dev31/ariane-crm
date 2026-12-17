import { MapPinIcon, PhoneIcon, VideoCameraIcon, type Icon } from '@phosphor-icons/react'

import type { TypeEchange } from '@/types/database'

/** Mode d'un rendez-vous (tableau de bord et page Rendez-vous) : libellé et icône */
export const MODES_RENDEZ_VOUS: Partial<Record<TypeEchange, { libelle: string; icone: Icon }>> = {
  visio: { libelle: 'Visio', icone: VideoCameraIcon },
  rdv_sur_place: { libelle: 'Sur place', icone: MapPinIcon },
  appel: { libelle: 'Téléphone', icone: PhoneIcon },
}
