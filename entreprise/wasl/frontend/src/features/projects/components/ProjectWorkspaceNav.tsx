import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  ClipboardList,
  Network,
  ShieldCheck,
  Calculator,
  FileText,
  Boxes,
  FileImage,
  BookOpen,
  ShieldAlert,
} from 'lucide-react'

import { projectRoutes } from '../utils/projectRoutes'

interface ProjectWorkspaceNavProps {
  projectId: string
}

const sections = [
  {
    label: 'Overview',
    icon: LayoutDashboard,
    getTo: (projectId: string) => projectRoutes.overview(projectId),
    end: true,
  },
  {
    label: 'Requirements',
    icon: ClipboardList,
    getTo: (projectId: string) => projectRoutes.requirements(projectId),
  },
  {
    label: 'Architecture',
    icon: Network,
    getTo: (projectId: string) => projectRoutes.architecture(projectId),
  },
  {
    label: 'Security',
    icon: ShieldCheck,
    getTo: (projectId: string) => projectRoutes.security(projectId),
  },
  {
    label: 'Cost Estimation',
    icon: Calculator,
    getTo: (projectId: string) => projectRoutes.costing(projectId),
  },
  {
    label: 'Documents',
    icon: FileText,
    getTo: (projectId: string) => projectRoutes.documents(projectId),
  },
]

export default function ProjectWorkspaceNav({
  projectId,
}: ProjectWorkspaceNavProps) {
  return (
    <div className="border-b border-[#E6E9EF]">
      <nav className="flex gap-1 overflow-x-auto">
        {sections.map((section) => {
          const Icon = section.icon
          const destination = section.getTo(projectId)

          return (
            <NavLink
              key={section.label}
              to={destination}
              end={section.end}
              className={({ isActive }) =>
                [
                  'flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors',
                  isActive
                    ? 'border-[#0073EA] text-[#0073EA]'
                    : 'border-transparent text-[#676879] hover:bg-[#F6F7FB] hover:text-[#323338]',
                ].join(' ')
              }
            >
              <Icon size={16} />
              {section.label}
            </NavLink>
          )
        })}
      </nav>

      <div className="flex items-center gap-2 px-4 pb-2">
        <NavLink
          to={projectRoutes.components(projectId)}
          className={({ isActive }) =>
            [
              'inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
              isActive
                ? 'bg-[#E5F4FF] text-[#0073EA]'
                : 'text-[#676879] hover:bg-[#F6F7FB] hover:text-[#323338]',
            ].join(' ')
          }
        >
          <Boxes size={14} />
          Components
        </NavLink>

        <NavLink
          to={projectRoutes.diagrams(projectId)}
          className={({ isActive }) =>
            [
              'inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
              isActive
                ? 'bg-[#E5F4FF] text-[#0073EA]'
                : 'text-[#676879] hover:bg-[#F6F7FB] hover:text-[#323338]',
            ].join(' ')
          }
        >
          <FileImage size={14} />
          Diagrams
        </NavLink>

        <NavLink
          to={projectRoutes.decisions(projectId)}
          className={({ isActive }) =>
            [
              'inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
              isActive
                ? 'bg-[#E5F4FF] text-[#0073EA]'
                : 'text-[#676879] hover:bg-[#F6F7FB] hover:text-[#323338]',
            ].join(' ')
          }
        >
          <BookOpen size={14} />
          Decisions (ADRs)
        </NavLink>

        <NavLink
          to={projectRoutes.findings(projectId)}
          className={({ isActive }) =>
            [
              'inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
              isActive
                ? 'bg-[#E5F4FF] text-[#0073EA]'
                : 'text-[#676879] hover:bg-[#F6F7FB] hover:text-[#323338]',
            ].join(' ')
          }
        >
          <ShieldAlert size={14} />
          Findings
        </NavLink>
      </div>
    </div>
  )
}
