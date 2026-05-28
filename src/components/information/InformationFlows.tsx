import { useState } from 'react'
import { useProjectStore } from '@/store/projectStore'
import { Badge, statusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Input, Select, Textarea } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { generateId } from '@/lib/utils'
import type { InformationFlow } from '@/types'
import { Plus, Pencil, Trash2, ArrowRight } from 'lucide-react'

const EMPTY: Omit<InformationFlow, 'id'> = {
  name: '', sourceSystem: '', targetSystem: '', dataType: '',
  frequency: '', format: '', sensitivity: 'internal', status: 'active', notes: '',
}

interface Props { projectId: string }

export function InformationFlows({ projectId }: Props) {
  const { projects, updateInformationFlows } = useProjectStore()
  const project = projects.find((p) => p.id === projectId)!
  const flows = project.informationFlows
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<InformationFlow | null>(null)
  const [form, setForm] = useState<Omit<InformationFlow, 'id'>>(EMPTY)

  function openCreate() { setEditing(null); setForm(EMPTY); setShowModal(true) }
  function openEdit(f: InformationFlow) {
    setEditing(f)
    const { id, ...rest } = f
    setForm(rest)
    setShowModal(true)
  }
  function save() {
    if (editing) updateInformationFlows(projectId, flows.map((f) => f.id === editing.id ? { id: editing.id, ...form } : f))
    else updateInformationFlows(projectId, [...flows, { id: generateId(), ...form }])
    setShowModal(false)
  }
  function remove(id: string) {
    if (confirm('Delete this flow?')) updateInformationFlows(projectId, flows.filter((f) => f.id !== id))
  }

  const sensitivityColors: Record<string, string> = {
    public: 'text-emerald-400 bg-emerald-400/10',
    internal: 'text-blue-400 bg-blue-400/10',
    confidential: 'text-amber-400 bg-amber-400/10',
    restricted: 'text-rose-400 bg-rose-400/10',
  }

  return (
    <div className="p-6 overflow-y-auto h-full">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-base font-semibold text-slate-200">Information Analysis</h2>
          <p className="text-xs text-slate-500 mt-0.5">Which data flows where, when, and in what format</p>
        </div>
        <Button size="sm" onClick={openCreate}><Plus size={14} /> Add Flow</Button>
      </div>

      {/* Flow cards */}
      {flows.length === 0 ? (
        <div className="text-center text-slate-500 py-16 text-sm">No information flows defined yet.</div>
      ) : (
        <div className="flex flex-col gap-3">
          {flows.map((flow) => (
            <div key={flow.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 hover:border-slate-600 transition-all">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-sm font-semibold text-slate-200">{flow.name}</h3>
                    <Badge variant={statusBadge(flow.status)}>{flow.status}</Badge>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${sensitivityColors[flow.sensitivity]}`}>
                      {flow.sensitivity}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="bg-slate-800 px-2 py-0.5 rounded font-medium">{flow.sourceSystem}</span>
                    <ArrowRight size={12} className="text-slate-600" />
                    <span className="bg-slate-800 px-2 py-0.5 rounded font-medium">{flow.targetSystem}</span>
                  </div>
                  <div className="flex gap-4 mt-2 text-[11px] text-slate-500">
                    <span>Type: <strong className="text-slate-400">{flow.dataType}</strong></span>
                    <span>Format: <strong className="text-slate-400">{flow.format}</strong></span>
                    <span>Frequency: <strong className="text-slate-400">{flow.frequency}</strong></span>
                  </div>
                  {flow.notes && <p className="text-xs text-slate-500 mt-1.5 italic">{flow.notes}</p>}
                </div>
                <div className="flex gap-1 shrink-0">
                  <button onClick={() => openEdit(flow)} className="p-1.5 text-slate-500 hover:text-blue-400 transition-colors">
                    <Pencil size={13} />
                  </button>
                  <button onClick={() => remove(flow.id)} className="p-1.5 text-slate-500 hover:text-rose-400 transition-colors">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Information Flow' : 'Add Information Flow'} size="lg">
        <div className="p-6 grid grid-cols-2 gap-4">
          <Input label="Flow Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Vendor Invoice Flow" className="col-span-2" />
          <Input label="Source System *" value={form.sourceSystem} onChange={(e) => setForm({ ...form, sourceSystem: e.target.value })} placeholder="e.g. SAP ECC" />
          <Input label="Target System *" value={form.targetSystem} onChange={(e) => setForm({ ...form, targetSystem: e.target.value })} placeholder="e.g. Business Objects" />
          <Input label="Data Type" value={form.dataType} onChange={(e) => setForm({ ...form, dataType: e.target.value })} placeholder="e.g. Invoice XML, Payroll data" />
          <Input label="Format" value={form.format} onChange={(e) => setForm({ ...form, format: e.target.value })} placeholder="e.g. XML, CSV, IDOC" />
          <Input label="Frequency" value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })} placeholder="e.g. Real-time, Daily, Monthly" />
          <Select label="Sensitivity" value={form.sensitivity}
            onChange={(e) => setForm({ ...form, sensitivity: e.target.value as InformationFlow['sensitivity'] })}
            options={[{ value: 'public', label: 'Public' }, { value: 'internal', label: 'Internal' }, { value: 'confidential', label: 'Confidential' }, { value: 'restricted', label: 'Restricted' }]}
          />
          <Select label="Status" value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value as InformationFlow['status'] })}
            options={[{ value: 'active', label: 'Active' }, { value: 'planned', label: 'Planned' }, { value: 'deprecated', label: 'Deprecated' }]}
            className="col-span-1"
          />
          <Textarea label="Notes" value={form.notes ?? ''} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} placeholder="Additional context…" className="col-span-2" />
          <div className="col-span-2 flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={save} disabled={!form.name || !form.sourceSystem || !form.targetSystem}>Save Flow</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
