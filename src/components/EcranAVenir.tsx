/** Encadré temporaire pour les écrans pas encore construits (étape 1 de la feuille de route) */
export default function EcranAVenir({ texte }: { texte: string }) {
  return (
    <div className="rounded-lg border border-dashed border-border bg-card p-8 text-center text-muted-foreground">
      {texte}
    </div>
  )
}
