/**
 * Documents d'une opportunité : fichiers dans le bucket privé « documents » de Supabase Storage
 * (chemin « <user_id>/<fichier> », protégé par les règles d'accès du bucket), ou simples liens.
 */
import { tables } from '@/data/memoire'
import { supabase } from '@/lib/supabase'
import type { Document } from '@/types/database'

const BUCKET = 'documents'
/** Taille maximale d'un fichier envoyé (10 Mo) */
export const TAILLE_MAX_FICHIER = 10 * 1024 * 1024

/** Nom de fichier sans accents ni caractères spéciaux, pour le chemin dans Storage */
function nomSur(nom: string): string {
  return (
    nom
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9._-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(-80) || 'fichier'
  )
}

/** Envoie le fichier dans Storage puis l'enregistre dans la table documents. Lève une erreur si l'envoi échoue. */
export async function ajouterFichier(opportuniteId: string, fichier: File, nom: string, description: string | null) {
  if (fichier.size > TAILLE_MAX_FICHIER) throw new Error('Fichier trop lourd : 10 Mo au plus.')
  const { data } = await supabase.auth.getSession()
  const utilisateur = data.session?.user.id
  if (!utilisateur) throw new Error('Vous n’êtes plus connecté·e.')
  const chemin = `${utilisateur}/${crypto.randomUUID()}-${nomSur(fichier.name)}`
  const { error } = await supabase.storage.from(BUCKET).upload(chemin, fichier, { contentType: fichier.type || undefined })
  if (error) throw new Error('L’envoi du fichier a échoué. Réessayez.')
  tables.documents.ajouter({
    opportunite_id: opportuniteId,
    nom,
    type: 'fichier',
    chemin_storage: chemin,
    url: null,
    description,
  })
}

export function ajouterLien(opportuniteId: string, url: string, nom: string, description: string | null) {
  tables.documents.ajouter({
    opportunite_id: opportuniteId,
    nom,
    type: 'lien',
    chemin_storage: null,
    url: /^https?:\/\//i.test(url) ? url : `https://${url}`,
    description,
  })
}

/** Lien temporaire (5 minutes) pour ouvrir un fichier du bucket privé */
export async function lienTemporaire(doc: Document): Promise<string | null> {
  if (!doc.chemin_storage) return null
  const { data } = await supabase.storage.from(BUCKET).createSignedUrl(doc.chemin_storage, 300)
  return data?.signedUrl ?? null
}

/** Supprime le document, et son fichier dans Storage s'il en a un */
export async function supprimerDocument(doc: Document) {
  if (doc.chemin_storage) await supabase.storage.from(BUCKET).remove([doc.chemin_storage])
  tables.documents.supprimer((d) => d.id !== doc.id)
}
