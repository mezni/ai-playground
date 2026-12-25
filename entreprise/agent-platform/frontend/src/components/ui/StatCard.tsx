import type { LucideIcon } from "lucide-react";
import { Card } from "./Card";

type StatCardProps = {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
};

export function StatCard({ label, value, detail, icon: Icon }: StatCardProps) {
  return (
    <Card className="stat-card">
      <div className="stat-card__top">
        <span>{label}</span>
        <span className="stat-card__icon"><Icon size={17} /></span>
      </div>
      <strong>{value}</strong>
      <small>{detail}</small>
    </Card>
  );
}
