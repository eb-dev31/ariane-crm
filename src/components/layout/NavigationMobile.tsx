import { NavLink } from 'react-router'

import { NAVIGATION } from '@/layouts/navigation'

/** Barre de navigation en bas d'écran, sur téléphone (remplace la barre latérale) */
export default function NavigationMobile() {
  return (
    <nav
      aria-label="Navigation principale"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-5">
        {NAVIGATION.map(({ libelle, chemin, icone: Icone }) => (
          <li key={chemin}>
            <NavLink
              to={chemin}
              className={({ isActive }) =>
                `flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 text-xs ${
                  isActive ? 'font-semibold text-foreground' : 'text-muted-foreground'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {/* Graisse « regular » dans tous les états ; page active : pastille violette derrière l'icône */}
                  <span
                    aria-hidden="true"
                    className={`grid h-7 w-10 place-items-center rounded-full ${isActive ? 'bg-primary text-primary-foreground' : ''}`}
                  >
                    <Icone weight="regular" size={20} />
                  </span>
                  <span className="max-w-full truncate">{libelle}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
