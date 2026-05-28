import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useProjectStore } from '@/store/projectStore'
import { StatCard, Card } from '@/components/ui/Card'
import { Badge, statusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { formatDate } from '@/lib/utils'
import {
  FolderKanban, AlertTriangle, FileText, Network,
  Plus, ArrowRight, Activity,
} from 'lucide-react'

export function Dashboard() {
  const { user } = useAuthStore()
  const { projects, setCurrentProject } = useProjectStore()
  const navigate = useNavigate()

  const stats = {
    projects: projects.length,
    openGaps: projects.reduce((a, p) => a + p.gaps.filter((g) => g.status === 'open').length, 0),
    requirements: projects.reduce((a, p) => a + p.requirements.length, 0),
    integrations: projects.reduce((a, p) => a + p.informationFlows.length, 0),
  }

  const recentProjects = [...projects].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5)

  function openProject(id: string) {
    setCurrentProject(id)
    navigate(`/projects/${id}`)
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">
            Good morning, {user?.name.split(' ')[0]} 👋
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Here's an overview of your architecture portfolio
          </p>
        </div>
        <Button onClick={() => navigate('/projects')} className="gap-2">
          <Plus size={16} />
          New Project
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        <StatCard label="Active Projects" value={stats.projects} icon={<FolderKanban size={18} />} color="blue" />
        <StatCard label="Open Gaps" value={stats.openGaps} icon={<AlertTriangle size={18} />} color="amber" />
        <StatCard label="Requirements" value={stats.requirements} icon={<FileText size={18} />} color="green" />
        <StatCard label="Info Flows" value={stats.integrations} icon={<Network size={18} />} color="purple" />
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Recent Projects */}
        <div className="col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate-300">Recent Projects</h2>
            <button
              onClick={() => navigate('/projects')}
              className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1"
            >
              View all <ArrowRight size={12} />
            </button>
          </div>
          <div className="flex flex-col gap-3">
            {recentProjects.map((project) => (
              <Card
                key={project.id}
                hoverable
                onClick={() => openProject(project.id)}
                className="p-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-sm font-medium text-slate-200 truncate">{project.name}</h3>
                      {project.refNumber && (
                        <span className="text-[10px] text-slate-500 font-mono shrink-0">#{project.refNumber}</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 truncate">{project.client}</p>
                    <div className="flex items-center gap-2 mt-2">
                      {project.tags.slice(0, 3).map((tag) => (
                        <span key={tag} className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <Badge variant={statusBadge(project.status)}>{project.status}</Badge>
                    <span className="text-[10px] text-slate-600">{formatDate(project.updatedAt)}</span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Activity feed */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Activity size={14} className="text-slate-400" />
            <h2 className="text-sm font-semibold text-slate-300">Open Gaps</h2>
          </div>
          <div className="flex flex-col gap-2">
            {projects
              .flatMap((p) => p.gaps.filter((g) => g.status === 'open').map((g) => ({ ...g, project: p.name })))
              .slice(0, 6)
              .map((gap) => (
                <Card key={gap.id} className="p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-slate-300 truncate">{gap.area}</p>
                      <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-2">{gap.gap}</p>
                    </div>
                    <Badge variant={gap.priority === 'critical' ? 'danger' : gap.priority === 'high' ? 'warning' : 'info'} className="shrink-0">
                      {gap.priority}
                    </Badge>
                  </div>
                </Card>
              ))}
          </div>
        </div>
      </div>
    </div>
  )
}
