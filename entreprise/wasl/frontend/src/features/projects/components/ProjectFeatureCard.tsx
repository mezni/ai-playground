import type { LucideIcon } from 'lucide-react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ProjectFeatureCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  to: string;
  count?: string;
  color: string;
}

export default function ProjectFeatureCard({
  title,
  description,
  icon: Icon,
  to,
  count,
  color,
}: ProjectFeatureCardProps) {
  return (
    <Link
      to={to}
      className="group rounded-xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <span className={`rounded-lg p-2.5 ${color}`}>
          <Icon size={20} />
        </span>

        {count !== undefined && (
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
            {count}
          </span>
        )}
      </div>

      <h3 className="mt-4 font-semibold text-slate-800 group-hover:text-blue-600">
        {title}
      </h3>

      <p className="mt-1 text-sm leading-5 text-slate-500">
        {description}
      </p>

      <span className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-blue-600">
        Open workspace
        <ArrowRight
          size={15}
          className="transition-transform group-hover:translate-x-1"
        />
      </span>
    </Link>
  );
}
