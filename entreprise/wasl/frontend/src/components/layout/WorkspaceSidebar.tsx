import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  FolderKanban,
  ClipboardList,
  Network,
  ShieldCheck,
  Calculator,
  FileText,
  Settings,
  ChevronLeft,
  ChevronRight,
  Layers,
} from 'lucide-react'

const navigationGroups = [
  {
    label: 'WORKSPACE',
    items: [
      { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
      { label: 'Projects', path: '/projects', icon: FolderKanban },
    ],
  },
  {
    label: 'DESIGN',
    items: [
      { label: 'Requirements', path: '/requirements', icon: ClipboardList },
      { label: 'Architecture', path: '/architecture', icon: Network },
    ],
  },
  {
    label: 'GOVERNANCE',
    items: [
      { label: 'Security', path: '/security', icon: ShieldCheck },
      { label: 'Cost Estimation', path: '/cost-estimation', icon: Calculator },
    ],
  },
  {
    label: 'DELIVERABLES',
    items: [
      { label: 'Documents', path: '/documents', icon: FileText },
    ],
  },
]

interface WorkspaceSidebarProps {
  collapsed: boolean
  onToggle: () => void
}

function WorkspaceSidebar({
  collapsed,
  onToggle,
}: WorkspaceSidebarProps) {
  const [settingsActive] = useState(false)

  return (
    <aside
      className={`fixed bottom-0 left-0 top-12 z-20 flex flex-col border-r border-[#d0d4e4] bg-white transition-all duration-200 ${
        collapsed ? 'w-[72px]' : 'w-60'
      }`}
    >
      {/* Workspace heading */}
      <div className="flex h-16 items-center justify-between border-b border-[#e6e9ef] px-4">
        {!collapsed && (
          <div className="min-w-0">
            <p className="text-xs text-[#9699a6]">CURRENT WORKSPACE</p>
            <p className="mt-1 truncate text-sm font-semibold text-[#323338]">
              My Workspace
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#676879] hover:bg-[#f0f2f5]"
        >
          {collapsed ? (
            <ChevronRight size={17} />
          ) : (
            <ChevronLeft size={17} />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {navigationGroups.map((group) => (
          <div key={group.label} className="mb-6">
            {!collapsed && (
              <p className="mb-2 px-2 text-[10px] font-semibold tracking-wider text-[#9699a6]">
                {group.label}
              </p>
            )}

            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    title={collapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      `flex h-9 items-center gap-3 rounded-md px-2.5 text-sm transition-colors ${
                        isActive
                          ? 'bg-[#e5f2ff] font-semibold text-[#0073ea]'
                          : 'text-[#676879] hover:bg-[#f0f2f5] hover:text-[#323338]'
                      } ${collapsed ? 'justify-center' : ''}`
                    }
                  >
                    <Icon size={18} className="shrink-0" />
                    {!collapsed && <span>{item.label}</span>}
                  </NavLink>
                )
              })}
            </div>
          </div>
        ))}

        {/* Settings */}
        <div>
          {!collapsed && (
            <p className="mb-2 px-2 text-[10px] font-semibold tracking-wider text-[#9699a6]">
              PREFERENCES
            </p>
          )}

          <NavLink
            to="/settings"
            title={collapsed ? 'Settings' : undefined}
            className={({ isActive }) =>
              `flex h-9 items-center gap-3 rounded-md px-2.5 text-sm transition-colors ${
                isActive || settingsActive
                  ? 'bg-[#e5f2ff] font-semibold text-[#0073ea]'
                  : 'text-[#676879] hover:bg-[#f0f2f5] hover:text-[#323338]'
              } ${collapsed ? 'justify-center' : ''}`
            }
          >
            <Settings size={18} className="shrink-0" />
            {!collapsed && <span>Settings</span>}
          </NavLink>
        </div>
      </nav>

      {/* Footer */}
      <div className="border-t border-[#e6e9ef] p-3">
        <div
          className={`flex items-center gap-2 rounded-md bg-[#fafbfd] p-2 ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#e5f2ff] text-[#0073ea]">
            <Layers size={16} />
          </div>

          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[#323338]">
                Wasl Workspace
              </p>
              <p className="text-[11px] text-[#9699a6]">
                Personal workspace
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}

export default WorkspaceSidebar
