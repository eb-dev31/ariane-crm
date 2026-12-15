// Types générés automatiquement depuis le projet Supabase « Ariane » (4 déc. 2026).
// Ne pas modifier à la main : régénérer après chaque migration
// (`npx supabase gen types typescript --project-id nstkpnlsxzhgbtmfplga > src/types/supabase.ts`).

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      actions: {
        Row: {
          annulee_le: string | null
          contact_id: string | null
          contexte: string | null
          created_at: string
          date_prevue: string
          faite_le: string | null
          heure: string | null
          id: string
          motif_annulation: string | null
          opportunite_id: string
          origine: Database["public"]["Enums"]["origine_action"]
          statut: Database["public"]["Enums"]["statut_action"]
          type: Database["public"]["Enums"]["type_action"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          annulee_le?: string | null
          contact_id?: string | null
          contexte?: string | null
          created_at?: string
          date_prevue: string
          faite_le?: string | null
          heure?: string | null
          id?: string
          motif_annulation?: string | null
          opportunite_id: string
          origine: Database["public"]["Enums"]["origine_action"]
          statut?: Database["public"]["Enums"]["statut_action"]
          type: Database["public"]["Enums"]["type_action"]
          updated_at?: string
          user_id: string
        }
        Update: {
          annulee_le?: string | null
          contact_id?: string | null
          contexte?: string | null
          created_at?: string
          date_prevue?: string
          faite_le?: string | null
          heure?: string | null
          id?: string
          motif_annulation?: string | null
          opportunite_id?: string
          origine?: Database["public"]["Enums"]["origine_action"]
          statut?: Database["public"]["Enums"]["statut_action"]
          type?: Database["public"]["Enums"]["type_action"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "actions_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "actions_opportunite_id_fkey"
            columns: ["opportunite_id"]
            isOneToOne: false
            referencedRelation: "opportunites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "actions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profils"
            referencedColumns: ["id"]
          },
        ]
      }
      administrateurs: {
        Row: {
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "administrateurs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profils"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_logs: {
        Row: {
          cout_usd: number | null
          created_at: string
          declencheur: Database["public"]["Enums"]["declencheur_agent"]
          duree_ms: number | null
          entree: Json | null
          erreur: string | null
          id: string
          nom_agent: string
          sortie: Json | null
          statut: Database["public"]["Enums"]["statut_agent"]
          tokens_entree: number | null
          tokens_sortie: number | null
          user_id: string | null
          version: string
        }
        ComputedFields: never
        Insert: {
          cout_usd?: number | null
          created_at?: string
          declencheur: Database["public"]["Enums"]["declencheur_agent"]
          duree_ms?: number | null
          entree?: Json | null
          erreur?: string | null
          id?: string
          nom_agent: string
          sortie?: Json | null
          statut: Database["public"]["Enums"]["statut_agent"]
          tokens_entree?: number | null
          tokens_sortie?: number | null
          user_id?: string | null
          version?: string
        }
        Update: {
          cout_usd?: number | null
          created_at?: string
          declencheur?: Database["public"]["Enums"]["declencheur_agent"]
          duree_ms?: number | null
          entree?: Json | null
          erreur?: string | null
          id?: string
          nom_agent?: string
          sortie?: Json | null
          statut?: Database["public"]["Enums"]["statut_agent"]
          tokens_entree?: number | null
          tokens_sortie?: number | null
          user_id?: string | null
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profils"
            referencedColumns: ["id"]
          },
        ]
      }
      contacts: {
        Row: {
          created_at: string
          email: string | null
          id: string
          linkedin: string | null
          nom: string | null
          prenom: string | null
          pseudonymise_le: string | null
          telephone: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          linkedin?: string | null
          nom?: string | null
          prenom?: string | null
          pseudonymise_le?: string | null
          telephone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          linkedin?: string | null
          nom?: string | null
          prenom?: string | null
          pseudonymise_le?: string | null
          telephone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contacts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profils"
            referencedColumns: ["id"]
          },
        ]
      }
      criteres: {
        Row: {
          created_at: string
          critere: Database["public"]["Enums"]["type_critere"]
          id: string
          importance: number
          offre_id: string | null
          prioritaire: boolean
          updated_at: string
          user_id: string
          valeur: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          critere: Database["public"]["Enums"]["type_critere"]
          id?: string
          importance: number
          offre_id?: string | null
          prioritaire?: boolean
          updated_at?: string
          user_id: string
          valeur: string
        }
        Update: {
          created_at?: string
          critere?: Database["public"]["Enums"]["type_critere"]
          id?: string
          importance?: number
          offre_id?: string | null
          prioritaire?: boolean
          updated_at?: string
          user_id?: string
          valeur?: string
        }
        Relationships: [
          {
            foreignKeyName: "criteres_offre_id_fkey"
            columns: ["offre_id"]
            isOneToOne: false
            referencedRelation: "offres"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "criteres_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profils"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          chemin_storage: string | null
          created_at: string
          description: string | null
          id: string
          nom: string
          opportunite_id: string
          type: Database["public"]["Enums"]["type_document"]
          updated_at: string
          url: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chemin_storage?: string | null
          created_at?: string
          description?: string | null
          id?: string
          nom: string
          opportunite_id: string
          type: Database["public"]["Enums"]["type_document"]
          updated_at?: string
          url?: string | null
          user_id: string
        }
        Update: {
          chemin_storage?: string | null
          created_at?: string
          description?: string | null
          id?: string
          nom?: string
          opportunite_id?: string
          type?: Database["public"]["Enums"]["type_document"]
          updated_at?: string
          url?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "documents_opportunite_id_fkey"
            columns: ["opportunite_id"]
            isOneToOne: false
            referencedRelation: "opportunites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profils"
            referencedColumns: ["id"]
          },
        ]
      }
      echanges: {
        Row: {
          contact_id: string | null
          created_at: string
          date: string
          duree_min: number | null
          entreprise_id: string | null
          id: string
          lien_email: string | null
          opportunite_id: string | null
          resume: string | null
          sens: Database["public"]["Enums"]["sens_echange"] | null
          texte_origine: string | null
          type: Database["public"]["Enums"]["type_echange"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          contact_id?: string | null
          created_at?: string
          date: string
          duree_min?: number | null
          entreprise_id?: string | null
          id?: string
          lien_email?: string | null
          opportunite_id?: string | null
          resume?: string | null
          sens?: Database["public"]["Enums"]["sens_echange"] | null
          texte_origine?: string | null
          type: Database["public"]["Enums"]["type_echange"]
          updated_at?: string
          user_id: string
        }
        Update: {
          contact_id?: string | null
          created_at?: string
          date?: string
          duree_min?: number | null
          entreprise_id?: string | null
          id?: string
          lien_email?: string | null
          opportunite_id?: string | null
          resume?: string | null
          sens?: Database["public"]["Enums"]["sens_echange"] | null
          texte_origine?: string | null
          type?: Database["public"]["Enums"]["type_echange"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "echanges_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "echanges_entreprise_id_fkey"
            columns: ["entreprise_id"]
            isOneToOne: false
            referencedRelation: "entreprises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "echanges_opportunite_id_fkey"
            columns: ["opportunite_id"]
            isOneToOne: false
            referencedRelation: "opportunites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "echanges_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profils"
            referencedColumns: ["id"]
          },
        ]
      }
      entreprises: {
        Row: {
          adresse: string | null
          archivee_le: string | null
          auto_completee: boolean
          code_postal: string | null
          created_at: string
          date_creation: string | null
          departement: string | null
          effectif: string | null
          est_siege: boolean | null
          google_place_id: string | null
          id: string
          nb_etablissements: number | null
          nom: string
          raison_sociale: string | null
          secteur_code: string | null
          secteur_libelle: string | null
          siret: string | null
          site_statut: Database["public"]["Enums"]["site_statut"]
          site_web: string | null
          type_cible: Database["public"]["Enums"]["type_cible"] | null
          updated_at: string
          user_id: string
          ville: string | null
          ville_siege: string | null
        }
        ComputedFields: never
        Insert: {
          adresse?: string | null
          archivee_le?: string | null
          auto_completee?: boolean
          code_postal?: string | null
          created_at?: string
          date_creation?: string | null
          departement?: string | null
          effectif?: string | null
          est_siege?: boolean | null
          google_place_id?: string | null
          id?: string
          nb_etablissements?: number | null
          nom: string
          raison_sociale?: string | null
          secteur_code?: string | null
          secteur_libelle?: string | null
          siret?: string | null
          site_statut?: Database["public"]["Enums"]["site_statut"]
          site_web?: string | null
          type_cible?: Database["public"]["Enums"]["type_cible"] | null
          updated_at?: string
          user_id: string
          ville?: string | null
          ville_siege?: string | null
        }
        Update: {
          adresse?: string | null
          archivee_le?: string | null
          auto_completee?: boolean
          code_postal?: string | null
          created_at?: string
          date_creation?: string | null
          departement?: string | null
          effectif?: string | null
          est_siege?: boolean | null
          google_place_id?: string | null
          id?: string
          nb_etablissements?: number | null
          nom?: string
          raison_sociale?: string | null
          secteur_code?: string | null
          secteur_libelle?: string | null
          siret?: string | null
          site_statut?: Database["public"]["Enums"]["site_statut"]
          site_web?: string | null
          type_cible?: Database["public"]["Enums"]["type_cible"] | null
          updated_at?: string
          user_id?: string
          ville?: string | null
          ville_siege?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "entreprises_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profils"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          action_id: string | null
          angle: string | null
          contact_id: string | null
          created_at: string
          envoye_le: string | null
          id: string
          opportunite_id: string
          statut: Database["public"]["Enums"]["statut_message"]
          texte: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action_id?: string | null
          angle?: string | null
          contact_id?: string | null
          created_at?: string
          envoye_le?: string | null
          id?: string
          opportunite_id: string
          statut?: Database["public"]["Enums"]["statut_message"]
          texte: string
          updated_at?: string
          user_id: string
        }
        Update: {
          action_id?: string | null
          angle?: string | null
          contact_id?: string | null
          created_at?: string
          envoye_le?: string | null
          id?: string
          opportunite_id?: string
          statut?: Database["public"]["Enums"]["statut_message"]
          texte?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_action_id_fkey"
            columns: ["action_id"]
            isOneToOne: false
            referencedRelation: "actions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_opportunite_id_fkey"
            columns: ["opportunite_id"]
            isOneToOne: false
            referencedRelation: "opportunites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profils"
            referencedColumns: ["id"]
          },
        ]
      }
      ne_plus_contacter: {
        Row: {
          canal_deblocage: Database["public"]["Enums"]["canal_contact"] | null
          contact_id: string | null
          contexte_deblocage: string | null
          contexte_refus: string | null
          created_at: string
          debloque_le: string | null
          entreprise_nom: string | null
          id: string
          nom: string
          prenom: string
          refuse_le: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          canal_deblocage?: Database["public"]["Enums"]["canal_contact"] | null
          contact_id?: string | null
          contexte_deblocage?: string | null
          contexte_refus?: string | null
          created_at?: string
          debloque_le?: string | null
          entreprise_nom?: string | null
          id?: string
          nom: string
          prenom: string
          refuse_le: string
          updated_at?: string
          user_id: string
        }
        Update: {
          canal_deblocage?: Database["public"]["Enums"]["canal_contact"] | null
          contact_id?: string | null
          contexte_deblocage?: string | null
          contexte_refus?: string | null
          created_at?: string
          debloque_le?: string | null
          entreprise_nom?: string | null
          id?: string
          nom?: string
          prenom?: string
          refuse_le?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ne_plus_contacter_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ne_plus_contacter_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profils"
            referencedColumns: ["id"]
          },
        ]
      }
      notes_a_savoir: {
        Row: {
          contact_id: string | null
          created_at: string
          entreprise_id: string | null
          id: string
          privee: boolean
          texte: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          contact_id?: string | null
          created_at?: string
          entreprise_id?: string | null
          id?: string
          privee?: boolean
          texte: string
          updated_at?: string
          user_id: string
        }
        Update: {
          contact_id?: string | null
          created_at?: string
          entreprise_id?: string | null
          id?: string
          privee?: boolean
          texte?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notes_a_savoir_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notes_a_savoir_entreprise_id_fkey"
            columns: ["entreprise_id"]
            isOneToOne: false
            referencedRelation: "entreprises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notes_a_savoir_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profils"
            referencedColumns: ["id"]
          },
        ]
      }
      offres: {
        Row: {
          archivee_le: string | null
          created_at: string
          description: string | null
          id: string
          nom: string
          ordre: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          archivee_le?: string | null
          created_at?: string
          description?: string | null
          id?: string
          nom: string
          ordre?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          archivee_le?: string | null
          created_at?: string
          description?: string | null
          id?: string
          nom?: string
          ordre?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "offres_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profils"
            referencedColumns: ["id"]
          },
        ]
      }
      opportunites: {
        Row: {
          archivee_le: string | null
          celebree: boolean
          contact_id: string | null
          created_at: string
          date_changement_etape: string
          date_recontact: string | null
          date_signature: string | null
          entreprise_id: string | null
          etape: Database["public"]["Enums"]["etape"]
          id: string
          montant: number | null
          motif_perte: string | null
          offre_id: string | null
          raison_adequation: string | null
          relance_refus:
            | Database["public"]["Enums"]["delai_relance_refus"]
            | null
          score: number
          score_adequation: number
          signaux: Database["public"]["Enums"]["signal_potentiel"][]
          titre: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          archivee_le?: string | null
          celebree?: boolean
          contact_id?: string | null
          created_at?: string
          date_changement_etape?: string
          date_recontact?: string | null
          date_signature?: string | null
          entreprise_id?: string | null
          etape?: Database["public"]["Enums"]["etape"]
          id?: string
          montant?: number | null
          motif_perte?: string | null
          offre_id?: string | null
          raison_adequation?: string | null
          relance_refus?:
            | Database["public"]["Enums"]["delai_relance_refus"]
            | null
          score?: number
          score_adequation?: number
          signaux?: Database["public"]["Enums"]["signal_potentiel"][]
          titre: string
          updated_at?: string
          user_id: string
        }
        Update: {
          archivee_le?: string | null
          celebree?: boolean
          contact_id?: string | null
          created_at?: string
          date_changement_etape?: string
          date_recontact?: string | null
          date_signature?: string | null
          entreprise_id?: string | null
          etape?: Database["public"]["Enums"]["etape"]
          id?: string
          montant?: number | null
          motif_perte?: string | null
          offre_id?: string | null
          raison_adequation?: string | null
          relance_refus?:
            | Database["public"]["Enums"]["delai_relance_refus"]
            | null
          score?: number
          score_adequation?: number
          signaux?: Database["public"]["Enums"]["signal_potentiel"][]
          titre?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "opportunites_offre_id_fkey"
            columns: ["offre_id"]
            isOneToOne: false
            referencedRelation: "offres"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "opportunites_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "opportunites_entreprise_id_fkey"
            columns: ["entreprise_id"]
            isOneToOne: false
            referencedRelation: "entreprises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "opportunites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profils"
            referencedColumns: ["id"]
          },
        ]
      }
      postes: {
        Row: {
          contact_id: string
          created_at: string
          debut: string | null
          entreprise_id: string
          fin: string | null
          fonction: string | null
          id: string
          statut: Database["public"]["Enums"]["statut_poste"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          contact_id: string
          created_at?: string
          debut?: string | null
          entreprise_id: string
          fin?: string | null
          fonction?: string | null
          id?: string
          statut?: Database["public"]["Enums"]["statut_poste"]
          updated_at?: string
          user_id: string
        }
        Update: {
          contact_id?: string
          created_at?: string
          debut?: string | null
          entreprise_id?: string
          fin?: string | null
          fonction?: string | null
          id?: string
          statut?: Database["public"]["Enums"]["statut_poste"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "postes_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "postes_entreprise_id_fkey"
            columns: ["entreprise_id"]
            isOneToOne: false
            referencedRelation: "entreprises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "postes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profils"
            referencedColumns: ["id"]
          },
        ]
      }
      profils: {
        Row: {
          created_at: string
          delai_relance: number
          est_demo: boolean
          id: string
          jours: Database["public"]["Enums"]["jour_semaine"][]
          nom: string
          parcours_termine: boolean
          persona_demo: Database["public"]["Enums"]["persona_demo"] | null
          prenom: string
          rythme: Database["public"]["Enums"]["rythme"] | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delai_relance?: number
          est_demo?: boolean
          id: string
          jours?: Database["public"]["Enums"]["jour_semaine"][]
          nom?: string
          parcours_termine?: boolean
          persona_demo?: Database["public"]["Enums"]["persona_demo"] | null
          prenom?: string
          rythme?: Database["public"]["Enums"]["rythme"] | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          delai_relance?: number
          est_demo?: boolean
          id?: string
          jours?: Database["public"]["Enums"]["jour_semaine"][]
          nom?: string
          parcours_termine?: boolean
          persona_demo?: Database["public"]["Enums"]["persona_demo"] | null
          prenom?: string
          rythme?: Database["public"]["Enums"]["rythme"] | null
          updated_at?: string
        }
        Relationships: []
      }
      suggestions: {
        Row: {
          created_at: string
          date_creation_entreprise: string | null
          departement: string | null
          donnees_source: Json | null
          entreprise_id: string | null
          google_place_id: string | null
          id: string
          identifiant_externe: string
          nb_etablissements: number | null
          nom: string
          offre_id: string | null
          raison_score: string | null
          score: number
          secteur_code: string | null
          secteur_libelle: string | null
          siret: string | null
          site_statut: Database["public"]["Enums"]["site_statut"]
          source: Database["public"]["Enums"]["source_suggestion"]
          statut: Database["public"]["Enums"]["statut_suggestion"]
          traitee_le: string | null
          updated_at: string
          user_id: string
          ville: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date_creation_entreprise?: string | null
          departement?: string | null
          donnees_source?: Json | null
          entreprise_id?: string | null
          google_place_id?: string | null
          id?: string
          identifiant_externe: string
          nb_etablissements?: number | null
          nom: string
          offre_id?: string | null
          raison_score?: string | null
          score?: number
          secteur_code?: string | null
          secteur_libelle?: string | null
          siret?: string | null
          site_statut?: Database["public"]["Enums"]["site_statut"]
          source: Database["public"]["Enums"]["source_suggestion"]
          statut?: Database["public"]["Enums"]["statut_suggestion"]
          traitee_le?: string | null
          updated_at?: string
          user_id: string
          ville?: string | null
        }
        Update: {
          created_at?: string
          date_creation_entreprise?: string | null
          departement?: string | null
          donnees_source?: Json | null
          entreprise_id?: string | null
          google_place_id?: string | null
          id?: string
          identifiant_externe?: string
          nb_etablissements?: number | null
          nom?: string
          offre_id?: string | null
          raison_score?: string | null
          score?: number
          secteur_code?: string | null
          secteur_libelle?: string | null
          siret?: string | null
          site_statut?: Database["public"]["Enums"]["site_statut"]
          source?: Database["public"]["Enums"]["source_suggestion"]
          statut?: Database["public"]["Enums"]["statut_suggestion"]
          traitee_le?: string | null
          updated_at?: string
          user_id?: string
          ville?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "suggestions_offre_id_fkey"
            columns: ["offre_id"]
            isOneToOne: false
            referencedRelation: "offres"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "suggestions_entreprise_id_fkey"
            columns: ["entreprise_id"]
            isOneToOne: false
            referencedRelation: "entreprises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "suggestions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profils"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      coulisses_actions_par_semaine: {
        Args: { nb_semaines?: number }
        Returns: {
          faites: number
          semaine: string
        }[]
      }
      coulisses_opportunites_par_etape: {
        Args: never
        Returns: {
          etape: Database["public"]["Enums"]["etape"]
          montant: number
          nombre: number
        }[]
      }
      doublons_contact: {
        Args: { p_email?: string; p_nom: string; p_prenom: string }
        Returns: string[]
      }
      doublons_entreprise: {
        Args: {
          p_exclure?: string
          p_nom: string
          p_raison_sociale?: string
          p_siret?: string
        }
        Returns: string[]
      }
      est_administrateur: { Args: never; Returns: boolean }
      normaliser_nom: { Args: { texte: string }; Returns: string }
      normaliser_nom_entreprise: { Args: { texte: string }; Returns: string }
      noms_proches: { Args: { a: string; b: string }; Returns: boolean }
      reinitialiser_compte_demo: { Args: never; Returns: undefined }
    }
    Enums: {
      canal_contact: "telephone" | "email" | "rencontre" | "autre"
      declencheur_agent: "manuel" | "schedule" | "webhook" | "db_trigger"
      delai_relance_refus: "six_mois" | "un_an"
      etape:
        | "a_contacter"
        | "contacte"
        | "en_discussion"
        | "proposition_envoyee"
        | "signe"
        | "pas_pour_cette_fois"
      jour_semaine:
        | "lundi"
        | "mardi"
        | "mercredi"
        | "jeudi"
        | "vendredi"
        | "samedi"
        | "dimanche"
      origine_action: "automatique" | "manuelle"
      persona_demo: "product_designer" | "webdesigner" | "developpeur"
      rythme: "quotidien" | "hebdo"
      sens_echange: "envoye" | "recu"
      signal_potentiel:
        | "besoin_exprime"
        | "outils_bricoles"
        | "budget_evoque"
        | "decideur_joignable"
      site_statut: "renseigne" | "pas_de_site" | "a_verifier" | "a_refaire"
      source_suggestion: "sirene" | "google_places" | "autre"
      statut_action: "a_faire" | "faite" | "reportee" | "annulee"
      statut_agent: "succes" | "echec"
      statut_message: "brouillon" | "envoye"
      statut_poste: "actif" | "a_quitte"
      statut_suggestion: "proposee" | "acceptee" | "ecartee"
      type_action:
        | "premier_contact"
        | "relance"
        | "reponse"
        | "rdv_a_preparer"
        | "proposition"
        | "document_promis"
        | "autre"
      type_cible: "tpe_pme" | "porteur_projet" | "agence" | "esn"
      type_critere:
        | "type_cible"
        | "secteur"
        | "zone"
        | "effectif"
        | "site"
        | "etablissements"
        | "anciennete"
      type_document: "fichier" | "lien"
      type_echange:
        | "rencontre"
        | "rdv_sur_place"
        | "appel"
        | "visio"
        | "email"
        | "note"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      canal_contact: ["telephone", "email", "rencontre", "autre"],
      declencheur_agent: ["manuel", "schedule", "webhook", "db_trigger"],
      delai_relance_refus: ["six_mois", "un_an"],
      etape: [
        "a_contacter",
        "contacte",
        "en_discussion",
        "proposition_envoyee",
        "signe",
        "pas_pour_cette_fois",
      ],
      jour_semaine: [
        "lundi",
        "mardi",
        "mercredi",
        "jeudi",
        "vendredi",
        "samedi",
        "dimanche",
      ],
      origine_action: ["automatique", "manuelle"],
      persona_demo: ["product_designer", "webdesigner", "developpeur"],
      rythme: ["quotidien", "hebdo"],
      sens_echange: ["envoye", "recu"],
      signal_potentiel: [
        "besoin_exprime",
        "outils_bricoles",
        "budget_evoque",
        "decideur_joignable",
      ],
      site_statut: ["renseigne", "pas_de_site", "a_verifier", "a_refaire"],
      source_suggestion: ["sirene", "google_places", "autre"],
      statut_action: ["a_faire", "faite", "reportee", "annulee"],
      statut_agent: ["succes", "echec"],
      statut_message: ["brouillon", "envoye"],
      statut_poste: ["actif", "a_quitte"],
      statut_suggestion: ["proposee", "acceptee", "ecartee"],
      type_action: [
        "premier_contact",
        "relance",
        "reponse",
        "rdv_a_preparer",
        "proposition",
        "document_promis",
        "autre",
      ],
      type_cible: ["tpe_pme", "porteur_projet", "agence", "esn"],
      type_critere: [
        "type_cible",
        "secteur",
        "zone",
        "effectif",
        "site",
        "etablissements",
        "anciennete",
      ],
      type_document: ["fichier", "lien"],
      type_echange: [
        "rencontre",
        "rdv_sur_place",
        "appel",
        "visio",
        "email",
        "note",
      ],
    },
  },
} as const
