
import type { LucideIcon } from "lucide-react";
import { Card } from "./Card";

interface StatCardProps {
  label: string;
  value: string | number;
  description?: string;
  icon: LucideIcon;
}

export function StatCard({
  label,
  value,
  description,
  icon: Icon,
}: StatCardProps) {
  return (
    <Card>
      <div className="flex items-center justify-between">
        <span className="text-sm text-text-secondary">{label}</span>
        <Icon size={18} className="text-indigo-400" />
      </div>

      <div className="mt-5 text-3xl font-semibold tracking-tight text-white">
        {value}
      </div>

      {description && (
        <p className="mt-2 text-xs text-zinc-500">{description}</p>
      )}
    </Card>
  );
}

