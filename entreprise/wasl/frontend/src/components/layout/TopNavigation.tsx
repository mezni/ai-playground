import { useState } from 'react'
import {
  Bell,
  Check,
  ChevronDown,
  Search,
  Settings,
  User,
} from 'lucide-react'

function TopNavigation() {
  const [workspaceOpen, setWorkspaceOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [searchValue, setSearchValue] = useState('')

  return (
    <header className="fixed inset-x-0 top-0 z-30 flex h-12 items-center gap-2 border-b border-[#d0d4e4] bg-white px-3 sm:px-5">
      {/* Branding */}
      <div className="flex shrink-0 items-center gap-2 lg:w-60">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#0073ea] text-sm font-bold text-white">
          W
        </div>

        <span className="hidden text-lg font-bold text-[#323338] sm:inline">
          wasl
        </span>
      </div>

      {/* Navigation controls */}
      <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
        <div className="relative min-w-0">
          <button
            type="button"
            onClick={() => {
              setWorkspaceOpen(!workspaceOpen)
              setNotificationsOpen(false)
              setProfileOpen(false)
            }}
            className="flex max-w-full items-center gap-2 truncate rounded-md px-2 py-2 text-sm font-medium text-[#323338] hover:bg-[#f0f2f5] sm:px-3"
          >
            <span className="truncate">My Workspace</span>
            <ChevronDown size={15} className="shrink-0" />
          </button>

          {workspaceOpen && (
            <div className="absolute left-0 top-11 z-50 w-64 max-w-[calc(100vw-1.5rem)] rounded-lg border border-[#d0d4e4] bg-white p-2 shadow-lg">
              <p className="px-3 py-2 text-xs font-semibold uppercase text-[#9699a6]">
                Workspaces
              </p>

              <button
                type="button"
                onClick={() => setWorkspaceOpen(false)}
                className="flex w-full items-center justify-between rounded-md bg-[#e5f2ff] px-3 py-2 text-sm text-[#0073ea]"
              >
                My Workspace
                <Check size={15} />
              </button>
            </div>
          )}
        </div>

        {/* Search */}
        <div className="mx-1 hidden min-w-0 flex-1 items-center sm:mx-4 sm:flex sm:max-w-md">
          <div className="flex h-8 w-full items-center gap-2 rounded-md border border-[#d0d4e4] bg-[#fafbfd] px-3">
            <Search size={15} className="shrink-0 text-[#9699a6]" />

            <input
              type="search"
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              placeholder="Search Wasl..."
              aria-label="Search Wasl"
              className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-[#9699a6]"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {/* Notifications */}
          <div className="relative">
            <button
              type="button"
              aria-label="Notifications"
              onClick={() => {
                setNotificationsOpen(!notificationsOpen)
                setWorkspaceOpen(false)
                setProfileOpen(false)
              }}
              className="flex h-8 w-8 items-center justify-center rounded-md text-[#676879] hover:bg-[#f0f2f5]"
            >
              <Bell size={18} />
            </button>

            {notificationsOpen && (
              <div className="absolute right-0 top-11 z-50 w-72 max-w-[calc(100vw-1.5rem)] rounded-lg border border-[#d0d4e4] bg-white p-4 shadow-lg">
                <h3 className="text-sm font-semibold text-[#323338]">
                  Notifications
                </h3>

                <p className="mt-3 text-sm text-[#676879]">
                  You have no notifications.
                </p>
              </div>
            )}
          </div>

          {/* Profile */}
          <div className="relative">
            <button
              type="button"
              aria-label="User profile"
              onClick={() => {
                setProfileOpen(!profileOpen)
                setWorkspaceOpen(false)
                setNotificationsOpen(false)
              }}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e5f2ff] text-[#0073ea] hover:bg-[#d4eaff]"
            >
              <User size={17} />
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-11 z-50 w-56 max-w-[calc(100vw-1.5rem)] rounded-lg border border-[#d0d4e4] bg-white p-2 shadow-lg">
                <div className="border-b border-[#e6e9ef] px-3 py-2">
                  <p className="text-sm font-semibold text-[#323338]">
                    My Account
                  </p>

                  <p className="mt-1 text-xs text-[#676879]">
                    Workspace member
                  </p>
                </div>

                <div className="flex items-center gap-2 px-3 py-3 text-sm text-[#676879]">
                  <Settings size={15} />
                  Account settings will be available later.
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

export default TopNavigation
