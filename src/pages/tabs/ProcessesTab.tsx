import { useParams } from 'react-router-dom'
import { ProcessCanvas } from '@/components/process/ProcessCanvas'
import { useState } from 'react'

export function ProcessesTab() {
  const { id } = useParams<{ id: string }>()
  const [view, setView] = useState<'asIs' | 'toBe' | 'split'>('split')

  if (!id) return null

  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
      {/* View toggle */}
      <div className="flex items-center gap-2 px-4 py-2 border-b border-slate-800 bg-slate-950">
        {(['asIs', 'split', 'toBe'] as const).map((v) => (
          <button
            key={v}
            onClick={() => setView(v)}
            className={`px-3 py-1 rounded text-xs font-medium transition-all ${
              view === v ? 'bg-slate-700 text-slate-100' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            {v === 'asIs' ? 'AS-IS Only' : v === 'toBe' ? 'TO-BE Only' : 'Side by Side'}
          </button>
        ))}
      </div>

      <div className="flex flex-1 overflow-hidden">
        {(view === 'asIs' || view === 'split') && (
          <div className={`${view === 'split' ? 'w-1/2 border-r border-slate-800' : 'w-full'} h-full`}>
            <div className="px-4 py-2 bg-amber-500/10 border-b border-amber-500/20">
              <span className="text-xs font-semibold text-amber-400 uppercase tracking-wide">AS-IS — Current State</span>
            </div>
            <div className="h-[calc(100%-36px)]">
              <ProcessCanvas projectId={id} mode="asIs" />
            </div>
          </div>
        )}
        {(view === 'toBe' || view === 'split') && (
          <div className={`${view === 'split' ? 'w-1/2' : 'w-full'} h-full`}>
            <div className="px-4 py-2 bg-emerald-500/10 border-b border-emerald-500/20">
              <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wide">TO-BE — Future State</span>
            </div>
            <div className="h-[calc(100%-36px)]">
              <ProcessCanvas projectId={id} mode="toBe" />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
