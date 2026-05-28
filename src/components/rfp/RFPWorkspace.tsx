import { useState } from 'react'
import { useProjectStore } from '@/store/projectStore'
import { Badge, statusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Input, Select, Textarea } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { generateId, formatDate } from '@/lib/utils'
import type { RFPItem } from '@/types'
import { Plus, Pencil, Trash2, FileSearch, Trophy, XCircle, Clock } from 'lucide-react'

const EMPTY: Omit<RFPItem, 'id' | 'createdAt'> = {
  type: 'rfp', title: '', issuer: '', deadline: '', status: 'identified',
  description: '', requirements: [], estimatedValue: '', notes: '',
}

const STATUS_FLOW = ['identified', 'evaluating', 'responding', 'submitted', 'won', 'lost']

interface Props { projectId: string }

export function RFPWorkspace({ projectId }: Props) {
  const { projects, updateRFPItems } = useProjectStore()
  const project = projects.find((p) => p.id === projectId)!
  const items = project.rfpItems
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<RFPItem | null>(null)
  const [form, setForm] = useState<Omit<RFPItem, 'id' | 'createdAt'>>(EMPTY)
  const [reqInput, setReqInput] = useState('')
  const [typeFilter, setTypeFilter] = useState<'all' | 'rfp' | 'rfi'>('all')

  const filtered = items.filter((i) => typeFilter === 'all' || i.type === typeFilter)

  function openCreate() { setEditing(null); setForm(EMPTY); setReqInput(''); setShowModal(true) }
  function openEdit(item: RFPItem) {
    setEditing(item)
    const { id, createdAt, ...rest } = item
    setForm(rest)
    setReqInput('')
    setShowModal(true)
  }
  function save() {
    const reqs = reqInput ? [...form.requirements, ...reqInput.split('\n').map((r) => r.trim()).filter(Boolean)] : form.requirements
    const finalForm = { ...form, requirements: reqs }
    if (editing) updateRFPItems(projectId, items.map((i) => i.id === editing.id ? { id: editing.id, createdAt: editing.createdAt, ...finalForm } : i))
    else updateRFPItems(projectId, [...items, { id: generateId(), createdAt: new Date().toISOString(), ...finalForm }])
    setShowModal(false)
  }
  function remove(id: string) {
    if (confirm('Delete this item?')) updateRFPItems(projectId, items.filter((i) => i.id !== id))
  }
  function advanceStatus(item: RFPItem) {
    const idx = STATUS_FLOW.indexOf(item.status)
    if (idx < STATUS_FLOW.length - 1) {
      updateRFPItems(projectId, items.map((i) => i.id === item.id ? { ...i, status: STATUS_FLOW[idx + 1] as RFPItem['status'] } : i))
    }
  }

  const stats = {
    total: items.length,
    active: items.filter((i) => !['won', 'lost'].includes(i.status)).length,
    won: items.filter((i) => i.status === 'won').length,
    lost: items.filter((i) => i.status === 'lost').length,
  }

  return (
    <div className="p-6 overflow-y-auto h-full">
      {/* Stats */}
      <div className="flex items-center gap-6 mb-5 pb-5 border-b border-slate-800">
        <div><p className="text-xs text-slate-500">Total</p><p className="text-xl font-bold text-slate-100">{stats.total}</p></div>
        <div><p className="text-xs text-slate-500">Active</p><p className="text-xl font-bold text-blue-400">{stats.active}</p></div>
        <div className="flex items-center gap-2"><Trophy size={14} className="text-amber-400" /><div><p className="text-xs text-slate-500">Won</p><p className="text-xl font-bold text-amber-400">{stats.won}</p></div></div>
        <div className="flex items-center gap-2"><XCircle size={14} className="text-rose-400" /><div><p className="text-xs text-slate-500">Lost</p><p className="text-xl font-bold text-rose-400">{stats.lost}</p></div></div>
        <div className="flex-1" />
        <div className="flex gap-2">
          {(['all', 'rfp', 'rfi'] as const).map((t) => (
            <button key={t} onClick={() => setTypeFilter(t)} className={`px-3 py-1.5 rounded text-xs font-medium transition-all ${typeFilter === t ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'text-slate-500 hover:text-slate-300'}`}>
              {t.toUpperCase()}
            </button>
          ))}
        </div>
        <Button size="sm" onClick={openCreate}><Plus size={14} /> Add RFP / RFI</Button>
      </div>

      {/* Pipeline view */}
      <div className="flex flex-col gap-4">
        {filtered.length === 0 && (
          <div className="text-center text-slate-500 py-16 flex flex-col items-center gap-3">
            <FileSearch size={36} className="opacity-20" />
            <p className="text-sm">No RFP/RFI items. Add one to track procurement processes.</p>
          </div>
        )}
        {filtered.map((item) => (
          <div key={item.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-slate-600 transition-all">
            <div className="flex items-start gap-4">
              <div className={`shrink-0 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${item.type === 'rfp' ? 'bg-blue-600/20 text-blue-400' : 'bg-purple-600/20 text-purple-400'}`}>
                {item.type}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-200">{item.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{item.issuer}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant={statusBadge(item.status)}>{item.status}</Badge>
                    {item.estimatedValue && (
                      <span className="text-xs text-emerald-400 font-medium">{item.estimatedValue}</span>
                    )}
                  </div>
                </div>

                <p className="text-xs text-slate-400 mt-2 line-clamp-2">{item.description}</p>

                {item.requirements.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {item.requirements.map((req, i) => (
                      <span key={i} className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded">{req}</span>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-4 mt-3 text-[11px] text-slate-600">
                  {item.deadline && (
                    <span className="flex items-center gap-1">
                      <Clock size={11} />
                      Deadline: {formatDate(item.deadline)}
                    </span>
                  )}
                  <span>Created: {formatDate(item.createdAt)}</span>
                </div>
              </div>

              <div className="flex flex-col gap-1 shrink-0">
                {!['won', 'lost'].includes(item.status) && (
                  <Button size="sm" variant="secondary" onClick={() => advanceStatus(item)} className="text-[10px] px-2 py-1">
                    Advance →
                  </Button>
                )}
                <button onClick={() => openEdit(item)} className="p-1.5 text-slate-500 hover:text-blue-400 transition-colors"><Pencil size={13} /></button>
                <button onClick={() => remove(item.id)} className="p-1.5 text-slate-500 hover:text-rose-400 transition-colors"><Trash2 size={13} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit RFP/RFI' : 'Add RFP / RFI'} size="lg">
        <div className="p-6 grid grid-cols-2 gap-4">
          <Select label="Type" value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value as 'rfp' | 'rfi' })}
            options={[{ value: 'rfp', label: 'RFP – Request for Proposal' }, { value: 'rfi', label: 'RFI – Request for Information' }]}
          />
          <Select label="Status" value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value as RFPItem['status'] })}
            options={STATUS_FLOW.map((s) => ({ value: s, label: s.charAt(0).toUpperCase() + s.slice(1) }))}
          />
          <Input label="Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. SAP S/4HANA Implementation Partner" className="col-span-2" />
          <Input label="Issuer / Client" value={form.issuer} onChange={(e) => setForm({ ...form, issuer: e.target.value })} placeholder="e.g. Arbetsförmedlingen IT" />
          <Input label="Deadline" type="date" value={form.deadline ?? ''} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
          <Textarea label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} placeholder="What is this RFP/RFI about?" className="col-span-2" />
          <Input label="Estimated Value" value={form.estimatedValue ?? ''} onChange={(e) => setForm({ ...form, estimatedValue: e.target.value })} placeholder="e.g. 45-65 MSEK" />
          <Textarea label="Requirements (one per line)" value={reqInput} onChange={(e) => setReqInput(e.target.value)} rows={4} placeholder={'TOGAF certified\nSAP Gold Partner\nPublic sector experience'} />
          {form.requirements.length > 0 && (
            <div className="col-span-2">
              <p className="text-xs text-slate-500 mb-1">Existing requirements:</p>
              <div className="flex flex-wrap gap-1">
                {form.requirements.map((r, i) => (
                  <button key={i} onClick={() => setForm({ ...form, requirements: form.requirements.filter((_, j) => j !== i) })} className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded hover:bg-rose-900/20 hover:text-rose-400">
                    {r} ✕
                  </button>
                ))}
              </div>
            </div>
          )}
          <Textarea label="Notes" value={form.notes ?? ''} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} className="col-span-2" />
          <div className="col-span-2 flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={save} disabled={!form.title}>Save</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
