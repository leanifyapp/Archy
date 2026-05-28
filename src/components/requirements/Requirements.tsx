import { useState } from 'react'
import { useProjectStore } from '@/store/projectStore'
import { Badge, priorityBadge, statusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Input, Select, Textarea } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { generateId } from '@/lib/utils'
import type { Requirement } from '@/types'
import { Plus, Pencil, Trash2, Search } from 'lucide-react'

const EMPTY: Omit<Requirement, 'id'> = {
  refId: '', category: 'functional', title: '', description: '',
  priority: 'must', source: '', status: 'draft', acceptanceCriteria: '', notes: '',
}

const CATEGORY_COLORS: Record<string, string> = {
  functional: 'text-blue-400 bg-blue-400/10',
  'non-functional': 'text-purple-400 bg-purple-400/10',
  integration: 'text-amber-400 bg-amber-400/10',
  security: 'text-rose-400 bg-rose-400/10',
  compliance: 'text-emerald-400 bg-emerald-400/10',
}

const MoSCoW_LABELS: Record<string, string> = {
  must: 'M – Must Have',
  should: 'S – Should Have',
  could: 'C – Could Have',
  wont: "W – Won't Have",
}

interface Props { projectId: string }

export function Requirements({ projectId }: Props) {
  const { projects, updateRequirements } = useProjectStore()
  const project = projects.find((p) => p.id === projectId)!
  const requirements = project.requirements
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Requirement | null>(null)
  const [form, setForm] = useState<Omit<Requirement, 'id'>>(EMPTY)
  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState('all')

  const filtered = requirements.filter((r) => {
    const matchSearch = r.title.toLowerCase().includes(search.toLowerCase()) || r.refId.toLowerCase().includes(search.toLowerCase())
    const matchCat = catFilter === 'all' || r.category === catFilter
    return matchSearch && matchCat
  })

  function nextRefId() {
    const nums = requirements.map((r) => parseInt(r.refId.replace('REQ-', ''), 10)).filter(Boolean)
    const next = nums.length ? Math.max(...nums) + 1 : 1
    return `REQ-${String(next).padStart(3, '0')}`
  }

  function openCreate() { setEditing(null); setForm({ ...EMPTY, refId: nextRefId() }); setShowModal(true) }
  function openEdit(r: Requirement) {
    setEditing(r)
    const { id, ...rest } = r
    setForm(rest)
    setShowModal(true)
  }
  function save() {
    if (editing) updateRequirements(projectId, requirements.map((r) => r.id === editing.id ? { id: editing.id, ...form } : r))
    else updateRequirements(projectId, [...requirements, { id: generateId(), ...form }])
    setShowModal(false)
  }
  function remove(id: string) {
    if (confirm('Delete this requirement?')) updateRequirements(projectId, requirements.filter((r) => r.id !== id))
  }

  const stats = {
    total: requirements.length,
    must: requirements.filter((r) => r.priority === 'must').length,
    approved: requirements.filter((r) => r.status === 'approved').length,
  }

  return (
    <div className="p-6 overflow-y-auto h-full">
      {/* Stats */}
      <div className="flex items-center gap-6 mb-5 pb-5 border-b border-slate-800">
        <div><p className="text-xs text-slate-500">Total</p><p className="text-xl font-bold text-slate-100">{stats.total}</p></div>
        <div><p className="text-xs text-slate-500">Must-Have</p><p className="text-xl font-bold text-rose-400">{stats.must}</p></div>
        <div><p className="text-xs text-slate-500">Approved</p><p className="text-xl font-bold text-emerald-400">{stats.approved}</p></div>
        <div className="flex-1" />
        <Button size="sm" onClick={openCreate}><Plus size={14} /> Add Requirement</Button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-4">
        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by ID or title…" className="bg-slate-800 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-300 placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500 w-60" />
        </div>
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:outline-none">
          <option value="all">All categories</option>
          {['functional', 'non-functional', 'integration', 'security', 'compliance'].map((c) => (
            <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-800">
              {['Ref', 'Category', 'Title', 'Priority', 'Source', 'Status', ''].map((h) => (
                <th key={h} className="text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wide px-4 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="text-center text-slate-500 text-sm py-12">No requirements found.</td></tr>
            )}
            {filtered.map((req) => (
              <tr key={req.id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                <td className="px-4 py-3">
                  <span className="font-mono text-xs text-slate-400">{req.refId}</span>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${CATEGORY_COLORS[req.category] ?? ''}`}>
                    {req.category}
                  </span>
                </td>
                <td className="px-4 py-3 max-w-[280px]">
                  <p className="text-xs font-medium text-slate-200">{req.title}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">{req.description}</p>
                </td>
                <td className="px-4 py-3">
                  <Badge variant={priorityBadge(req.priority)}>{MoSCoW_LABELS[req.priority] ?? req.priority}</Badge>
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs text-slate-400">{req.source}</span>
                </td>
                <td className="px-4 py-3">
                  <Badge variant={statusBadge(req.status)}>{req.status}</Badge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(req)} className="p-1 text-slate-500 hover:text-blue-400"><Pencil size={13} /></button>
                    <button onClick={() => remove(req.id)} className="p-1 text-slate-500 hover:text-rose-400"><Trash2 size={13} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Requirement' : 'Add Requirement'} size="lg">
        <div className="p-6 grid grid-cols-2 gap-4">
          <Input label="Ref ID" value={form.refId} onChange={(e) => setForm({ ...form, refId: e.target.value })} placeholder="REQ-001" />
          <Select label="Category" value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value as Requirement['category'] })}
            options={['functional','non-functional','integration','security','compliance'].map((v) => ({ value: v, label: v.charAt(0).toUpperCase() + v.slice(1) }))}
          />
          <Input label="Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Short requirement title" className="col-span-2" />
          <Textarea label="Description *" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} placeholder="Detailed description…" className="col-span-2" />
          <Select label="MoSCoW Priority" value={form.priority}
            onChange={(e) => setForm({ ...form, priority: e.target.value as Requirement['priority'] })}
            options={[{ value: 'must', label: 'Must Have' }, { value: 'should', label: 'Should Have' }, { value: 'could', label: 'Could Have' }, { value: 'wont', label: "Won't Have" }]}
          />
          <Select label="Status" value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value as Requirement['status'] })}
            options={[{ value: 'draft', label: 'Draft' }, { value: 'approved', label: 'Approved' }, { value: 'rejected', label: 'Rejected' }, { value: 'implemented', label: 'Implemented' }]}
          />
          <Input label="Source" value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} placeholder="e.g. IT Architecture Board" className="col-span-2" />
          <Textarea label="Acceptance Criteria" value={form.acceptanceCriteria ?? ''} onChange={(e) => setForm({ ...form, acceptanceCriteria: e.target.value })} rows={2} placeholder="How do we know this is met?" className="col-span-2" />
          <div className="col-span-2 flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={save} disabled={!form.title || !form.description}>Save Requirement</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
