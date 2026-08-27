import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Pencil, Trash2, Search } from 'lucide-react'
import { productsApi, categoriesApi } from '../api/auth'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { Modal } from '../components/ui/modal'
import { formatCurrency } from '../lib/utils'

const emptyForm = { name: '', description: '', sku: '', price: '', costPrice: '', taxRate: '0', unit: 'pcs', categoryId: '', imageUrl: '', trackInventory: true }

export function ProductsPage() {
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState(emptyForm)
  const qc = useQueryClient()

  const { data: products = [], isLoading } = useQuery({ queryKey: ['products', null, search], queryFn: () => productsApi.list({ search: search || undefined }) })
  const { data: categories = [] } = useQuery({ queryKey: ['categories'], queryFn: categoriesApi.list })

  const save = useMutation({
    mutationFn: (data: any) => editing ? productsApi.update(editing.id, data) : productsApi.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['products'] }); setModalOpen(false) },
  })
  const remove = useMutation({ mutationFn: (id: string) => productsApi.remove(id), onSuccess: () => qc.invalidateQueries({ queryKey: ['products'] }) })

  const openCreate = () => { setEditing(null); setForm(emptyForm); setModalOpen(true) }
  const openEdit = (p: any) => { setEditing(p); setForm({ name: p.name, description: p.description ?? '', sku: p.sku ?? '', price: p.price, costPrice: p.costPrice ?? '', taxRate: p.taxRate ?? '0', unit: p.unit, categoryId: p.categoryId ?? '', imageUrl: p.imageUrl ?? '', trackInventory: p.trackInventory }); setModalOpen(true) }

  const f = (field: string) => (e: React.ChangeEvent<any>) => setForm(p => ({ ...p, [field]: e.target.value }))

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">Products</h1>
        <Button onClick={openCreate}><Plus size={16} className="mr-1" />Add Product</Button>
      </div>

      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-purple-500" placeholder="Search…" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {isLoading ? [...Array(6)].map((_, i) => <div key={i} className="bg-gray-100 rounded-xl h-44 animate-pulse" />) : products.map((p: any) => (
          <Card key={p.id} className="overflow-hidden">
            <div className="h-28 bg-gradient-to-br from-purple-100 to-purple-50 flex items-center justify-center text-3xl">
              {p.imageUrl ? <img src={p.imageUrl} className="w-full h-full object-cover" alt={p.name} /> : '🥖'}
            </div>
            <CardContent className="py-3">
              <p className="font-semibold text-gray-900 truncate">{p.name}</p>
              <p className="text-purple-700 font-bold text-sm">{formatCurrency(Number(p.price))}</p>
              {p.category && <Badge variant="purple" className="mt-1">{p.category.name}</Badge>}
              <div className="flex gap-2 mt-3">
                <Button variant="ghost" size="sm" onClick={() => openEdit(p)}><Pencil size={14} /></Button>
                <Button variant="ghost" size="sm" onClick={() => remove.mutate(p.id)}><Trash2 size={14} className="text-red-400" /></Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Product' : 'Add Product'} className="max-w-lg mx-4">
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Name *" value={form.name} onChange={f('name')} required />
            <Input label="SKU" value={form.sku} onChange={f('sku')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Price *" type="number" step="0.01" value={form.price} onChange={f('price')} required />
            <Input label="Cost Price" type="number" step="0.01" value={form.costPrice} onChange={f('costPrice')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Tax Rate (%)" type="number" step="0.01" value={form.taxRate} onChange={f('taxRate')} />
            <Input label="Unit" value={form.unit} onChange={f('unit')} />
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Category</label>
            <select value={form.categoryId} onChange={f('categoryId')} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-purple-500 focus:outline-none">
              <option value="">No category</option>
              {categories.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <Input label="Image URL" value={form.imageUrl} onChange={f('imageUrl')} placeholder="https://…" />
          <Button className="w-full" onClick={() => save.mutate({ ...form, price: Number(form.price), costPrice: form.costPrice ? Number(form.costPrice) : undefined, taxRate: Number(form.taxRate) })} disabled={save.isPending}>
            {save.isPending ? 'Saving…' : 'Save Product'}
          </Button>
        </div>
      </Modal>
    </div>
  )
}
