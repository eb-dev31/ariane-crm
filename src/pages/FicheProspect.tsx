import { useCallback, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router'

import EnTetePage from '@/components/commun/EnTetePage'
import { DialogueRelance } from '@/components/commun/RelanceProgrammee'
import MessageAnnulation from '@/components/fiche-prospect/MessageAnnulation'
import DialogueChangementEtape, { type DemandeChangement } from '@/components/opportunites/DialogueChangementEtape'
import BlocEntreprise from '@/components/fiche-prospect/BlocEntreprise'
import CarteProchaineAction from '@/components/fiche-prospect/CarteProchaineAction'
import DetailScore from '@/components/fiche-prospect/DetailScore'
import DialogueContact from '@/components/fiche-prospect/DialogueContact'
import DialogueEntreprise from '@/components/fiche-prospect/DialogueEntreprise'
import DialogueOpportunite from '@/components/fiche-prospect/DialogueOpportunite'
import DialogueSuppression from '@/components/fiche-prospect/DialogueSuppression'
import EnTeteFiche from '@/components/fiche-prospect/EnTeteFiche'
import Historique from '@/components/fiche-prospect/Historique'
import PanneauMessage from '@/components/fiche-prospect/PanneauMessage'
import RubriqueASavoir from '@/components/fiche-prospect/RubriqueASavoir'
import RubriqueContacts from '@/components/fiche-prospect/RubriqueContacts'
import RubriqueDocuments from '@/components/fiche-prospect/RubriqueDocuments'
import { Button } from '@/components/ui/button'
import { tables } from '@/data/memoire'
import { annulerAction, marquerActionFaite, retablirAction } from '@/hooks/useActions'
import { useAujourdhui } from '@/hooks/useAujourdhui'
import { useChargement } from '@/hooks/useChargement'
import { useCriteres } from '@/hooks/useCriteres'
import { useToutesLesOffres } from '@/hooks/useOffres'
import {
  ajouterEchange,
  ajouterNoteASavoir,
  archiverProspect,
  enregistrerContact,
  marquerMessageEnvoye,
  modifierEntreprise,
  modifierOpportunite,
  modifierSignaux,
  rattacherEntreprise,
  supprimerContact,
  supprimerNoteASavoir,
  useFicheProspect,
  type CibleFiche,
} from '@/hooks/useFicheProspect'
import { useInfosPage } from '@/hooks/useInfosPage'
import { changerEtape } from '@/hooks/useOpportunites'
import { demandeConfirmation } from '@/lib/opportunites'
import { evaluerOpportunite } from '@/lib/score'
import type { Etape, StatutAction } from '@/types/database'
import type { ContactFiche } from '@/types/vues'
import { LIBELLES_ETAPE } from '@/types/libelles'
import DialoguePlanifierRendezVous from '@/components/commun/DialoguePlanifierRendezVous'

/** D'où vient-on ? Le fil d'Ariane remonte vers les opportunités si on vient du kanban, sinon vers les prospects */
function useParent() {
  const etat = useLocation().state as { depuis?: string } | null
  return etat?.depuis === 'opportunites'
    ? { libelle: 'Opportunités', chemin: '/opportunites' }
    : { libelle: 'Prospects', chemin: '/prospects' }
}

/**
 * Fiche prospect : celle d'une entreprise (/prospects/:id) ou, pour un porteur de projet
 * sans entreprise, celle de son contact (/prospects/contact/:id). Une seule page qui s'adapte.
 */
export default function FicheProspect({ genre }: { genre: CibleFiche['genre'] }) {
  const { id } = useParams()
  const resultat = useFicheProspect({ genre, id })
  const chargement = useChargement(
    tables.entreprises,
    tables.contacts,
    tables.postes,
    tables.opportunites,
    tables.actions,
    tables.messages,
    tables.echanges,
    tables.notesASavoir,
    tables.documents,
    tables.criteres,
  )
  const criteres = useCriteres()
  const offres = useToutesLesOffres()
  const aujourdHui = useAujourdhui()
  const naviguer = useNavigate()
  const parent = useParent()

  const [demande, setDemande] = useState<DemandeChangement | null>(null)
  const [panneauOuvert, setPanneauOuvert] = useState(false)
  const [suppression, setSuppression] = useState(false)
  // undefined : fermée ; null : nouveau contact ; ContactFiche : modification
  const [contactEdite, setContactEdite] = useState<ContactFiche | null | undefined>(undefined)
  const [entrepriseEditee, setEntrepriseEditee] = useState(false)
  const [montantEdite, setMontantEdite] = useState(false)
  const [annonce, setAnnonce] = useState('')
  const [planification, setPlanification] = useState(false)
  const [relanceOuverte, setRelanceOuverte] = useState(false)
  // Action tout juste annulée : message « Action annulée · Annuler » pendant quelques secondes
  const [annulation, setAnnulation] = useState<{ id: string; statut: StatutAction } | null>(null)
  const fermerAnnulation = useCallback(() => setAnnulation(null), [])

  useInfosPage(resultat.statut === 'ok' ? resultat.fiche.nom : undefined, parent)

  if (resultat.statut === 'redirection') {
    // On garde l'origine pour le fil d'Ariane
    const depuis = parent.chemin === '/opportunites' ? 'opportunites' : undefined
    return <Navigate to={resultat.vers} replace state={{ depuis }} />
  }

  if (resultat.statut === 'introuvable') {
    if (chargement === 'chargement') {
      return (
        <p role="status" className="py-10 text-center text-sm text-muted-foreground">
          Chargement de la fiche…
        </p>
      )
    }
    return (
      <>
        <EnTetePage titre="Prospect introuvable" description="Il a peut-être été archivé." />
        <Button asChild variant="outline" className="h-10">
          <Link to="/opportunites">Retour aux opportunités</Link>
        </Button>
      </>
    )
  }

  const { fiche } = resultat
  const { entreprise, contactSeul, opportunite, contacts, nom } = fiche
  const entrepriseId = entreprise?.id ?? null

  function demanderChangement(etape: Etape) {
    if (!opportunite || etape === opportunite.etape) return
    if (demandeConfirmation(etape)) {
      setDemande({ opportunite, etape })
    } else {
      changerEtape(opportunite.id, etape)
      setAnnonce(`${nom} est maintenant dans « ${LIBELLES_ETAPE[etape]} ».`)
    }
  }

  return (
    <>
      <EnTeteFiche
        nom={nom}
        raisonSociale={entreprise?.raison_sociale ?? null}
        typeCible={fiche.typeCible}
        ville={entreprise?.ville ?? null}
        opportunite={opportunite}
        derniereActivite={fiche.derniereActivite}
        aujourdHui={aujourdHui}
        onChangerEtape={demanderChangement}
        onPreparerMessage={() => setPanneauOuvert(true)}
        onModifierMontant={() => setMontantEdite(true)}
        onSupprimer={() => setSuppression(true)}
        onRelance={() => setRelanceOuverte(true)}
        onAnnonce={setAnnonce}
      />

      {/* Colonnes 1 et 2 : prochaine action et score côte à côte, puis l'historique ; colonne 3 : l'entreprise */}
      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-6 xl:col-span-2">
          <div className="grid gap-6 md:grid-cols-2">
            <CarteProchaineAction
              actions={fiche.actionsAFaire}
              etape={opportunite?.etape ?? null}
              contacts={contacts}
              aujourdHui={aujourdHui}
              onMarquerFaite={(idAction) => {
                marquerActionFaite(idAction)
                setAnnonce('Action marquée comme faite. Elle a rejoint l’historique.')
              }}
              onAnnuler={(idAction) => {
                const avant = annulerAction(idAction)
                if (avant) setAnnulation({ id: idAction, statut: avant })
              }}
            />
            <DetailScore
              evaluation={evaluerOpportunite(
                {
                  caracteristiques: fiche.caracteristiques,
                  offreId: opportunite?.offre_id ?? null,
                  signaux: opportunite?.signaux ?? [],
                },
                criteres,
                offres,
                aujourdHui,
              )}
              signaux={opportunite ? opportunite.signaux : null}
              onSignaux={(signaux) => {
                if (!opportunite) return
                modifierSignaux(opportunite.id, signaux)
                setAnnonce('Signaux mis à jour, score recalculé.')
              }}
            />
          </div>
          <Historique
            opportuniteId={opportunite?.id ?? null}
            contacts={contacts}
            elements={fiche.historique}
            aVenir={fiche.aVenir}
            aujourdHui={aujourdHui}
            onAjouter={(echange) => {
              // Rattaché à l'entreprise (et à la carte si elle existe) ; sans entreprise, au contact
              ajouterEchange({
                ...echange,
                contact_id: echange.contact_id ?? contactSeul?.id ?? null,
                entreprise_id: entrepriseId,
                opportunite_id: opportunite?.id ?? null,
              })
              setAnnonce('Échange ajouté en haut de l’historique.')
            }}
            onPlanifier={() => setPlanification(true)}
          />
          <DialoguePlanifierRendezVous
            ouvert={planification}
            onFermer={() => setPlanification(false)}
            prospectId={entreprise?.id ?? contactSeul?.id}
            onPlanifie={setAnnonce}
          />
        </div>
        <BlocEntreprise entreprise={entreprise} onModifier={() => setEntrepriseEditee(true)}>
          <RubriqueContacts
            contacts={contacts}
            principalId={opportunite?.contact_id ?? null}
            // Sans entreprise, pas de second contact : il faudrait un poste, donc une entreprise
            onAjouter={entreprise ? () => setContactEdite(null) : undefined}
            onModifier={setContactEdite}
          />
          <RubriqueASavoir
            notes={fiche.notes}
            contacts={contacts}
            onAjouter={(texte, privee) => {
              ajouterNoteASavoir({ entreprise_id: entrepriseId, contact_id: contactSeul?.id ?? null, texte, privee })
              setAnnonce('Information ajoutée dans « À savoir ».')
            }}
            onSupprimer={(idNote) => {
              supprimerNoteASavoir(idNote)
              setAnnonce('Note supprimée.')
            }}
          />
          <RubriqueDocuments documents={fiche.documents} opportuniteId={opportunite?.id ?? null} onAnnonce={setAnnonce} />
        </BlocEntreprise>
      </div>

      <p aria-live="polite" className="sr-only">
        {annonce}
      </p>

      {annulation && (
        <MessageAnnulation
          key={annulation.id}
          message="Action annulée"
          onFermer={fermerAnnulation}
          onAnnuler={() => {
            retablirAction(annulation.id, annulation.statut)
            setAnnulation(null)
            setAnnonce('Action rétablie.')
          }}
        />
      )}

      {opportunite?.etape === 'pas_pour_cette_fois' && (
        <DialogueRelance
          opportunite={opportunite}
          ouvert={relanceOuverte}
          onFermer={() => setRelanceOuverte(false)}
          onAnnonce={setAnnonce}
        />
      )}

      {opportunite && (
        <PanneauMessage
          ouvert={panneauOuvert}
          onFermer={() => setPanneauOuvert(false)}
          opportunite={opportunite}
          contacts={contacts}
          onEnvoye={(message) => {
            marquerMessageEnvoye({ ...message, entreprise_id: entrepriseId, opportunite_id: opportunite.id })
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
          setAnnonce(`${nom} est maintenant dans « ${LIBELLES_ETAPE[d.etape]} ».`)
        }}
      />

      <DialogueContact
        contact={contactEdite}
        estPrincipal={!!contactEdite && contactEdite.id === opportunite?.contact_id}
        nomEntreprise={entreprise?.nom ?? null}
        onFermer={() => setContactEdite(undefined)}
        onEnregistrer={(champs) => {
          enregistrerContact(entrepriseId, opportunite, contactEdite?.id ?? null, champs)
          setAnnonce(contactEdite ? 'Contact modifié.' : 'Contact ajouté.')
          setContactEdite(undefined)
        }}
        onSupprimer={(idContact, refus) => {
          supprimerContact(idContact, refus)
          setAnnonce('Contact supprimé.')
          setContactEdite(undefined)
          // Le contact seul d'un porteur de projet n'a plus de fiche
          if (contactSeul?.id === idContact) naviguer('/opportunites', { replace: true })
        }}
      />

      <DialogueEntreprise
        entreprise={entreprise}
        ouvert={entrepriseEditee}
        onFermer={() => setEntrepriseEditee(false)}
        onEnregistrer={(champs) => {
          setEntrepriseEditee(false)
          if (entreprise) {
            modifierEntreprise(entreprise.id, champs)
            setAnnonce('Entreprise modifiée. Le score a été recalculé.')
          } else if (contactSeul) {
            // Rattachement : la fiche devient celle de l'entreprise
            const nouvelle = rattacherEntreprise(contactSeul.id, opportunite?.id ?? null, champs)
            naviguer(`/prospects/${nouvelle}`, { replace: true })
          }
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
        nom={nom}
        sansEntreprise={!entreprise}
        onAnnuler={() => setSuppression(false)}
        onConfirmer={() => {
          setSuppression(false)
          naviguer('/opportunites', { replace: true })
          archiverProspect({ entrepriseId, opportuniteId: opportunite?.id ?? null })
        }}
      />
    </>
  )
}
