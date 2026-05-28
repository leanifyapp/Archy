import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User, UserRole } from '@/types'

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  setUser: (user: User) => void
}

// Demo users for local development (replace with Supabase auth when configured)
const DEMO_USERS: Record<string, User & { password: string }> = {
  'admin@archy.app': { id: '1', email: 'admin@archy.app', name: 'Admin User', role: 'admin', password: 'admin123' },
  'architect@archy.app': { id: '2', email: 'architect@archy.app', name: 'Sara Lindqvist', role: 'architect', password: 'arch123' },
  'client@archy.app': { id: '3', email: 'client@archy.app', name: 'Erik Svensson', role: 'client', password: 'client123' },
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,

      login: async (email, password) => {
        // Try Supabase first if configured, else demo auth
        const demo = DEMO_USERS[email.toLowerCase()]
        if (demo && demo.password === password) {
          const { password: _, ...user } = demo
          set({ user, isAuthenticated: true })
          return
        }
        throw new Error('Invalid credentials. Use admin@archy.app / admin123 to demo.')
      },

      logout: () => set({ user: null, isAuthenticated: false }),

      setUser: (user) => set({ user, isAuthenticated: true }),
    }),
    { name: 'archy-auth' }
  )
)

export function getRoleColor(role: UserRole) {
  return {
    admin: 'text-rose-400 bg-rose-400/10',
    architect: 'text-blue-400 bg-blue-400/10',
    client: 'text-emerald-400 bg-emerald-400/10',
  }[role]
}
