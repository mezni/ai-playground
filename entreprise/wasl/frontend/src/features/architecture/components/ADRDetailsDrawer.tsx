import {
  CalendarDays,
  CheckCircle2,
  FileText,
  Link2,
  X,
  XCircle,
} from 'lucide-react'
import type { ArchitectureDecision } from '../types/adr'
import { ADRStatusBadge } from './ADRStatusBadge'

interface ADRDetailsDrawerProps {
  adr: ArchitectureDecision | null
  onClose: () => void
}

export function ADRDetailsDrawer({
  adr,
  onClose,
}: ADRDetailsDrawerProps) {
  if (!adr) return null

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Close ADR details"
        className="absolute inset-0 bg-slate-900/30"
        onClick={onClose}
      />

      <aside className="relative flex h-full w-full max-w-2xl flex-col overflow-y-auto bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-slate-200 p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
              {adr.id} · Architecture Decision Record
            </p>
            <h2 className="mt-2 text-xl font-semibold text-slate-900">
              {adr.title}
            </h2>
            <div className="mt-3">
              <ADRStatusBadge status={adr.status} />
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-slate-500">Category</p>
              <p className="mt-1 text-sm font-medium text-slate-800">
                {adr.category}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Decision date</p>
              <p className="mt-1 flex items-center gap-2 text-sm font-medium text-slate-800">
                <CalendarDays className="h-4 w-4 text-slate-400" />
                {adr.date}
              </p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs text-slate-500">Deciders</p>
              <p className="mt-1 text-sm font-medium text-slate-800">
                {adr.deciders.join(', ')}
              </p>
            </div>
          </div>

          <section>
            <SectionHeading icon={<FileText className="h-4 w-4" />}>
              Context
            </SectionHeading>
            <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-600">
              {adr.context}
            </p>
          </section>

          <section>
            <SectionHeading icon={<CheckCircle2 className="h-4 w-4" />}>
              Decision
            </SectionHeading>
            <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
              <p className="text-sm leading-6 text-emerald-900">
                {adr.decision}
              </p>
            </div>
          </section>

          <section>
            <SectionHeading icon={<FileText className="h-4 w-4" />}>
              Considered alternatives
            </SectionHeading>
            <div className="mt-3 space-y-3">
              {adr.alternatives.map((alternative) => (
                <div
                  key={alternative.name}
                  className={`rounded-lg border p-3 ${
                    alternative.selected
                      ? 'border-emerald-200 bg-emerald-50'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-slate-800">
                      {alternative.name}
                    </p>
                    {alternative.selected ? (
                      <span className="flex items-center gap-1 text-xs font-medium text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" />
                        Selected
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs text-slate-400">
                        <XCircle className="h-4 w-4" />
                        Not selected
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-slate-600">
                    {alternative.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <SectionHeading icon={<FileText className="h-4 w-4" />}>
              Consequences
            </SectionHeading>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-600">
              {adr.consequences.map((consequence) => (
                <li key={consequence}>{consequence}</li>
              ))}
            </ul>
          </section>

          <section>
            <SectionHeading icon={<Link2 className="h-4 w-4" />}>
              Related architecture components
            </SectionHeading>
            <div className="mt-3 flex flex-wrap gap-2">
              {adr.relatedComponentIds.length > 0 ? (
                adr.relatedComponentIds.map((id) => (
                  <span
                    key={id}
                    className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700"
                  >
                    {id}
                  </span>
                ))
              ) : (
                <p className="text-sm text-slate-400">No linked components</p>
              )}
            </div>
          </section>

          <section>
            <SectionHeading icon={<Link2 className="h-4 w-4" />}>
              Related requirements
            </SectionHeading>
            <div className="mt-3 flex flex-wrap gap-2">
              {adr.relatedRequirementIds.length > 0 ? (
                adr.relatedRequirementIds.map((id) => (
                  <span
                    key={id}
                    className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700"
                  >
                    {id}
                  </span>
                ))
              ) : (
                <p className="text-sm text-slate-400">No linked requirements</p>
              )}
            </div>
          </section>
        </div>

        <div className="flex justify-end border-t border-slate-200 p-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
        </div>
      </aside>
    </div>
  )
}

function SectionHeading({
  icon,
  children,
}: {
  icon: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
      <span className="text-slate-400">{icon}</span>
      {children}
    </h3>
  )
}
