import { NavLink, useNavigate } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { useAuthStore, getRoleColor } from '@/store/authStore'
import { useProjectStore } from '@/store/projectStore'
import {
  LayoutDashboard, FolderKanban, Layers, ArrowLeftRight, BarChart3,
  GitCompare, Network, FileText, FileSearch, LogOut, ChevronDown,
  Box,
} from 'lucide-react'
import { useState } from 'react'

const NAV_ITEMS = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/projects', icon: FolderKanban, label: 'Projects' },
]

const PROJECT_TABS = [
  { to: 'architecture', icon: Layers, label: 'Architecture', sub: 'TOGAF / ArchiMate' },
  { to: 'processes', icon: GitCompare, label: 'AS-IS / TO-BE', sub: 'Process Modeling' },
  { to: 'gaps', icon: BarChart3, label: 'Gap Analysis' },
  { to: 'integrations', icon: Network, label: 'Integrations', sub: 'System Map' },
  { to: 'information', icon: ArrowLeftRight, label: 'Information', sub: 'Data Flows' },
  { to: 'requirements', icon: FileText, label: 'Requirements' },
  { to: 'rfp', icon: FileSearch, label: 'RFP / RFI' },
]

export function Sidebar() {
  const { user, logout } = useAuthStore()
  const { projects, currentProjectId, setCurrentProject } = useProjectStore()
  const [projectOpen, setProjectOpen] = useState(true)
  const navigate = useNavigate()
  const currentProject = projects.find((p) => p.id === currentProjectId)

  return (
    <aside className="w-60 shrink-0 bg-slate-950 border-r border-slate-800 flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <Box size={16} className="text-white" />
          </div>
          <span className="font-bold text-slate-100 text-lg tracking-tight">Archy</span>
          <span className="ml-auto text-[10px] bg-blue-600/20 text-blue-400 px-1.5 py-0.5 rounded font-medium">BETA</span>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-3 px-3">
        {/* Global nav */}
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm mb-0.5 transition-all',
                isActive
                  ? 'bg-blue-600/15 text-blue-400 font-medium'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
              )
            }
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}

        {/* Project context */}
        {currentProject && (
          <div className="mt-4">
            <button
              onClick={() => setProjectOpen((v) => !v)}
              className="w-full flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider hover:text-slate-300 transition-colors"
            >
              <span className="flex-1 text-left">Current Project</span>
              <ChevronDown
                size={13}
                className={cn('transition-transform', projectOpen ? '' : '-rotate-90')}
              />
            </button>

            {projectOpen && (
              <>
                {/* Project picker */}
                <div className="mx-1 mb-2">
                  <select
                    value={currentProjectId ?? ''}
                    onChange={(e) => {
                      setCurrentProject(e.target.value)
                      navigate(`/projects/${e.target.value}`)
                    }}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name.length > 28 ? p.name.slice(0, 28) + '…' : p.name}
                      </option>
                    ))}
                  </select>
                </div>

                {PROJECT_TABS.map(({ to, icon: Icon, label, sub }) => (
                  <NavLink
                    key={to}
                    to={`/projects/${currentProjectId}/${to}`}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-2.5 px-3 py-2 rounded-lg mb-0.5 transition-all',
                        isActive
                          ? 'bg-blue-600/15 text-blue-400'
                          : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
                      )
                    }
                  >
                    <Icon size={15} className="shrink-0" />
                    <div>
                      <div className="text-xs font-medium leading-tight">{label}</div>
                      {sub && <div className="text-[10px] text-slate-600 leading-tight">{sub}</div>}
                    </div>
                  </NavLink>
                ))}
              </>
            )}
          </div>
        )}
      </nav>

      {/* User footer */}
      {user && (
        <div className="px-3 py-3 border-t border-slate-800">
          <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-slate-800 group cursor-default">
            <div className="w-7 h-7 rounded-full bg-blue-600/30 flex items-center justify-center text-xs font-semibold text-blue-400">
              {user.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-slate-200 truncate">{user.name}</p>
              <p className={cn('text-[10px] px-1 rounded inline', getRoleColor(user.role))}>{user.role}</p>
            </div>
            <button
              onClick={logout}
              className="text-slate-600 hover:text-rose-400 transition-colors opacity-0 group-hover:opacity-100"
              title="Log out"
            >
              <LogOut size={14} />
            </button>
          </div>
        </div>
      )}
    </aside>
  )
}
