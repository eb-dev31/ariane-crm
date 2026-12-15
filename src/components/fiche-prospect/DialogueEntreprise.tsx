import { useMemo, useState, type FormEvent } from 'react'
import Alerte from '@/components/commun/Alerte'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import ContenuDialogue, { PiedDialogue } from '@/components/commun/ContenuDialogue'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { ChampsEntreprise } from '@/hooks/useFicheProspect'
import type { Entreprise, SiteStatut, TypeCible } from '@/types/database'
import { LIBELLES_SITE_STATUT as LIBELLES_SITE, LIBELLES_TYPE_CIBLE, TRANCHES_EFFECTIF } from '@/types/libelles'
import { idErreur } from '@/lib/formulaire'
import { enCasseTitre, type ResultatEntreprise } from '@/lib/recherche-entreprises'
import { doublonsPossibles, nomCorrespond } from '@/lib/noms-entreprise'
import { useDoublonsEntrepriseBase } from '@/hooks/useDoublonsBase'
import { tables } from '@/data/memoire'
import { useTable } from '@/hooks/useTable'
import { useCriteres } from '@/hooks/useCriteres'
import Champ from '@/components/commun/Champ'
import RechercheEntreprise from '@/components/commun/RechercheEntreprise'

/** Valeurs de départ quand on rattache une entreprise à un porteur de projet */
const ENTREPRISE_VIDE: ChampsEntreprise = {
  nom: '',
  type_cible: null,
  siret: null,
  adresse: null,
  code_postal: null,
  ville: null,
  departement: null,
  secteur_code: null,
  secteur_libelle: null,
  effectif: null,
  site_web: null,
  site_statut: 'a_verifier',
  date_creation: null,
  nb_etablissements: null,
  auto_completee: false,
  raison_sociale: null,
  est_siege: null,
  ville_siege: null,
}

interface DialogueEntrepriseProps {
  /** null : rattacher une nouvelle entreprise à un porteur de projet */
  entreprise: Entreprise | null
  ouvert: boolean
  onFermer: () => void
  onEnregistrer: (champs: ChampsEntreprise) => void
}

export default function DialogueEntreprise(props: DialogueEntrepriseProps) {
  return (
    <Dialog open={props.ouvert} onOpenChange={(o) => !o && props.onFermer()}>
      <ContenuDialogue taille="l">
        {props.ouvert && <Formulaire {...props} />}
      </ContenuDialogue>
    </Dialog>
  )
}

const vide = (v: string) => v.trim() || null

/** Données publiques sans champ à l'écran, remplies par la recherche dans la base Sirene */
type DonneesSansChamp = Pick<
  ChampsEntreprise,
  | 'code_postal'
  | 'secteur_code'
  | 'date_creation'
  | 'nb_etablissements'
  | 'auto_completee'
  | 'raison_sociale'
  | 'est_siege'
  | 'ville_siege'
>

function Formulaire({ entreprise, onEnregistrer }: DialogueEntrepriseProps) {
  // Rattachement (pas encore d'entreprise) : formulaire vide
  const base = entreprise ?? ENTREPRISE_VIDE
  const [nom, setNom] = useState(base.nom)
  const [typeCible, setTypeCible] = useState<TypeCible | ''>(base.type_cible ?? '')
  const [ville, setVille] = useState(base.ville ?? '')
  const [departement, setDepartement] = useState(base.departement ?? '')
  const [adresse, setAdresse] = useState(base.adresse ?? '')
  const [siret, setSiret] = useState(base.siret ?? '')
  const [secteur, setSecteur] = useState(base.secteur_libelle ?? '')
  // Code de tranche INSEE ; « inconnu » = non renseigné (une liste déroulante n'accepte pas de valeur vide)
  const [effectif, setEffectif] = useState(base.effectif ?? 'inconnu')
  const [siteStatut, setSiteStatut] = useState<SiteStatut>(base.site_statut)
  const [siteWeb, setSiteWeb] = useState(base.site_web ?? '')
  const [officiel, setOfficiel] = useState<DonneesSansChamp>({
    code_postal: base.code_postal,
    secteur_code: base.secteur_code,
    date_creation: base.date_creation,
    nb_etablissements: base.nb_etablissements,
    auto_completee: base.auto_completee,
    raison_sociale: base.raison_sociale,
    est_siege: base.est_siege,
    ville_siege: base.ville_siege,
  })
  // Enseignes et nom complet du résultat choisi : comparés au nom saisi, sans être enregistrés
  const [autresNomsOfficiels, setAutresNomsOfficiels] = useState<string[]>([])
  const [erreurs, setErreurs] = useState<{ nom?: string; site?: string }>({})

  // Départements de prospection (critères de zone communs à toutes les offres) : ils limitent la recherche sans ville
  const criteres = useCriteres()
  const departements = useMemo(
    () => [...new Set(criteres.filter((c) => c.critere === 'zone' && c.offre_id === null).map((c) => c.valeur.trim()))],
    [criteres],
  )

  // Nom saisi qui ne ressemble ni à la raison sociale ni aux enseignes : alerte, sans bloquer
  const alerteNom =
    !!officiel.raison_sociale &&
    !!nom.trim() &&
    !nomCorrespond(nom, [officiel.raison_sociale, ...autresNomsOfficiels])

  // Doublons possibles parmi les entreprises déjà enregistrées (nom affiché ou raison sociale, ou même SIRET)
  const enregistrees = useTable(tables.entreprises)
  const siretSaisi = vide(siret.replace(/\s/g, ''))
  // Comparaison par mots (application) + tolérance aux fautes de frappe (base, extension fuzzystrmatch)
  const idsProches = useDoublonsEntrepriseBase({
    nom,
    raisonSociale: officiel.raison_sociale,
    siret: siretSaisi,
    exclure: entreprise?.id,
  })
  const parMots = nom.trim()
    ? doublonsPossibles({ id: entreprise?.id, nom, raison_sociale: officiel.raison_sociale, siret: siretSaisi }, enregistrees)
    : []
  const doublons = nom.trim()
    ? [...parMots, ...enregistrees.filter((e) => idsProches.includes(e.id) && !parMots.includes(e))]
    : []
  const aideNom = [alerteNom && 'entreprise-nom-officiel', doublons.length > 0 && 'entreprise-nom-doublons']
    .filter(Boolean)
    .join(' ')

  /** Un résultat Sirene choisi remplit le formulaire ; le nom saisi par l'utilisateur est gardé s'il existe */
  function choisir({ donnees: d, enseignes, nomComplet }: ResultatEntreprise) {
    if (!nom.trim()) setNom(enCasseTitre(enseignes[0] ?? d.raison_sociale) ?? '')
    setSiret(d.siret ?? '')
    setAdresse(enCasseTitre(d.adresse) ?? '')
    setVille(d.ville ?? '')
    setDepartement(d.departement ?? '')
    setEffectif(d.effectif ?? 'inconnu')
    // Libellé officiel de l'activité, toujours modifiable
    if (d.secteur_libelle) setSecteur(d.secteur_libelle)
    setAutresNomsOfficiels([...enseignes, nomComplet])
    setOfficiel({
      code_postal: d.code_postal,
      secteur_code: d.secteur_code,
      date_creation: d.date_creation,
      nb_etablissements: d.nb_etablissements,
      auto_completee: true,
      raison_sociale: d.raison_sociale || null,
      est_siege: d.est_siege,
      ville_siege: d.ville_siege,
    })
  }

  /** « Aucune ne correspond » : on oublie les données officielles, les champs saisis restent */
  function aucune() {
    setSiret('')
    setAutresNomsOfficiels([])
    setOfficiel({
      code_postal: null,
      secteur_code: null,
      date_creation: null,
      nb_etablissements: null,
      auto_completee: false,
      raison_sociale: null,
      est_siege: null,
      ville_siege: null,
    })
  }

  function enregistrer(evenement: FormEvent) {
    evenement.preventDefault()
    const nouvelles = {
      nom: nom.trim() ? undefined : 'Le nom de l’entreprise est obligatoire.',
      site: siteStatut === 'renseigne' && !siteWeb.trim() ? 'Indiquez l’adresse du site.' : undefined,
    }
    setErreurs(nouvelles)
    if (nouvelles.nom || nouvelles.site) {
      document.getElementById(nouvelles.nom ? 'entreprise-nom' : 'entreprise-site')?.focus()
      return
    }
    onEnregistrer({
      nom: nom.trim(),
      type_cible: typeCible || null,
      ville: vide(ville),
      departement: vide(departement),
      adresse: vide(adresse),
      siret: vide(siret.replace(/\s/g, '')),
      // Données publiques (API Recherche d'entreprises) : celles de la base Sirene, ou celles déjà enregistrées
      secteur_code: officiel.secteur_code,
      date_creation: officiel.date_creation,
      nb_etablissements: officiel.nb_etablissements,
      code_postal: officiel.code_postal,
      auto_completee: officiel.auto_completee,
      raison_sociale: officiel.raison_sociale,
      est_siege: officiel.est_siege,
      ville_siege: officiel.ville_siege,
      secteur_libelle: vide(secteur),
      effectif: effectif === 'inconnu' ? null : effectif,
      site_statut: siteStatut,
      // Le site n'est gardé que si l'entreprise en a un
      site_web: siteStatut === 'renseigne' ? vide(siteWeb) : null,
    })
  }

  return (
    <form onSubmit={enregistrer} noValidate className="grid gap-5">
      <DialogHeader>
        <DialogTitle>{entreprise ? 'Modifier l’entreprise' : 'Rattacher une entreprise'}</DialogTitle>
        <DialogDescription>
          {officiel.auto_completee
            ? 'Ces informations viennent de la base Sirene : ne les corrigez que si elles sont fausses.'
            : 'Seul le nom est obligatoire.'}{' '}
          Le score est recalculé à l’enregistrement.
        </DialogDescription>
      </DialogHeader>

      <RechercheEntreprise
        nomInitial={base.nom}
        villeInitiale={base.ville ?? ''}
        departements={departements}
        onChoisir={choisir}
        onAucune={aucune}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Champ id="entreprise-nom" libelle="Nom" erreur={erreurs.nom} className="sm:col-span-2">
          <Input
            id="entreprise-nom"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            aria-invalid={!!erreurs.nom}
            aria-describedby={[erreurs.nom && idErreur('entreprise-nom'), aideNom].filter(Boolean).join(' ') || undefined}
            className="h-10"
          />
          <p className="text-xs text-muted-foreground">Le nom que vous utilisez ; la raison sociale officielle est gardée à part.</p>
          {alerteNom && (
            <Alerte id="entreprise-nom-officiel" genre="information" titre="Nom officiel :">
              <span className="font-medium">{officiel.raison_sociale}</span>. Vérifiez que c’est la bonne entreprise.
            </Alerte>
          )}
          {doublons.length > 0 && (
            <Alerte id="entreprise-nom-doublons" genre="information" titre="Doublon possible :">
              {doublons.map((d) => d.nom).join(', ')}
              {doublons.some((d) => d.archivee_le) && ' (archivée)'}.
            </Alerte>
          )}
        </Champ>
        <Champ id="entreprise-type" libelle="Type de cible">
          <Select value={typeCible} onValueChange={(v) => setTypeCible(v as TypeCible)}>
            <SelectTrigger id="entreprise-type" className="h-10! w-full">
              <SelectValue placeholder="Choisir" />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(LIBELLES_TYPE_CIBLE) as TypeCible[]).map((t) => (
                <SelectItem key={t} value={t} className="min-h-10">
                  {LIBELLES_TYPE_CIBLE[t]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Champ>
        <Champ id="entreprise-effectif" libelle="Effectif">
          <Select value={effectif} onValueChange={setEffectif}>
            <SelectTrigger id="entreprise-effectif" className="h-10! w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="inconnu" className="min-h-10">
                Non renseigné
              </SelectItem>
              {TRANCHES_EFFECTIF.map(([code, libelle]) => (
                <SelectItem key={code} value={code} className="min-h-10">
                  {libelle}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Champ>
        <Champ id="entreprise-ville" libelle="Ville">
          <Input id="entreprise-ville" value={ville} onChange={(e) => setVille(e.target.value)} className="h-10" />
        </Champ>
        <Champ id="entreprise-departement" libelle="Département (numéro)">
          <Input
            id="entreprise-departement"
            value={departement}
            onChange={(e) => setDepartement(e.target.value)}
            placeholder="Ex. : 31"
            inputMode="numeric"
            maxLength={3}
            className="h-10"
          />
        </Champ>
        <Champ id="entreprise-adresse" libelle="Adresse" className="sm:col-span-2">
          <Input id="entreprise-adresse" value={adresse} onChange={(e) => setAdresse(e.target.value)} className="h-10" />
        </Champ>
        <Champ id="entreprise-secteur" libelle="Secteur" className="sm:col-span-2">
          <Input
            id="entreprise-secteur"
            value={secteur}
            onChange={(e) => setSecteur(e.target.value)}
            placeholder="Ex. : Boulangerie"
            aria-describedby={officiel.secteur_code ? 'entreprise-secteur-code' : undefined}
            className="h-10"
          />
          {officiel.secteur_code && (
            <p id="entreprise-secteur-code" className="text-xs text-muted-foreground">
              Code NAF 2025 : {officiel.secteur_code}. Le libellé vient de la nomenclature de l’INSEE, vous pouvez le
              modifier ; vos critères de secteur comparent le code.
            </p>
          )}
        </Champ>
        <Champ id="entreprise-siret" libelle="SIRET">
          <Input
            id="entreprise-siret"
            value={siret}
            onChange={(e) => setSiret(e.target.value)}
            inputMode="numeric"
            className="h-10"
          />
        </Champ>
        <Champ id="entreprise-statut-site" libelle="Site web">
          <Select value={siteStatut} onValueChange={(v) => setSiteStatut(v as SiteStatut)}>
            <SelectTrigger id="entreprise-statut-site" className="h-10! w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(LIBELLES_SITE) as SiteStatut[]).map((s) => (
                <SelectItem key={s} value={s} className="min-h-10">
                  {LIBELLES_SITE[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Champ>
        {siteStatut === 'renseigne' && (
          <Champ id="entreprise-site" libelle="Adresse du site" erreur={erreurs.site} className="sm:col-span-2">
            <Input
              id="entreprise-site"
              value={siteWeb}
              onChange={(e) => setSiteWeb(e.target.value)}
              placeholder="Ex. : boulangerie-rivage.fr"
              aria-invalid={!!erreurs.site}
              aria-describedby={erreurs.site ? idErreur('entreprise-site') : undefined}
              className="h-10"
            />
          </Champ>
        )}
      </div>

      <PiedDialogue>
        <Button type="submit" className="h-10 font-semibold">
          Enregistrer
        </Button>
      </PiedDialogue>
    </form>
  )
}
