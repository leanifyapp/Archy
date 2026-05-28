import { useState, type FormEvent } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Box, Loader2 } from 'lucide-react'

export function Login() {
  const { isAuthenticated, login } = useAuthStore()
  const navigate = useNavigate()
  const [email, setEmail] = useState('admin@archy.app')
  const [password, setPassword] = useState('admin123')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (isAuthenticated) return <Navigate to="/dashboard" replace />

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      navigate('/dashboard')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-600/30">
            <Box size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-100">Archy</h1>
            <p className="text-xs text-slate-500">Enterprise Architecture Platform</p>
          </div>
        </div>

        {/* Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
          <h2 className="text-lg font-semibold text-slate-100 mb-6">Sign in to your workspace</h2>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              autoFocus
            />
            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />

            {error && (
              <p className="text-xs text-rose-400 bg-rose-400/10 px-3 py-2 rounded-lg border border-rose-400/20">
                {error}
              </p>
            )}

            <Button type="submit" size="lg" className="mt-2 w-full" disabled={loading}>
              {loading ? <Loader2 size={16} className="animate-spin" /> : null}
              {loading ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>

          {/* Demo credentials */}
          <div className="mt-6 pt-5 border-t border-slate-800">
            <p className="text-xs text-slate-500 mb-3 font-medium">Demo accounts</p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { email: 'admin@archy.app', password: 'admin123', role: 'Admin' },
                { email: 'architect@archy.app', password: 'arch123', role: 'Architect' },
                { email: 'client@archy.app', password: 'client123', role: 'Client' },
              ].map((demo) => (
                <button
                  key={demo.role}
                  type="button"
                  onClick={() => { setEmail(demo.email); setPassword(demo.password) }}
                  className="text-xs bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg py-2 px-3 text-slate-400 hover:text-slate-200 transition-all text-left"
                >
                  <div className="font-medium text-slate-300">{demo.role}</div>
                  <div className="text-slate-600 mt-0.5">{demo.password}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
