import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authApi } from '../api/auth'
import { useAuthStore } from '../store/authStore'
import { Input } from '../components/ui/input'
import { Button } from '../components/ui/button'

export function RegisterPage() {
  const navigate = useNavigate()
  const setAuth = useAuthStore(s => s.setAuth)
  const [form, setForm] = useState({ tenantName: '', tenantSlug: '', name: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const f = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, [field]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setError('')
    try {
      const res = await authApi.register(form)
      setAuth(res.access_token, res.user)
      navigate('/pos')
    } catch (err: any) { setError(typeof err === 'string' ? err : 'Registration failed') }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-maroon-600 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <div className="text-center mb-8">
            <div className="text-4xl mb-3">🥐</div>
            <h1 className="text-2xl font-bold text-gray-900">Start Your Store</h1>
            <p className="text-gray-500 text-sm mt-1">Create your ksPOS bakery account</p>
          </div>

          {error && <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg px-4 py-3 text-sm mb-4">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Bakery Name" id="tname" placeholder="Sweet Crust Bakery" value={form.tenantName} onChange={f('tenantName')} required />
            <Input label="Store Slug (URL)" id="slug" placeholder="sweet-crust" value={form.tenantSlug} onChange={f('tenantSlug')} required />
            <Input label="Your Name" id="name" placeholder="John Baker" value={form.name} onChange={f('name')} required />
            <Input label="Email" id="email" type="email" placeholder="john@bakery.com" value={form.email} onChange={f('email')} required />
            <Input label="Password" id="pass" type="password" placeholder="Min 8 characters" value={form.password} onChange={f('password')} required />
            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? 'Creating…' : 'Create Store'}
            </Button>
          </form>
          <p className="text-center text-sm text-gray-500 mt-6">Already have a store?{' '}
            <a href="/login" className="text-purple-700 font-medium hover:underline">Sign in</a>
          </p>
        </div>
      </div>
    </div>
  )
}
