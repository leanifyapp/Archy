import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import { Login } from '@/pages/Login'
import { Dashboard } from '@/pages/Dashboard'
import { Projects } from '@/pages/Projects'
import { ProjectDetail } from '@/pages/ProjectDetail'
import { ArchitectureTab } from '@/pages/tabs/ArchitectureTab'
import { ProcessesTab } from '@/pages/tabs/ProcessesTab'
import { GapsTab } from '@/pages/tabs/GapsTab'
import { IntegrationsTab } from '@/pages/tabs/IntegrationsTab'
import { InformationTab } from '@/pages/tabs/InformationTab'
import { RequirementsTab } from '@/pages/tabs/RequirementsTab'
import { RFPTab } from '@/pages/tabs/RFPTab'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="projects" element={<Projects />} />
          <Route path="projects/:id" element={<ProjectDetail />}>
            <Route index element={<Navigate to="architecture" replace />} />
            <Route path="architecture" element={<ArchitectureTab />} />
            <Route path="processes" element={<ProcessesTab />} />
            <Route path="gaps" element={<GapsTab />} />
            <Route path="integrations" element={<IntegrationsTab />} />
            <Route path="information" element={<InformationTab />} />
            <Route path="requirements" element={<RequirementsTab />} />
            <Route path="rfp" element={<RFPTab />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
