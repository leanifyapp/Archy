import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProjectStore } from '@/store/projectStore'
import { Card } from '@/components/ui/Card'
import { Badge, statusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Input, Select, Textarea } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { formatDate } from '@/lib/utils'
import { Plus, Search, FolderKanban, Calendar, Tag } from 'lucide-react'
import type { ProjectStatus } from '@/types'

export function Projects() {
  const { projects, createProject, setCurrentProject } = useProjectStore()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({ name: '', client: '', description: '', status: 'planning' as ProjectStatus, refNumber: '', tags: '' })

  const filtered = projects.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.client.toLowerCase().includes(search.toLowerCase())
    const matchStatus = statusFilter === 'all' || p.status === statusFilter
    return matchSearch && matchStatus
  })

  function handleCreate() {
    const project = createProject({
      ...form,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
    })
    setCurrentProject(project.id)
    navigate(`/projects/${project.id}`)
    setShowCreate(false)
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Projects</h1>
          <p className="text-sm text-slate-400 mt-1">{projects.length} architecture projects</p>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <Plus size={16} />
          New Project
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects…"
            className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {['all', 'active', 'planning', 'review', 'completed', 'on-hold'].map((s) => (
            <option key={s} value={s}>{s === 'all' ? 'All statuses' : s.charAt(0).toUpperCase() + s.slice(1)}</option>
          ))}
        </select>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-slate-500">
          <FolderKanban size={40} className="mb-4 opacity-30" />
          <p className="text-sm">No projects found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((project) => (
            <Card
              key={project.id}
              hoverable
              onClick={() => { setCurrentProject(project.id); navigate(`/projects/${project.id}`) }}
              className="p-5 flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-slate-200 line-clamp-2 leading-snug">{project.name}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{project.client}</p>
                </div>
                <Badge variant={statusBadge(project.status)}>{project.status}</Badge>
              </div>

              <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{project.description}</p>

              <div className="flex flex-wrap gap-1">
                {project.tags.slice(0, 4).map((tag) => (
                  <span key={tag} className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded">
                    {tag}
                  </span>
                ))}
              </div>

              <div className="flex items-center justify-between text-[10px] text-slate-600 pt-2 border-t border-slate-800">
                <span className="flex items-center gap-1">
                  <Calendar size={10} />
                  {formatDate(project.updatedAt)}
                </span>
                <span className="flex items-center gap-1">
                  <Tag size={10} />
                  {project.gaps.filter((g) => g.status === 'open').length} open gaps
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create Modal */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Create Project" size="md">
        <div className="p-6 flex flex-col gap-4">
          <Input label="Project Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Arbetsförmedlingen – Economy Landscape" />
          <Input label="Client / Organisation *" value={form.client} onChange={(e) => setForm({ ...form, client: e.target.value })} placeholder="e.g. Arbetsförmedlingen" />
          <Textarea label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} placeholder="Brief description of the engagement…" />
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as ProjectStatus })}
              options={[
                { value: 'planning', label: 'Planning' },
                { value: 'active', label: 'Active' },
                { value: 'review', label: 'In Review' },
                { value: 'completed', label: 'Completed' },
                { value: 'on-hold', label: 'On Hold' },
              ]}
            />
            <Input label="Ref. Number" value={form.refNumber} onChange={(e) => setForm({ ...form, refNumber: e.target.value })} placeholder="e.g. 306812-1" />
          </div>
          <Input label="Tags (comma-separated)" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="TOGAF, SAP, Integration" />

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={!form.name || !form.client}>Create Project</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
