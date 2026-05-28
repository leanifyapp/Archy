import { useState } from 'react'
import { useProjectStore } from '@/store/projectStore'
import { Badge, priorityBadge, statusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Input, Textarea, Select } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { generateId } from '@/lib/utils'
import type { Gap } from '@/types'
import { Plus, Pencil, Trash2, BarChart3, AlertTriangle, CheckCircle2 } from 'lucide-react'

const PRIORITY_OPTIONS = [
  { value: 'critical', label: 'Critical' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
]

const STATUS_OPTIONS = [
  { value: 'open', label: 'Open' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'resolved', label: 'Resolved' },
]

const EMPTY_GAP: Omit<Gap, 'id'> = {
  area: '', currentState: '', targetState: '', gap: '',
  priority: 'medium', status: 'open', owner: '', notes: '',
}

interface Props { projectId: string }

export function GapAnalysis({ projectId }: Props) {
  const { projects, updateGaps } = useProjectStore()
  const project = projects.find((p) => p.id === projectId)!
  const gaps = project.gaps

  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Gap | null>(null)
  const [form, setForm] = useState<Omit<Gap, 'id'>>(EMPTY_GAP)
  const [filterPriority, setFilterPriority] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')

  const stats = {
    total: gaps.length,
    critical: gaps.filter((g) => g.priority === 'critical').length,
    open: gaps.filter((g) => g.status === 'open').length,
    resolved: gaps.filter((g) => g.status === 'resolved').length,
  }

  const filtered = gaps.filter((g) => {
    return (
      (filterPriority === 'all' || g.priority === filterPriority) &&
      (filterStatus === 'all' || g.status === filterStatus)
    )
  })

  function openCreate() {
    setEditing(null)
    setForm(EMPTY_GAP)
    setShowModal(true)
  }

  function openEdit(gap: Gap) {
    setEditing(gap)
    const { id, ...rest } = gap
    setForm(rest)
    setShowModal(true)
  }

  function save() {
    if (editing) {
      updateGaps(projectId, gaps.map((g) => (g.id === editing.id ? { id: editing.id, ...form } : g)))
    } else {
      updateGaps(projectId, [...gaps, { id: generateId(), ...form }])
    }
    setShowModal(false)
  }

  function remove(id: string) {
    if (confirm('Delete this gap entry?')) updateGaps(projectId, gaps.filter((g) => g.id !== id))
  }

  return (
    <div className="p-6 overflow-y-auto h-full">
      {/* Stats row */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Gaps', value: stats.total, icon: <BarChart3 size={16} />, color: 'text-blue-400' },
          { label: 'Critical', value: stats.critical, icon: <AlertTriangle size={16} />, color: 'text-rose-400' },
          { label: 'Open', value: stats.open, icon: <AlertTriangle size={16} />, color: 'text-amber-400' },
          { label: 'Resolved', value: stats.resolved, icon: <CheckCircle2 size={16} />, color: 'text-emerald-400' },
        ].map(({ label, value, icon, color }) => (
          <div key={label} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-3">
            <div className={`${color} opacity-70`}>{icon}</div>
            <div>
              <p className="text-xs text-slate-500">{label}</p>
              <p className="text-xl font-bold text-slate-100">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3 mb-4">
        <select
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value)}
          className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:outline-none"
        >
          <option value="all">All priorities</option>
          {PRIORITY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:outline-none"
        >
          <option value="all">All statuses</option>
          {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <div className="flex-1" />
        <Button size="sm" onClick={openCreate}>
          <Plus size={14} /> Add Gap
        </Button>
      </div>

      {/* Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-800">
              {['Area', 'Current State', 'Target State', 'Gap Description', 'Priority', 'Status', 'Owner', ''].map((h) => (
                <th key={h} className="text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wide px-4 py-3">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="text-center text-slate-500 text-sm py-12">
                  No gaps found. Add your first gap analysis entry.
                </td>
              </tr>
            )}
            {filtered.map((gap) => (
              <tr key={gap.id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                <td className="px-4 py-3">
                  <span className="font-medium text-slate-200 text-xs">{gap.area}</span>
                </td>
                <td className="px-4 py-3 max-w-[180px]">
                  <p className="text-xs text-slate-400 line-clamp-2">{gap.currentState}</p>
                </td>
                <td className="px-4 py-3 max-w-[180px]">
                  <p className="text-xs text-slate-400 line-clamp-2">{gap.targetState}</p>
                </td>
                <td className="px-4 py-3 max-w-[220px]">
                  <p className="text-xs text-slate-300 line-clamp-3">{gap.gap}</p>
                </td>
                <td className="px-4 py-3">
                  <Badge variant={priorityBadge(gap.priority)}>{gap.priority}</Badge>
                </td>
                <td className="px-4 py-3">
                  <Badge variant={statusBadge(gap.status)}>{gap.status}</Badge>
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs text-slate-400">{gap.owner ?? '—'}</span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(gap)} className="p-1 text-slate-500 hover:text-blue-400 transition-colors">
                      <Pencil size={13} />
                    </button>
                    <button onClick={() => remove(gap.id)} className="p-1 text-slate-500 hover:text-rose-400 transition-colors">
                      <Trash2 size={13} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      <Modal open={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Gap' : 'Add Gap'} size="lg">
        <div className="p-6 grid grid-cols-2 gap-4">
          <Input label="Area / Domain *" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} placeholder="e.g. ERP Core, Reporting" className="col-span-2" />
          <Textarea label="Current State (AS-IS)" value={form.currentState} onChange={(e) => setForm({ ...form, currentState: e.target.value })} rows={3} placeholder="Describe the current situation…" />
          <Textarea label="Target State (TO-BE)" value={form.targetState} onChange={(e) => setForm({ ...form, targetState: e.target.value })} rows={3} placeholder="Describe the desired future state…" />
          <Textarea label="Gap Description *" value={form.gap} onChange={(e) => setForm({ ...form, gap: e.target.value })} rows={3} placeholder="What needs to change to bridge the gap?" className="col-span-2" />
          <Select label="Priority" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as Gap['priority'] })} options={PRIORITY_OPTIONS} />
          <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Gap['status'] })} options={STATUS_OPTIONS} />
          <Input label="Owner" value={form.owner ?? ''} onChange={(e) => setForm({ ...form, owner: e.target.value })} placeholder="Name or team" />
          <Input label="Notes" value={form.notes ?? ''} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Additional notes…" />
          <div className="col-span-2 flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={save} disabled={!form.area || !form.gap}>Save Gap</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
