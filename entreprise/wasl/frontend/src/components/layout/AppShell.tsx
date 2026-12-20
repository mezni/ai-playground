import { useState } from 'react'
import type { ReactNode } from 'react'
import TopNavigation from './TopNavigation'
import WorkspaceSidebar from './WorkspaceSidebar'
import MobileNavigation from './MobileNavigation'

interface AppShellProps {
  children: ReactNode
}

function AppShell({ children }: AppShellProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  return (
    <div className="min-h-screen bg-[#f6f7fb]">
      <TopNavigation />

      <div className="hidden lg:flex">
        <WorkspaceSidebar
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
      </div>

      <main
        className={`min-h-screen min-w-0 overflow-x-hidden px-4 pb-24 pt-16 transition-all duration-200 sm:px-6 sm:pb-8 sm:pt-20 lg:px-8 lg:pb-8 ${
          sidebarCollapsed ? 'lg:ml-[72px]' : 'lg:ml-60'
        }`}
      >
        <div className="min-w-0">{children}</div>
      </main>

      <MobileNavigation />
    </div>
  )
}

export default AppShell
