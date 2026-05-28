import { useEffect } from 'react'
import { useParams, NavLink, Outlet, Navigate, useNavigate } from 'react-router-dom'
import { useProjectStore } from '@/store/projectStore'
import { Badge, statusBadge } from '@/components/ui/Badge'
import { formatDate } from '@/lib/utils'
import { ArrowLeft, Tag, Calendar } from 'lucide-react'

const TABS = [
  { to: 'architecture', label: 'Architecture' },
  { to: 'processes', label: 'Processes' },
  { to: 'gaps', label: 'Gap Analysis' },
  { to: 'integrations', label: 'Integrations' },
  { to: 'information', label: 'Information' },
  { to: 'requirements', label: 'Requirements' },
  { to: 'rfp', label: 'RFP / RFI' },
]

export function ProjectDetail() {
  const { id } = useParams<{ id: string }>()
  const { projects, setCurrentProject } = useProjectStore()
  const navigate = useNavigate()
  const project = projects.find((p) => p.id === id)

  useEffect(() => {
    if (id) setCurrentProject(id)
  }, [id, setCurrentProject])

  if (!project) return <Navigate to="/projects" replace />

  return (
    <div className="flex flex-col h-full">
      {/* Project header */}
      <div className="px-8 pt-6 pb-0 border-b border-slate-800 bg-slate-950">
        <button
          onClick={() => navigate('/projects')}
          className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300 mb-4 transition-colors"
        >
          <ArrowLeft size={13} />
          Projects
        </button>

        <div className="flex items-start gap-4 mb-5">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-xl font-bold text-slate-100">{project.name}</h1>
              <Badge variant={statusBadge(project.status)}>{project.status}</Badge>
              {project.refNumber && (
                <span className="text-xs text-slate-500 font-mono">#{project.refNumber}</span>
              )}
            </div>
            <p className="text-sm text-slate-400 mt-1">{project.client}</p>
            <div className="flex items-center gap-4 mt-2 text-[11px] text-slate-500">
              <span className="flex items-center gap-1">
                <Calendar size={11} />
                Updated {formatDate(project.updatedAt)}
              </span>
              {project.tags.length > 0 && (
                <span className="flex items-center gap-1.5">
                  <Tag size={11} />
                  {project.tags.join(', ')}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Tab nav */}
        <nav className="flex gap-1">
          {TABS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `px-4 py-2.5 text-sm font-medium border-b-2 transition-all ${
                  isActive
                    ? 'border-blue-500 text-blue-400'
                    : 'border-transparent text-slate-500 hover:text-slate-300'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-hidden">
        <Outlet />
      </div>
    </div>
  )
}
