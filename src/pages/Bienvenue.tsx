import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'

import { tables } from '@/data/memoire'
import { useCriteres } from '@/hooks/useCriteres'
import { useOffres } from '@/hooks/useOffres'
import { modifierProfil, useProfil } from '@/hooks/useProfil'
import { useTable } from '@/hooks/useTable'
import AjoutEnUnePhrase from '@/components/commun/AjoutEnUnePhrase'
import ChoixRythme from '@/components/commun/ChoixRythme'
import LigneCritere from '@/components/commun/LigneCritere'
import ListeOffres from '@/components/commun/ListeOffres'
import OngletsClientIdeal from '@/components/commun/OngletsClientIdeal'
import CadreParcours, { NOMBRE_ETAPES } from '@/components/parcours/CadreParcours'

const EXEMPLE_PHRASE = 'Rencontré Julie, gérante de la boulangerie Le Fournil à Montauban, veut un site pour le printemps.'

/**
 * Parcours de démarrage (F2), une étape par écran : offres, cible, rythme, premiers prospects.
 * Affiché à la connexion tant que profils.parcours_termine est faux. Chaque choix est enregistré tout de suite,
 * avec les mêmes composants que les Paramètres : en cas d'arrêt en route, rien n'est perdu.
 * L'étape est dans l'adresse (?etape=2) : le retour du navigateur et le rechargement de la page la gardent.
 */
export default function Bienvenue() {
  const profil = useProfil()
  const offres = useOffres()
  const criteres = useCriteres()
  /*
   * Un seul bouton par étape : « Passer cette étape » tant que rien n'est rempli, puis « Continuer » (ou « Terminer »).
   * Chaque choix étant enregistré tout de suite, il n'y a rien d'autre à valider.
   */
  const ciblesRemplies = criteres.some((c) => c.offre_id === null || offres.some((o) => o.id === c.offre_id))
  const rythmeChoisi = !!profil.rythme
  const aDesProspects = useTable(tables.opportunites).some((o) => !o.archivee_le)
  const naviguer = useNavigate()
  const [recherche, setRecherche] = useSearchParams()
  const [erreur, setErreur] = useState('')
  const [annonce, setAnnonce] = useState('')

  // Sans offre, impossible d'aller plus loin que l'étape 1 (l'IA et le score en ont besoin)
  const demandee = Math.min(Math.max(Number(recherche.get('etape')) || 1, 1), NOMBRE_ETAPES)
  const etape = offres.length === 0 ? 1 : demandee

  const annoncer = useCallback((message: string) => {
    setAnnonce('')
    requestAnimationFrame(() => setAnnonce(message))
  }, [])

  useEffect(() => {
    document.title = `Bienvenue · étape ${etape} sur ${NOMBRE_ETAPES} · Ariane`
  }, [etape])

  function aller(n: number) {
    setErreur('')
    setRecherche(n === 1 ? {} : { etape: String(n) })
  }

  async function terminer() {
    await modifierProfil({ parcours_termine: true })
    naviguer('/tableau-de-bord', { replace: true })
  }

  const zoneAnnonce = (
    <p aria-live="polite" className="sr-only">
      {annonce}
    </p>
  )

  switch (etape) {
    case 1:
      return (
        <CadreParcours
          etape={1}
          titre="Bienvenue ! Que proposez-vous ?"
          description="Vos offres, de 1 à 5, chacune avec un nom court et une phrase. Ariane s’en sert pour calculer le score de vos prospects et préparer vos messages."
          libelleSuivant="Continuer"
          erreur={erreur}
          onSuivant={() =>
            offres.length === 0 ? setErreur('Ajoutez au moins une offre pour continuer : partez d’un exemple si vous voulez.') : aller(2)
          }
        >
          {zoneAnnonce}
          <ListeOffres offres={offres} annoncer={annoncer} />
        </CadreParcours>
      )

    case 2:
      return (
        <CadreParcours
          etape={2}
          titre="Vos clients idéaux"
          description="Pour chaque offre, à qui elle s’adresse et ce qui montre qu’ils ont besoin de vous. Puis les départements où vous prospectez. Vous pourrez affiner dans les Paramètres."
          libelleSuivant={ciblesRemplies ? 'Continuer' : 'Passer cette étape'}
          suivantSecondaire={!ciblesRemplies}
          onSuivant={() => aller(3)}
          onRetour={() => aller(1)}
        >
          {zoneAnnonce}
          <OngletsClientIdeal offres={offres} criteres={criteres} annoncer={annoncer} complet={false} />
          <div className="mt-8 border-t border-border pt-6">
            <h2 className="mb-1 text-base font-semibold">Zone de prospection</h2>
            <p className="mb-4 text-sm text-muted-foreground">Commune à toutes vos offres.</p>
            <LigneCritere offreId={null} critere="zone" criteres={criteres} annoncer={annoncer} avecEtoile={false} />
          </div>
        </CadreParcours>
      )

    case 3:
      return (
        <CadreParcours
          etape={3}
          titre="Votre rythme"
          description="Ariane vous propose quelques actions à chaque séance de prospection, jamais plus de 5."
          libelleSuivant={rythmeChoisi ? 'Continuer' : 'Passer cette étape'}
          suivantSecondaire={!rythmeChoisi}
          erreur={erreur}
          onSuivant={() => {
            if (profil.rythme === 'hebdo' && profil.jours.length === 0) setErreur('Choisissez au moins un jour pour vos séances.')
            else aller(4)
          }}
          onRetour={() => aller(2)}
        >
          {zoneAnnonce}
          <ChoixRythme profil={profil} annoncer={annoncer} />
        </CadreParcours>
      )

    default:
      return (
        <CadreParcours
          etape={4}
          titre="Vos premiers prospects"
          description="Notez une personne rencontrée ou une entreprise repérée, en une phrase, comme vous le diriez à voix haute. Ariane prépare la fiche, vous la vérifiez avant de l’enregistrer."
          libelleSuivant={aDesProspects ? 'Terminer' : 'Passer cette étape'}
          suivantSecondaire={!aDesProspects}
          onSuivant={() => void terminer()}
          onRetour={() => aller(3)}
        >
          <AjoutEnUnePhrase exemple={EXEMPLE_PHRASE} />
          <p className="mt-4 text-sm text-muted-foreground">
            Vous pourrez aussi ajouter vos prospects plus tard, depuis le tableau de bord ou les opportunités.
          </p>
        </CadreParcours>
      )
  }
}
