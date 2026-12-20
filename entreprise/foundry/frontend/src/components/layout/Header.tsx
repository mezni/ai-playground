import { Bell, Search } from "lucide-react";

export function Header() {
  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-surface-1 px-6">
      <div className="flex items-center gap-3 text-sm text-text-secondary">
        <span>Platform</span>
        <span className="text-text-secondary/60">/</span>
        <span className="text-text-primary">Workspace</span>
      </div>

      <div className="flex items-center gap-4">
        <button
          type="button"
          aria-label="Search"
          className="text-text-secondary transition-colors hover:text-text-primary"
        >
          <Search size={19} />
        </button>

        <button
          type="button"
          aria-label="Notifications"
          className="text-text-secondary transition-colors hover:text-text-primary"
        >
          <Bell size={19} />
        </button>

        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-sm font-medium text-white">
          U
        </div>
      </div>
    </header>
  );
}
