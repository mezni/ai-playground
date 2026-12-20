import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  FolderKanban,
  Settings,
} from 'lucide-react'

const items = [
  {
    label: 'Dashboard',
    path: '/',
    icon: LayoutDashboard,
  },
  {
    label: 'Projects',
    path: '/projects',
    icon: FolderKanban,
  },
  {
    label: 'Settings',
    path: '/settings',
    icon: Settings,
  },
]

export default function MobileNavigation() {
  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 flex border-t border-gray-200 bg-white lg:hidden"
    >
      {items.map(({ label, path, icon: Icon }) => (
        <NavLink
          key={path}
          to={path}
          end={path === '/'}
          className={({ isActive }) =>
            `flex flex-1 flex-col items-center gap-1 px-2 py-3 text-xs ${
              isActive
                ? 'font-semibold text-blue-600'
                : 'text-gray-500'
            }`
          }
        >
          <Icon size={20} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
