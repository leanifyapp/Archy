import { useCallback, useState } from 'react'
import ReactFlow, {
  Background, Controls, MiniMap, addEdge, useNodesState, useEdgesState, Panel,
  MarkerType, type Connection, type NodeTypes,
} from 'reactflow'
import 'reactflow/dist/style.css'
import { useProjectStore } from '@/store/projectStore'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { generateId } from '@/lib/utils'
import { Save, Plus, Server, Database, Globe, Smartphone } from 'lucide-react'

type SystemType = 'app' | 'database' | 'external' | 'mobile' | 'service'

function SystemNode({ data }: { data: { label: string; systemType: SystemType; category: string } }) {
  const configs: Record<SystemType, { icon: React.ReactNode; color: string; bg: string }> = {
    app: { icon: <Server size={14} />, color: '#3b82f6', bg: '#1e3a8a22' },
    database: { icon: <Database size={14} />, color: '#f59e0b', bg: '#78350022' },
    external: { icon: <Globe size={14} />, color: '#10b981', bg: '#06402022' },
    mobile: { icon: <Smartphone size={14} />, color: '#8b5cf6', bg: '#2e1a6522' },
    service: { icon: <Server size={14} />, color: '#64748b', bg: '#1e293b44' },
  }
  const { icon, color, bg } = configs[data.systemType] ?? configs.app

  return (
    <div
      className="rounded-xl border-2 px-4 py-3 min-w-[140px] shadow-lg cursor-grab text-center"
      style={{ borderColor: color, backgroundColor: bg }}
    >
      <div className="flex items-center justify-center gap-2 mb-1" style={{ color }}>
        {icon}
        <span className="text-[10px] font-bold uppercase tracking-wider">{data.systemType}</span>
      </div>
      <p className="text-xs font-semibold text-slate-200">{data.label}</p>
      {data.category && (
        <p className="text-[10px] text-slate-500 mt-0.5">{data.category}</p>
      )}
    </div>
  )
}

const nodeTypes: NodeTypes = { systemNode: SystemNode }

const SYSTEM_TYPES: { type: SystemType; label: string }[] = [
  { type: 'app', label: 'Application' },
  { type: 'database', label: 'Database' },
  { type: 'external', label: 'External System' },
  { type: 'service', label: 'Service / API' },
  { type: 'mobile', label: 'Mobile App' },
]

const INTEGRATION_TYPES = [
  { label: 'API (REST)', style: { stroke: '#3b82f6', strokeDasharray: '' } },
  { label: 'API (SOAP)', style: { stroke: '#3b82f6', strokeDasharray: '5,5' } },
  { label: 'File Transfer', style: { stroke: '#f59e0b', strokeDasharray: '8,4' } },
  { label: 'Event/Message', style: { stroke: '#10b981', strokeDasharray: '' } },
  { label: 'DB Connection', style: { stroke: '#8b5cf6', strokeDasharray: '' } },
  { label: 'Batch', style: { stroke: '#64748b', strokeDasharray: '4,4' } },
]

interface Props { projectId: string }

export function IntegrationMap({ projectId }: Props) {
  const { projects, updateIntegrations } = useProjectStore()
  const project = projects.find((p) => p.id === projectId)!
  const [nodes, setNodes, onNodesChange] = useNodesState(project.integrations.nodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(project.integrations.edges)
  const [saved, setSaved] = useState(false)
  const [showAdd, setShowAdd] = useState(false)
  const [newSystem, setNewSystem] = useState({ label: '', systemType: 'app' as SystemType, category: '' })
  const [selectedIntType, setSelectedIntType] = useState(0)

  const onConnect = useCallback(
    (connection: Connection) => {
      const intType = INTEGRATION_TYPES[selectedIntType]
      setEdges((eds) =>
        addEdge(
          {
            ...connection,
            label: intType.label,
            labelStyle: { fill: '#94a3b8', fontSize: 10 },
            markerEnd: { type: MarkerType.ArrowClosed },
            style: { ...intType.style, strokeWidth: 2 },
            animated: selectedIntType === 3,
          },
          eds
        )
      )
    },
    [setEdges, selectedIntType]
  )

  function addSystem() {
    const count = nodes.length
    setNodes((nds) => [
      ...nds,
      {
        id: generateId(),
        type: 'systemNode',
        position: { x: 100 + (count % 4) * 220, y: 100 + Math.floor(count / 4) * 180 },
        data: { ...newSystem },
      },
    ])
    setShowAdd(false)
    setNewSystem({ label: '', systemType: 'app', category: '' })
  }

  function save() {
    updateIntegrations(projectId, nodes, edges)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="flex h-full">
      {/* Palette */}
      <div className="w-48 shrink-0 bg-slate-950 border-r border-slate-800 p-3 overflow-y-auto">
        <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-3">
          Integration Types
        </p>
        <p className="text-[10px] text-slate-600 mb-2">Select before connecting</p>
        <div className="flex flex-col gap-1 mb-5">
          {INTEGRATION_TYPES.map((it, i) => (
            <button
              key={it.label}
              onClick={() => setSelectedIntType(i)}
              className={`flex items-center gap-2 px-2 py-1.5 rounded text-xs transition-all text-left ${
                selectedIntType === i ? 'bg-slate-800 text-slate-200' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <div
                className="w-8 h-0"
                style={{
                  borderTopWidth: 2,
                  borderTopStyle: it.style.strokeDasharray ? 'dashed' : 'solid',
                  borderColor: it.style.stroke,
                }}
              />
              {it.label}
            </button>
          ))}
        </div>

        <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Legend</p>
        <div className="flex flex-col gap-1 text-[10px] text-slate-500">
          <span>→ Connect nodes by dragging handles</span>
          <span>← Delete = Backspace/Del key</span>
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
          deleteKeyCode="Delete"
          style={{ background: '#0f172a' }}
        >
          <Background color="#1e293b" gap={20} />
          <Controls />
          <MiniMap nodeStrokeWidth={3} />
          <Panel position="top-right" className="flex gap-2">
            <Button size="sm" variant="secondary" onClick={() => setShowAdd(true)}>
              <Plus size={13} /> Add System
            </Button>
            <Button size="sm" onClick={save}>
              <Save size={13} /> {saved ? 'Saved ✓' : 'Save'}
            </Button>
          </Panel>
        </ReactFlow>
      </div>

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add System" size="sm">
        <div className="p-5 flex flex-col gap-4">
          <Input label="System Name" value={newSystem.label} onChange={(e) => setNewSystem({ ...newSystem, label: e.target.value })} placeholder="e.g. SAP ECC, Workday" autoFocus />
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-slate-400">Type</label>
            <div className="grid grid-cols-3 gap-2">
              {SYSTEM_TYPES.map((st) => (
                <button
                  key={st.type}
                  onClick={() => setNewSystem({ ...newSystem, systemType: st.type })}
                  className={`px-2 py-1.5 rounded text-xs transition-all ${
                    newSystem.systemType === st.type
                      ? 'bg-blue-600/20 text-blue-400 border border-blue-500/40'
                      : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>
          <Input label="Category (optional)" value={newSystem.category} onChange={(e) => setNewSystem({ ...newSystem, category: e.target.value })} placeholder="e.g. Finance, HR" />
          <div className="flex justify-end gap-2 pt-1">
            <Button variant="secondary" size="sm" onClick={() => setShowAdd(false)}>Cancel</Button>
            <Button size="sm" onClick={addSystem} disabled={!newSystem.label}>Add</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
