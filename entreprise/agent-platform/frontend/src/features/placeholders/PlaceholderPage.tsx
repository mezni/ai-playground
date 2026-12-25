import { Construction } from "lucide-react";
import { Badge } from "../../components/ui/Badge";
import { Card } from "../../components/ui/Card";
import { PageHeader } from "../../components/ui/PageHeader";

type PlaceholderPageProps = { title: string; description: string; phase: string };

export function PlaceholderPage({ title, description, phase }: PlaceholderPageProps) {
  return (
    <>
      <PageHeader eyebrow="WORKSPACE MODULE" title={title} description={description} actions={<Badge>{phase}</Badge>} />
      <Card className="placeholder-panel">
        <div className="placeholder-panel__icon"><Construction size={23} /></div>
        <h2>Module foundation</h2>
        <p>This screen is reserved for the {title} feature. Its UI and API contract will be implemented in a dedicated delivery step.</p>
        <Badge tone="info">Not implemented yet</Badge>
      </Card>
    </>
  );
}
