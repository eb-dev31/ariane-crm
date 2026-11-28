import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'

import EnTetePage from '@/components/commun/EnTetePage'
import DialogueChangementEtape, { type DemandeChangement } from '@/components/opportunites/DialogueChangementEtape'
import BlocASavoir from '@/components/fiche-prospect/BlocASavoir'
import BlocDocuments from '@/components/fiche-prospect/BlocDocuments'
import CarteContact from '@/components/fiche-prospect/CarteContact'
import CarteEntreprise from '@/components/fiche-prospect/CarteEntreprise'
import CarteProchaineAction from '@/components/fiche-prospect/CarteProchaineAction'
import DetailScore from '@/components/fiche-prospect/DetailScore'
import DialogueContact from '@/components/fiche-prospect/DialogueContact'
import DialogueEntreprise from '@/components/fiche-prospect/DialogueEntreprise'
import DialogueOpportunite from '@/components/fiche-prospect/DialogueOpportunite'
import DialogueSuppression from '@/components/fiche-prospect/DialogueSuppression'
import EnTeteFiche from '@/components/fiche-prospect/EnTeteFiche'
import Historique from '@/components/fiche-prospect/Historique'
import PanneauMessage from '@/components/fiche-prospect/PanneauMessage'
import { Button } from '@/components/ui/button'
import { marquerActionFaite } from '@/hooks/useActions'
import { useAujourdhui } from '@/hooks/useAujourdhui'
import { useCriteres } from '@/hooks/useCriteres'
import {
  ajouterEchange,
  ajouterNoteASavoir,
  enregistrerContact,
  marquerMessageEnvoye,
  modifierEntreprise,
  modifierOpportunite,
  archiverProspect,
  supprimerContact,
  useFicheProspect,
} from '@/hooks/useFicheProspect'
import { useInfosPage } from '@/hooks/useInfosPage'
import { changerEtape } from '@/hooks/useOpportunites'
import { useProfil } from '@/hooks/useProfil'
import { demandeConfirmation } from '@/lib/opportunites'
import { detailScore } from '@/lib/score'
import type { Etape } from '@/types/database'
import type { ContactFiche } from '@/types/vues'
import { LIBELLES_ETAPE } from '@/types/libelles'

/** D'où vient-on ? Le fil d'Ariane remonte vers les opportunités si on vient du kanban, sinon vers les prospects */
function useParent() {
  const etat = useLocation().state as { depuis?: string } | null
  return etat?.depuis === 'opportunites'
    ? { libelle: 'Opportunités', chemin: '/opportunites' }
    : { libelle: 'Prospects', chemin: '/prospects' }
}

export default function FicheProspect() {
  const { id } = useParams()
  const fiche = useFicheProspect(id)
  const criteres = useCriteres()
  const profil = useProfil()
  const aujourdHui = useAujourdhui()
  const naviguer = useNavigate()

  const [demande, setDemande] = useState<DemandeChangement | null>(null)
  const [panneauOuvert, setPanneauOuvert] = useState(false)
  const [suppression, setSuppression] = useState(false)
  // undefined : fermée ; null : nouveau contact ; ContactFiche : modification
  const [contactEdite, setContactEdite] = useState<ContactFiche | null | undefined>(undefined)
  const [entrepriseEditee, setEntrepriseEditee] = useState(false)
  const [montantEdite, setMontantEdite] = useState(false)
  const [annonce, setAnnonce] = useState('')

  useInfosPage(fiche?.entreprise.nom, useParent())

  if (!fiche) {
    return (
      <>
        <EnTetePage titre="Prospect introuvable" description="Il a peut-être été supprimé." />
        <Button asChild variant="outline" className="h-10">
          <Link to="/opportunites">Retour aux opportunités</Link>
        </Button>
      </>
    )
  }

  const { entreprise, opportunite, contacts } = fiche

  function demanderChangement(etape: Etape) {
    if (!opportunite || etape === opportunite.etape) return
    if (demandeConfirmation(etape)) {
      setDemande({ opportunite, etape })
    } else {
      changerEtape(opportunite.id, etape)
      setAnnonce(`${entreprise.nom} est maintenant dans « ${LIBELLES_ETAPE[etape]} ».`)
    }
  }

  return (
    <>
      <EnTeteFiche
        entreprise={entreprise}
        opportunite={opportunite}
        derniereActivite={fiche.derniereActivite}
        aujourdHui={aujourdHui}
        onChangerEtape={demanderChangement}
        onPreparerMessage={() => setPanneauOuvert(true)}
        onModifierMontant={() => setMontantEdite(true)}
        onSupprimer={() => setSuppression(true)}
      />

      {/* 3 cartes de même hauteur */}
      <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        <CarteProchaineAction
          opportunite={opportunite}
          contacts={contacts}
          aujourdHui={aujourdHui}
          onMarquerFaite={(idAction) => {
            marquerActionFaite(idAction)
            setAnnonce('Action marquée comme faite. Elle a rejoint l’historique.')
          }}
        />
        <CarteContact contacts={contacts} onAjouter={() => setContactEdite(null)} onModifier={setContactEdite} />
        <CarteEntreprise entreprise={entreprise} onModifier={() => setEntrepriseEditee(true)} />
      </div>

      {/* Historique (2/3) + colonne de droite (1/3) */}
      <div className="mt-6 grid items-start gap-6 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
        <Historique
          opportuniteId={opportunite?.id ?? null}
          contacts={contacts}
          elements={fiche.historique}
          aVenir={fiche.aVenir}
          aujourdHui={aujourdHui}
          onAjouter={(echange) => {
            // L'échange est rattaché à l'entreprise, et à la carte si elle existe
            ajouterEchange({ ...echange, entreprise_id: entreprise.id, opportunite_id: opportunite?.id ?? null })
            setAnnonce('Échange ajouté en haut de l’historique.')
          }}
        />
        </div>
        <div className="flex flex-col gap-6">
          <BlocASavoir
            notes={fiche.notes}
            contacts={contacts}
            onAjouter={(texte, privee) => {
              ajouterNoteASavoir({ entreprise_id: entreprise.id, contact_id: null, texte, privee })
              setAnnonce('Information ajoutée dans « À savoir ».')
            }}
          />
          <DetailScore detail={detailScore(entreprise, criteres)} />
          <BlocDocuments documents={fiche.documents} />
        </div>
      </div>

      <p aria-live="polite" className="sr-only">
        {annonce}
      </p>

      {opportunite && (
        <PanneauMessage
          ouvert={panneauOuvert}
          onFermer={() => setPanneauOuvert(false)}
          opportunite={opportunite}
          contacts={contacts}
          signature={profil.prenom}
          onEnvoye={(message) => {
            marquerMessageEnvoye({ ...message, entreprise_id: entreprise.id, opportunite_id: opportunite.id })
            setPanneauOuvert(false)
            setAnnonce('Message marqué comme envoyé. Il apparaît dans l’historique.')
          }}
        />
      )}

      <DialogueChangementEtape
        demande={demande}
        onAnnuler={() => setDemande(null)}
        onConfirmer={(d, infos) => {
          setDemande(null)
          changerEtape(d.opportunite.id, d.etape, infos)
          setAnnonce(`${entreprise.nom} est maintenant dans « ${LIBELLES_ETAPE[d.etape]} ».`)
        }}
      />

      <DialogueContact
        contact={contactEdite}
        estPrincipal={!!contactEdite && contactEdite.id === opportunite?.contact_id}
        nomEntreprise={entreprise.nom}
        onFermer={() => setContactEdite(undefined)}
        onEnregistrer={(champs) => {
          enregistrerContact(entreprise.id, opportunite, contactEdite?.id ?? null, champs)
          setAnnonce(contactEdite ? 'Contact modifié.' : 'Contact ajouté.')
          setContactEdite(undefined)
        }}
        onSupprimer={(idContact) => {
          supprimerContact(idContact)
          setAnnonce('Contact supprimé.')
          setContactEdite(undefined)
        }}
      />

      <DialogueEntreprise
        entreprise={entreprise}
        ouvert={entrepriseEditee}
        onFermer={() => setEntrepriseEditee(false)}
        onEnregistrer={(champs) => {
          modifierEntreprise(entreprise.id, champs)
          setEntrepriseEditee(false)
          setAnnonce('Entreprise modifiée. Le score a été recalculé.')
        }}
      />

      {opportunite && (
        <DialogueOpportunite
          opportunite={opportunite}
          ouvert={montantEdite}
          onFermer={() => setMontantEdite(false)}
          onEnregistrer={(champs) => {
            modifierOpportunite(opportunite.id, champs)
            setMontantEdite(false)
            setAnnonce('Titre, montant et offre enregistrés.')
          }}
        />
      )}

      <DialogueSuppression
        ouvert={suppression}
        nom={entreprise.nom}
        onAnnuler={() => setSuppression(false)}
        onConfirmer={() => {
          setSuppression(false)
          naviguer('/opportunites', { replace: true })
          archiverProspect(entreprise.id)
        }}
      />
    </>
  )
}
