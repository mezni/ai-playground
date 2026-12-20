import {
  ArrowDown,
  ArrowRight,
  Box,
  Database,
  Globe,
  Server,
} from 'lucide-react'
import type { DiagramType } from '../types/diagram'

interface DiagramPreviewProps {
  type: DiagramType
}

export function DiagramPreview({ type }: DiagramPreviewProps) {
  return (
    <div className="flex h-40 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-4">
      {type === 'Context' && (
        <div className="flex items-center gap-3">
          <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-center">
            <Globe className="mx-auto h-5 w-5 text-blue-600" />
            <span className="mt-1 block text-xs font-medium">User</span>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400" />
          <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-3 text-center">
            <Box className="mx-auto h-5 w-5 text-indigo-600" />
            <span className="mt-1 block text-xs font-medium">Portal</span>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400" />
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-center">
            <Server className="mx-auto h-5 w-5 text-emerald-600" />
            <span className="mt-1 block text-xs font-medium">Services</span>
          </div>
        </div>
      )}

      {type === 'Container' && (
        <div className="grid w-full max-w-xs grid-cols-3 gap-2">
          {['Web App', 'API', 'Database'].map((item, index) => (
            <div
              key={item}
              className={`rounded-md border p-3 text-center text-xs font-medium ${
                index === 0
                  ? 'border-blue-200 bg-blue-50 text-blue-700'
                  : index === 1
                    ? 'border-indigo-200 bg-indigo-50 text-indigo-700'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-700'
              }`}
            >
              <Box className="mx-auto mb-1 h-4 w-4" />
              {item}
            </div>
          ))}
        </div>
      )}

      {type === 'Component' && (
        <div className="grid w-full max-w-xs grid-cols-2 gap-2">
          {['Controller', 'Service', 'Repository', 'Validator'].map((item) => (
            <div
              key={item}
              className="rounded-md border border-indigo-200 bg-indigo-50 p-2 text-center text-xs font-medium text-indigo-700"
            >
              {item}
            </div>
          ))}
        </div>
      )}

      {type === 'Deployment' && (
        <div className="flex items-center gap-3">
          <div className="rounded-md border border-blue-200 bg-blue-50 p-3 text-center text-xs">
            <Globe className="mx-auto mb-1 h-5 w-5 text-blue-600" />
            Load Balancer
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400" />
          <div className="rounded-md border border-indigo-200 bg-indigo-50 p-3 text-center text-xs">
            <Server className="mx-auto mb-1 h-5 w-5 text-indigo-600" />
            Application
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400" />
          <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-center text-xs">
            <Database className="mx-auto mb-1 h-5 w-5 text-emerald-600" />
            Database
          </div>
        </div>
      )}

      {type === 'Sequence' && (
        <div className="flex h-full items-center gap-8">
          {['User', 'Portal', 'API'].map((item) => (
            <div key={item} className="flex h-full flex-col items-center">
              <span className="rounded border border-slate-300 bg-white px-3 py-1 text-xs font-medium">
                {item}
              </span>
              <div className="my-2 w-px flex-1 border-l border-dashed border-slate-400" />
              <ArrowDown className="h-4 w-4 text-blue-500" />
            </div>
          ))}
        </div>
      )}

      {type === 'Data Flow' && (
        <div className="flex items-center gap-4">
          <div className="rounded-md border border-blue-200 bg-blue-50 p-3 text-xs font-medium text-blue-700">
            Source
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400" />
          <div className="rounded-md border border-indigo-200 bg-indigo-50 p-3 text-xs font-medium text-indigo-700">
            Processing
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400" />
          <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-700">
            Storage
          </div>
        </div>
      )}
    </div>
  )
}
