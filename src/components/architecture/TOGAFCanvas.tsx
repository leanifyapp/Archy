import { useCallback, useState } from 'react'
import ReactFlow, {
  Background, Controls, MiniMap, addEdge,
  useNodesState, useEdgesState, Panel,
  type Connection, type NodeTypes,
} from 'reactflow'
import 'reactflow/dist/style.css'
import { useProjectStore } from '@/store/projectStore'
import { TOGAF_LAYERS, ARCHIMATE_ELEMENTS, generateId } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { Save, Trash2 } from 'lucide-react'

// Custom TOGAF node
function TogafNode({ data }: { data: { label: string; elementType: string; layerColor: string; icon: string } }) {
  return (
    <div
      className="rounded-lg border-2 px-3 py-2 min-w-[130px] shadow-lg cursor-grab bg-slate-900/90 backdrop-blur-sm"
      style={{ borderColor: data.layerColor }}
    >
      <div className="flex items-center gap-1.5">
        <span className="text-sm">{data.icon}</span>
        <div>
          <div className="text-[10px] font-semibold" style={{ color: data.layerColor }}>
            {data.elementType}
          </div>
          <div className="text-xs text-slate-200 font-medium leading-tight mt-0.5">{data.label}</div>
        </div>
      </div>
    </div>
  )
}

const nodeTypes: NodeTypes = { togafNode: TogafNode }

const LAYER_HEIGHTS: Record<string, number> = {
  business: 0,
  application: 220,
  data: 440,
  technology: 660,
}

interface Props {
  projectId: string
}

export function TOGAFCanvas({ projectId }: Props) {
  const { projects, updateArchitecture } = useProjectStore()
  const project = projects.find((p) => p.id === projectId)!
  const [nodes, setNodes, onNodesChange] = useNodesState(project.architecture.nodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(project.architecture.edges)
  const [saved, setSaved] = useState(false)
  const [selectedLayer, setSelectedLayer] = useState<keyof typeof ARCHIMATE_ELEMENTS>('business')

  const onConnect = useCallback(
    (connection: Connection) => setEdges((eds) => addEdge({ ...connection, animated: true, style: { stroke: '#475569' } }, eds)),
    [setEdges]
  )

  function addElement(layerId: string, type: string, label: string, icon: string) {
    const layer = TOGAF_LAYERS.find((l) => l.id === layerId)!
    const y = LAYER_HEIGHTS[layerId] + 80 + Math.random() * 80
    const x = 100 + (nodes.filter((n) => n.data?.layer === layerId).length * 160)
    const newNode = {
      id: generateId(),
      type: 'togafNode',
      position: { x, y },
      data: {
        label: label || type,
        elementType: type,
        layerColor: layer.color,
        layer: layerId,
        icon,
      },
    }
    setNodes((nds) => [...nds, newNode])
  }

  function save() {
    updateArchitecture(projectId, nodes, edges)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  function clearAll() {
    if (confirm('Clear all elements from the canvas?')) {
      setNodes([])
      setEdges([])
    }
  }

  return (
    <div className="flex h-full">
      {/* Left palette */}
      <div className="w-56 shrink-0 bg-slate-950 border-r border-slate-800 overflow-y-auto">
        <div className="p-3">
          <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-3">ArchiMate Palette</p>

          {/* Layer selector */}
          <div className="flex flex-col gap-1 mb-4">
            {TOGAF_LAYERS.map((layer) => (
              <button
                key={layer.id}
                onClick={() => setSelectedLayer(layer.id as keyof typeof ARCHIMATE_ELEMENTS)}
                className="text-left px-2 py-1.5 rounded text-xs transition-all"
                style={{
                  backgroundColor: selectedLayer === layer.id ? layer.bg : 'transparent',
                  color: selectedLayer === layer.id ? layer.color : '#64748b',
                  borderLeft: selectedLayer === layer.id ? `2px solid ${layer.color}` : '2px solid transparent',
                }}
              >
                {layer.label}
              </button>
            ))}
          </div>

          {/* Elements for selected layer */}
          <p className="text-[10px] text-slate-600 mb-2">Click to add to canvas</p>
          <div className="flex flex-col gap-1">
            {(ARCHIMATE_ELEMENTS[selectedLayer] as readonly { type: string; label: string; icon: string }[]).map((el) => {
              return (
                <button
                  key={el.type}
                  onClick={() => addElement(selectedLayer, el.label, el.label, el.icon)}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-left hover:bg-slate-800 transition-all text-xs text-slate-400 hover:text-slate-200"
                >
                  <span className="w-5 text-center">{el.icon}</span>
                  <span className="leading-tight">{el.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1 relative">
        {/* Layer swimlane backgrounds */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
          {TOGAF_LAYERS.map((layer, i) => (
            <div
              key={layer.id}
              className="absolute left-0 right-0"
              style={{
                top: `${i * 25}%`,
                height: '25%',
                backgroundColor: layer.bg,
                borderBottom: i < 3 ? '1px solid rgba(71,85,105,0.3)' : '',
              }}
            >
              <span
                className="absolute top-2 left-3 text-[10px] font-bold uppercase tracking-widest opacity-40"
                style={{ color: layer.color }}
              >
                {layer.label}
              </span>
            </div>
          ))}
        </div>

        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
          deleteKeyCode="Delete"
          style={{ background: 'transparent' }}
        >
          <Background color="#1e293b" gap={20} />
          <Controls />
          <MiniMap nodeStrokeWidth={3} nodeColor={(n) => n.data?.layerColor ?? '#475569'} />
          <Panel position="top-right" className="flex gap-2">
            <Button size="sm" variant="secondary" onClick={clearAll}>
              <Trash2 size={13} /> Clear
            </Button>
            <Button size="sm" onClick={save}>
              <Save size={13} /> {saved ? 'Saved ✓' : 'Save'}
            </Button>
          </Panel>
          <Panel position="top-left" className="ml-2 mt-2">
            <div className="flex gap-3">
              {TOGAF_LAYERS.map((l) => (
                <div key={l.id} className="flex items-center gap-1.5 text-[10px]" style={{ color: l.color }}>
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: l.color }} />
                  {l.label.split(' ')[0]}
                </div>
              ))}
            </div>
          </Panel>
        </ReactFlow>
      </div>
    </div>
  )
}
