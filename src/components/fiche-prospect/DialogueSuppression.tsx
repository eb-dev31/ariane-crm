import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

interface DialogueSuppressionProps {
  ouvert: boolean
  nom: string
  /** Porteur de projet sans entreprise : seule sa carte est archivée */
  sansEntreprise?: boolean
  onAnnuler: () => void
  onConfirmer: () => void
}

/**
 * Confirmation avant d'archiver un prospect et ses cartes.
 * Archivage plutôt que suppression : la base garde l'historique (et une carte Signé ne peut qu'être archivée).
 */
export default function DialogueSuppression({ ouvert, nom, sansEntreprise = false, onAnnuler, onConfirmer }: DialogueSuppressionProps) {
  return (
    <AlertDialog open={ouvert} onOpenChange={(o) => !o && onAnnuler()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Archiver {nom} ?</AlertDialogTitle>
          <AlertDialogDescription>
            {sansEntreprise ? 'Son opportunité quitte' : 'L’entreprise et son opportunité quittent'} vos écrans et le
            kanban. Son historique est conservé et reste compté dans vos bilans.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="h-10">Annuler</AlertDialogCancel>
          <AlertDialogAction variant="destructive" className="h-10 font-semibold" onClick={onConfirmer}>
            Archiver
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
