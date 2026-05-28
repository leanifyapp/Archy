import { useParams } from 'react-router-dom'
import { GapAnalysis } from '@/components/gap/GapAnalysis'

export function GapsTab() {
  const { id } = useParams<{ id: string }>()
  if (!id) return null
  return <GapAnalysis projectId={id} />
}
