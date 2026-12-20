import {
  Activity,
  ArrowRight,
  FolderKanban,
  Network,
  Plus,
  ShieldAlert,
  ClipboardList,
  Clock3,
} from 'lucide-react'

import {
  Button,
  Card,
  PageHeader,
  StatusBadge,
} from '../../../components/common'

const summaryCards = [
  {
    label: 'Total Projects',
    value: '12',
    detail: '3 currently in progress',
    icon: FolderKanban,
    iconClass: 'bg-[#e5f2ff] text-[#0073ea]',
  },
  {
    label: 'Requirements',
    value: '86',
    detail: 'Across all projects',
    icon: ClipboardList,
    iconClass: 'bg-[#f0eaff] text-[#7950c7]',
  },
  {
    label: 'Architecture Components',
    value: '42',
    detail: 'Defined in your projects',
    icon: Network,
    iconClass: 'bg-[#e5f9f0] text-[#008a52]',
  },
  {
    label: 'Security Findings',
    value: '5',
    detail: '2 require attention',
    icon: ShieldAlert,
    iconClass: 'bg-[#fff4e5] text-[#a96300]',
  },
]

const recentProjects = [
  {
    id: 'PRJ-001',
    name: 'Customer Portal',
    description: 'Digital customer self-service platform',
    status: 'In Progress',
    statusTone: 'primary' as const,
    updated: 'Today',
  },
  {
    id: 'PRJ-002',
    name: 'AI Knowledge Assistant',
    description: 'Enterprise RAG-based knowledge platform',
    status: 'Planning',
    statusTone: 'warning' as const,
    updated: 'Yesterday',
  },
  {
    id: 'PRJ-003',
    name: 'Payment Modernization',
    description: 'Modernization of payment services',
    status: 'Completed',
    statusTone: 'success' as const,
    updated: 'Dec 10, 2026',
  },
  {
    id: 'PRJ-004',
    name: 'Data Platform',
    description: 'Centralized enterprise data platform',
    status: 'On Hold',
    statusTone: 'neutral' as const,
    updated: 'Dec 8, 2026',
  },
]

const activities = [
  {
    title: 'Customer Portal',
    description: 'Project was updated',
    time: 'Today, 9:30 AM',
    color: 'bg-[#0073ea]',
  },
  {
    title: 'AI Knowledge Assistant',
    description: 'New requirements were added',
    time: 'Yesterday, 3:15 PM',
    color: 'bg-[#7950c7]',
  },
  {
    title: 'Payment Modernization',
    description: 'Architecture review was completed',
    time: 'Dec 10, 2026',
    color: 'bg-[#00a86b]',
  },
]

function DashboardPage() {
  return (
    <div className="mx-auto max-w-[1600px]">
      <PageHeader
        title="Dashboard"
        description="Welcome to your solution architecture workspace."
        actions={
          <Button leftIcon={<Plus size={16} />}>
            New Project
          </Button>
        }
      />

      {/* Summary cards */}
      <section
        aria-label="Workspace summary"
        className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {summaryCards.map((item) => {
          const Icon = item.icon

          return (
            <Card key={item.label} padding="md">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-[#676879]">{item.label}</p>
                  <p className="mt-3 text-3xl font-bold text-[#323338]">
                    {item.value}
                  </p>
                </div>

                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-lg ${item.iconClass}`}
                >
                  <Icon size={20} />
                </div>
              </div>

              <p className="mt-3 text-xs text-[#9699a6]">{item.detail}</p>
            </Card>
          )
        })}
      </section>

      {/* Main dashboard content */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,1fr)]">
        {/* Recent projects */}
        <Card padding="none">
          <div className="flex items-center justify-between border-b border-[#e6e9ef] px-5 py-4">
            <div>
              <h2 className="font-semibold text-[#323338]">
                Recent Projects
              </h2>
              <p className="mt-1 text-xs text-[#9699a6]">
                Your latest architecture initiatives
              </p>
            </div>

            <Button variant="ghost" size="sm" rightIcon={<ArrowRight size={14} />}>
              View all
            </Button>
          </div>

          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[620px] text-left">
              <thead>
                <tr className="border-b border-[#e6e9ef] bg-[#fafbfd] text-xs text-[#676879]">
                  <th className="px-5 py-3 font-medium">Project</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Last updated</th>
                </tr>
              </thead>

              <tbody>
                {recentProjects.map((project) => (
                  <tr
                    key={project.id}
                    className="border-b border-[#e6e9ef] last:border-0 hover:bg-[#fafbfd]"
                  >
                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-[#323338]">
                        {project.name}
                      </p>
                      <p className="mt-1 text-xs text-[#9699a6]">
                        {project.description}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <StatusBadge
                        label={project.status}
                        tone={project.statusTone}
                      />
                    </td>

                    <td className="px-4 py-4 text-xs text-[#676879]">
                      {project.updated}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border-t border-[#e6e9ef] px-5 py-3">
            <p className="text-xs text-[#9699a6]">
              Showing {recentProjects.length} recent projects
            </p>
          </div>
        </Card>

        {/* Right column */}
        <div className="space-y-6">
          {/* Quick actions */}
          <Card padding="md">
            <div className="mb-4">
              <h2 className="font-semibold text-[#323338]">Quick Actions</h2>
              <p className="mt-1 text-xs text-[#9699a6]">
                Start your next architecture task
              </p>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                className="flex w-full items-center gap-3 rounded-md border border-[#e6e9ef] p-3 text-left transition-colors hover:border-[#0073ea] hover:bg-[#f7fbff]"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#e5f2ff] text-[#0073ea]">
                  <Plus size={17} />
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-medium text-[#323338]">
                    Create project
                  </span>
                  <span className="mt-0.5 block text-xs text-[#9699a6]">
                    Start a new initiative
                  </span>
                </span>
                <ArrowRight size={15} className="text-[#9699a6]" />
              </button>

              <button
                type="button"
                className="flex w-full items-center gap-3 rounded-md border border-[#e6e9ef] p-3 text-left transition-colors hover:border-[#0073ea] hover:bg-[#f7fbff]"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#f0eaff] text-[#7950c7]">
                  <ClipboardList size={17} />
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-medium text-[#323338]">
                    Add requirements
                  </span>
                  <span className="mt-0.5 block text-xs text-[#9699a6]">
                    Capture project needs
                  </span>
                </span>
                <ArrowRight size={15} className="text-[#9699a6]" />
              </button>

              <button
                type="button"
                className="flex w-full items-center gap-3 rounded-md border border-[#e6e9ef] p-3 text-left transition-colors hover:border-[#0073ea] hover:bg-[#f7fbff]"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#e5f9f0] text-[#008a52]">
                  <Network size={17} />
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-medium text-[#323338]">
                    Design architecture
                  </span>
                  <span className="mt-0.5 block text-xs text-[#9699a6]">
                    Define solution components
                  </span>
                </span>
                <ArrowRight size={15} className="text-[#9699a6]" />
              </button>
            </div>
          </Card>

          {/* Recent activity */}
          <Card padding="md">
            <div className="mb-4 flex items-center gap-2">
              <Activity size={17} className="text-[#676879]" />
              <h2 className="font-semibold text-[#323338]">
                Recent Activity
              </h2>
            </div>

            <div className="space-y-4">
              {activities.map((activity, index) => (
                <div key={`${activity.title}-${index}`} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <span
                      className={`mt-1 h-2.5 w-2.5 rounded-full ${activity.color}`}
                    />
                    {index !== activities.length - 1 && (
                      <span className="mt-1 w-px flex-1 bg-[#e6e9ef]" />
                    )}
                  </div>

                  <div className="min-w-0 pb-1">
                    <p className="text-sm font-medium text-[#323338]">
                      {activity.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#676879]">
                      {activity.description}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-[11px] text-[#9699a6]">
                      <Clock3 size={11} />
                      {activity.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <p className="mt-5 text-xs text-[#9699a6]">
        Dashboard data is currently illustrative and will be connected to the
        Wasl backend in a later phase.
      </p>
    </div>
  )
}

export default DashboardPage
