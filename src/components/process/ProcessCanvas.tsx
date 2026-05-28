import { useCallback, useState } from 'react'
import ReactFlow, {
  Background, Controls, addEdge, useNodesState, useEdgesState, Panel,
  MarkerType, type Connection, type NodeTypes,
} from 'reactflow'
import 'reactflow/dist/style.css'
import { useProjectStore } from '@/store/projectStore'
import { Button } from '@/components/ui/Button'
import { generateId } from '@/lib/utils'
import { Save } from 'lucide-react'

type ProcessMode = 'asIs' | 'toBe'

function ProcessStepNode({ data }: { data: { label: string; type: string; color: string } }) {
  const shapes: Record<string, string> = {
    start: 'rounded-full w-12 h-12 flex items-center justify-center text-xs font-bold',
    end: 'rounded-full w-12 h-12 flex items-center justify-center text-xs font-bold border-4',
    process: 'rounded-lg px-4 py-3 min-w-[130px] text-center',
    decision: 'rotate-45 w-16 h-16 flex items-center justify-center',
    subprocess: 'rounded-lg px-4 py-3 min-w-[130px] text-center border-b-4',
    system: 'rounded-md px-4 py-3 min-w-[130px] text-center border border-dashed',
  }

  if (data.type === 'decision') {
    return (
      <div className="relative w-20 h-20 flex items-center justify-center">
        <div
          className="absolute inset-0 rotate-45 rounded-sm border-2"
          style={{ borderColor: data.color, backgroundColor: `${data.color}22` }}
        />
        <span className="relative text-[10px] font-medium text-center px-1 z-10 text-slate-200">
          {data.label}
        </span>
      </div>
    )
  }

  return (
    <div
      className={`border-2 text-xs font-medium cursor-grab shadow-md ${shapes[data.type] ?? shapes.process}`}
      style={{ borderColor: data.color, backgroundColor: `${data.color}22`, color: '#e2e8f0' }}
    >
      {data.label}
    </div>
  )
}

const nodeTypes: NodeTypes = { processNode: ProcessStepNode }

const PROCESS_ELEMENTS = [
  { type: 'start', label: 'Start', color: '#10b981' },
  { type: 'end', label: 'End', color: '#f43f5e' },
  { type: 'process', label: 'Process Step', color: '#3b82f6' },
  { type: 'decision', label: 'Decision', color: '#f59e0b' },
  { type: 'subprocess', label: 'Sub-process', color: '#8b5cf6' },
  { type: 'system', label: 'System/Actor', color: '#64748b' },
]

const SWIMLANES = ['Management', 'Finance', 'IT', 'External']

interface Props {
  projectId: string
  mode: ProcessMode
}

export function ProcessCanvas({ projectId, mode }: Props) {
  const { projects, updateAsIsProcess, updateToBeProcess } = useProjectStore()
  const project = projects.find((p) => p.id === projectId)!
  const source = mode === 'asIs' ? project.asIsProcess : project.toBeProcess
  const [nodes, setNodes, onNodesChange] = useNodesState(source.nodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(source.edges)
  const [saved, setSaved] = useState(false)

  const onConnect = useCallback(
    (connection: Connection) =>
      setEdges((eds) =>
        addEdge(
          {
            ...connection,
            markerEnd: { type: MarkerType.ArrowClosed, color: '#475569' },
            style: { stroke: '#475569' },
          },
          eds
        )
      ),
    [setEdges]
  )

  function addNode(type: string, label: string, color: string) {
    const count = nodes.length
    setNodes((nds) => [
      ...nds,
      {
        id: generateId(),
        type: 'processNode',
        position: { x: 100 + (count % 5) * 180, y: 80 + Math.floor(count / 5) * 140 },
        data: { label, type, color },
      },
    ])
  }

  function save() {
    if (mode === 'asIs') updateAsIsProcess(projectId, nodes, edges)
    else updateToBeProcess(projectId, nodes, edges)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const accentColor = mode === 'asIs' ? '#f59e0b' : '#10b981'
  const label = mode === 'asIs' ? 'AS-IS Process' : 'TO-BE Process'

  return (
    <div className="flex h-full">
      {/* Palette */}
      <div className="w-44 shrink-0 bg-slate-950 border-r border-slate-800 overflow-y-auto p-3">
        <div
          className="text-[10px] font-bold uppercase tracking-wider mb-3 px-1"
          style={{ color: accentColor }}
        >
          {label}
        </div>
        <p className="text-[10px] text-slate-600 mb-2">Shapes</p>
        <div className="flex flex-col gap-1">
          {PROCESS_ELEMENTS.map((el) => (
            <button
              key={el.type}
              onClick={() => addNode(el.type, el.label, el.color)}
              className="flex items-center gap-2 px-2 py-1.5 rounded text-left hover:bg-slate-800 text-xs text-slate-400 hover:text-slate-200 transition-all"
            >
              <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: el.color }} />
              {el.label}
            </button>
          ))}
        </div>

        <p className="text-[10px] text-slate-600 mt-4 mb-2">Swim Lanes</p>
        {SWIMLANES.map((lane) => (
          <button
            key={lane}
            onClick={() =>
              addNode('system', lane, '#334155')
            }
            className="flex items-center gap-2 px-2 py-1.5 rounded text-left hover:bg-slate-800 text-xs text-slate-400 hover:text-slate-200 transition-all w-full"
          >
            <div className="w-3 h-0.5 bg-slate-600" />
            {lane}
          </button>
        ))}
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
          <Panel position="top-right" className="flex gap-2">
            <Button size="sm" onClick={save}>
              <Save size={13} /> {saved ? 'Saved ✓' : 'Save'}
            </Button>
          </Panel>
        </ReactFlow>
      </div>
    </div>
  )
}
