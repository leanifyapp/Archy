import { useParams } from 'react-router-dom'
import { IntegrationMap } from '@/components/integration/IntegrationMap'

export function IntegrationsTab() {
  const { id } = useParams<{ id: string }>()
  if (!id) return null
  return <div className="h-[calc(100vh-180px)]"><IntegrationMap projectId={id} /></div>
}
