import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Search } from 'lucide-react'
import { customersApi } from '../api/auth'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Modal } from '../components/ui/modal'
import { formatCurrency } from '../lib/utils'

export function CustomersPage() {
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '' })
  const qc = useQueryClient()

  const { data: customers = [] } = useQuery({ queryKey: ['customers', search], queryFn: () => customersApi.list(search || undefined) })
  const save = useMutation({ mutationFn: (d: any) => customersApi.create(d), onSuccess: () => { qc.invalidateQueries({ queryKey: ['customers'] }); setModalOpen(false) } })
  const f = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, [field]: e.target.value }))

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">Customers</h1>
        <Button onClick={() => setModalOpen(true)}><Plus size={16} className="mr-1" />Add Customer</Button>
      </div>
      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-purple-500" placeholder="Search…" value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="bg-gray-50 border-b border-gray-100">
            {['Name', 'Phone', 'Email', 'Total Spent', 'Loyalty Pts'].map(h => <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>)}
          </tr></thead>
          <tbody>
            {customers.map((c: any) => (
              <tr key={c.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{c.name}</td>
                <td className="px-4 py-3 text-gray-500">{c.phone ?? '—'}</td>
                <td className="px-4 py-3 text-gray-500">{c.email ?? '—'}</td>
                <td className="px-4 py-3 font-semibold text-purple-700">{formatCurrency(Number(c.totalSpent))}</td>
                <td className="px-4 py-3">{c.loyaltyPoints}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Customer" className="max-w-sm mx-4">
        <div className="p-6 space-y-4">
          <Input label="Name *" value={form.name} onChange={f('name')} required />
          <Input label="Phone" value={form.phone} onChange={f('phone')} />
          <Input label="Email" type="email" value={form.email} onChange={f('email')} />
          <Input label="Address" value={form.address} onChange={f('address')} />
          <Button className="w-full" onClick={() => save.mutate(form)} disabled={save.isPending}>
            {save.isPending ? 'Saving…' : 'Add Customer'}
          </Button>
        </div>
      </Modal>
    </div>
  )
}
