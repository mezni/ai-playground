import { Activity, FileCheck2, GitBranch, ShieldCheck, Workflow } from "lucide-react";
import { Card } from "../../../components/ui/Card";
import type { ActivityItem } from "../dashboard.types";

const icons = {
  published: GitBranch,
  execution: Activity,
  approval: FileCheck2,
  policy: ShieldCheck,
};

export function ActivityFeed({ items }: { items: ActivityItem[] }) {
  return (
    <Card className="dashboard-panel">
      <div className="panel-heading"><div><h2>Platform activity</h2><p>Recent events and governance updates</p></div><Workflow size={18} className="muted-icon" /></div>
      <div className="activity-feed">
        {items.map((item) => {
          const Icon = icons[item.kind];
          return (
            <div className="activity-item" key={item.id}>
              <span className={`activity-item__icon activity-item__icon--${item.kind}`}><Icon size={15} /></span>
              <div className="activity-item__body"><strong>{item.title}</strong><p>{item.description}</p><small>{item.occurredAt}</small></div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
