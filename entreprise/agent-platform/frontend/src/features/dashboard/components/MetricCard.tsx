import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Card } from "../../../components/ui/Card";

interface MetricCardProps {
  label: string;
  value: string;
  helper: string;
  trend?: number;
  icon: LucideIcon;
  tone?: "blue" | "green" | "violet" | "amber";
}

export function MetricCard({ label, value, helper, trend, icon: Icon, tone = "blue" }: MetricCardProps) {
  const positive = trend === undefined || trend >= 0;
  return (
    <Card className="metric-card">
      <div className="metric-card__top">
        <span className={`metric-card__icon metric-card__icon--${tone}`}><Icon size={18} /></span>
        {trend !== undefined && (
          <span className={`metric-trend ${positive ? "metric-trend--up" : "metric-trend--down"}`}>
            {positive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
            {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div className="metric-card__value">{value}</div>
      <div className="metric-card__label">{label}</div>
      <div className="metric-card__helper">{helper}</div>
    </Card>
  );
}
