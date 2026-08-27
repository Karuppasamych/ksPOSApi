import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authApi } from '../api/auth'
import { useAuthStore } from '../store/authStore'
import { Input } from '../components/ui/input'
import { Button } from '../components/ui/button'

export function LoginPage() {
  const navigate = useNavigate()
  const setAuth = useAuthStore(s => s.setAuth)
  const [form, setForm] = useState({ email: '', password: '', tenantSlug: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const res = await authApi.login(form.email, form.password, form.tenantSlug)
      setAuth(res.access_token, res.user)
      navigate('/pos')
    } catch (err: any) {
      setError(typeof err === 'string' ? err : 'Login failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-maroon-600 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <div className="text-center mb-8">
            <div className="text-4xl mb-3">🥐</div>
            <h1 className="text-2xl font-bold text-gray-900">ksPOS Bakery</h1>
            <p className="text-gray-500 text-sm mt-1">Sign in to your store</p>
          </div>

          {error && <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg px-4 py-3 text-sm mb-4">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Store Slug" id="slug" placeholder="my-bakery" value={form.tenantSlug}
              onChange={e => setForm(f => ({ ...f, tenantSlug: e.target.value }))} required />
            <Input label="Email" id="email" type="email" placeholder="admin@bakery.com" value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
            <Input label="Password" id="pass" type="password" placeholder="••••••••" value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required />
            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign In'}
            </Button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            New store?{' '}
            <a href="/register" className="text-purple-700 font-medium hover:underline">Register here</a>
          </p>
        </div>
      </div>
    </div>
  )
}
