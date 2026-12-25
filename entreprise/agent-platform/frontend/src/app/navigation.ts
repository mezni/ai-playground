import {
  Activity,
  Bot,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react";

export type NavigationItem = {
  label: string;
  path: string;
  icon: LucideIcon;
};

export const navigationItems: NavigationItem[] = [
  { label: "Overview", path: "/", icon: LayoutDashboard },
  { label: "Agent Catalog", path: "/agents", icon: Bot },
  { label: "Executions", path: "/executions", icon: Activity },
  { label: "Teams", path: "/teams", icon: Users },
  { label: "Governance", path: "/governance", icon: ShieldCheck },
  { label: "Settings", path: "/settings", icon: Settings },
];
