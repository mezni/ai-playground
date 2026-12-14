
import { Bell, Menu, Search } from "lucide-react";
import { useLocation } from "react-router";

const pageNames: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/projects": "Projects",
  "/requirements": "Requirements",
  "/architecture": "Architecture",
  "/security": "Security",
  "/costing": "Costing",
  "/documents": "Documents",
  "/settings": "Settings",
};

type HeaderProps = {
  onMenuClick: () => void;
};

export default function Header({ onMenuClick }: HeaderProps) {
  const location = useLocation();
  const currentPage = pageNames[location.pathname] ?? "Workspace";

  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-md p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu size={20} />
        </button>

        <div>
          <p className="text-sm text-slate-500">Workspace</p>
          <h1 className="text-sm font-semibold text-slate-900">
            {currentPage}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          aria-label="Search"
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
        >
          <Search size={19} />
        </button>

        <button
          aria-label="Notifications"
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
        >
          <Bell size={19} />
        </button>

        <div className="hidden h-8 w-px bg-slate-200 sm:block" />

        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-700">
          WA
        </div>
      </div>
    </header>
  );
}

