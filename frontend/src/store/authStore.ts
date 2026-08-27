import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface AuthState {
  token: string | null
  user: any | null
  currentBranch: any | null
  setAuth: (token: string, user: any) => void
  setCurrentBranch: (branch: any) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null, user: null, currentBranch: null,
      setAuth: (token, user) => { localStorage.setItem('token', token); set({ token, user }) },
      setCurrentBranch: (branch) => set({ currentBranch: branch }),
      logout: () => { localStorage.removeItem('token'); set({ token: null, user: null, currentBranch: null }) },
    }),
    { name: 'kspos-auth', partialize: (s) => ({ token: s.token, user: s.user, currentBranch: s.currentBranch }) }
  )
)
