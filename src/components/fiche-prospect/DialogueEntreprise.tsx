import { useState, type FormEvent } from 'react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { ChampsEntreprise } from '@/hooks/useFicheProspect'
import type { Entreprise, SiteStatut, TypeCible } from '@/types/database'
import { LIBELLES_SITE_STATUT as LIBELLES_SITE, LIBELLES_TYPE_CIBLE, TRANCHES_EFFECTIF } from '@/types/libelles'
import { idErreur } from '@/lib/formulaire'
import Champ from '@/components/commun/Champ'

/** Valeurs de départ quand on rattache une entreprise à un porteur de projet */
const ENTREPRISE_VIDE: ChampsEntreprise & Pick<Entreprise, 'auto_completee'> = {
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
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
        {props.ouvert && <Formulaire {...props} />}
      </DialogContent>
    </Dialog>
  )
}

const vide = (v: string) => v.trim() || null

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
  const [erreurs, setErreurs] = useState<{ nom?: string; site?: string }>({})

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
      secteur_code: base.secteur_code,
      // Données publiques (API Recherche d'entreprises) : gardées telles quelles
      date_creation: base.date_creation,
      nb_etablissements: base.nb_etablissements,
      secteur_libelle: vide(secteur),
      effectif: effectif === 'inconnu' ? null : effectif,
      site_statut: siteStatut,
      // Le site n'est gardé que si l'entreprise en a un
      site_web: siteStatut === 'renseigne' ? vide(siteWeb) : null,
      code_postal: base.code_postal,
    })
  }

  return (
    <form onSubmit={enregistrer} noValidate className="grid gap-5">
      <DialogHeader>
        <DialogTitle>{entreprise ? 'Modifier l’entreprise' : 'Rattacher une entreprise'}</DialogTitle>
        <DialogDescription>
          {base.auto_completee
            ? 'Ces informations viennent de la base Sirene : ne les corrigez que si elles sont fausses.'
            : 'Seul le nom est obligatoire.'}{' '}
          Le score est recalculé à l’enregistrement.
        </DialogDescription>
      </DialogHeader>

      <div className="grid gap-4 sm:grid-cols-2">
        <Champ id="entreprise-nom" libelle="Nom" erreur={erreurs.nom} className="sm:col-span-2">
          <Input
            id="entreprise-nom"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            aria-invalid={!!erreurs.nom}
            aria-describedby={erreurs.nom ? idErreur('entreprise-nom') : undefined}
            className="h-10"
          />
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
          <Input id="entreprise-secteur" value={secteur} onChange={(e) => setSecteur(e.target.value)} className="h-10" />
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

      <DialogFooter>
        <Button type="submit" className="h-10 font-semibold">
          Enregistrer
        </Button>
      </DialogFooter>
    </form>
  )
}
