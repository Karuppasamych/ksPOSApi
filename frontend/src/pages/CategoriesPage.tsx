import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { categoriesApi } from '../api/auth'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Modal } from '../components/ui/modal'

export function CategoriesPage() {
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState({ name: '', imageUrl: '', sortOrder: '0' })
  const qc = useQueryClient()

  const { data: categories = [] } = useQuery({ queryKey: ['categories'], queryFn: categoriesApi.list })
  const save = useMutation({
    mutationFn: (d: any) => editing ? categoriesApi.update(editing.id, d) : categoriesApi.create(d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['categories'] }); setModalOpen(false) },
  })
  const remove = useMutation({ mutationFn: (id: string) => categoriesApi.remove(id), onSuccess: () => qc.invalidateQueries({ queryKey: ['categories'] }) })

  const openCreate = () => { setEditing(null); setForm({ name: '', imageUrl: '', sortOrder: '0' }); setModalOpen(true) }
  const openEdit = (c: any) => { setEditing(c); setForm({ name: c.name, imageUrl: c.imageUrl ?? '', sortOrder: String(c.sortOrder) }); setModalOpen(true) }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">Categories</h1>
        <Button onClick={openCreate}><Plus size={16} className="mr-1" />Add Category</Button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {categories.map((c: any) => (
          <div key={c.id} className="bg-white rounded-xl border border-gray-200 p-4 text-center hover:border-purple-300 transition-colors">
            <div className="w-12 h-12 bg-purple-100 rounded-full mx-auto mb-2 flex items-center justify-center text-xl">
              {c.imageUrl ? <img src={c.imageUrl} className="w-10 h-10 rounded-full object-cover" alt="" /> : '🏷️'}
            </div>
            <p className="text-sm font-medium text-gray-900 truncate">{c.name}</p>
            <div className="flex justify-center gap-2 mt-2">
              <button onClick={() => openEdit(c)} className="text-gray-400 hover:text-purple-600"><Pencil size={13} /></button>
              <button onClick={() => remove.mutate(c.id)} className="text-gray-400 hover:text-red-500"><Trash2 size={13} /></button>
            </div>
          </div>
        ))}
      </div>
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Category' : 'Add Category'} className="max-w-sm mx-4">
        <div className="p-6 space-y-4">
          <Input label="Name *" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
          <Input label="Image URL" value={form.imageUrl} onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))} />
          <Input label="Sort Order" type="number" value={form.sortOrder} onChange={e => setForm(f => ({ ...f, sortOrder: e.target.value }))} />
          <Button className="w-full" onClick={() => save.mutate({ name: form.name, imageUrl: form.imageUrl || undefined, sortOrder: Number(form.sortOrder) })} disabled={save.isPending}>
            {save.isPending ? 'Saving…' : 'Save'}
          </Button>
        </div>
      </Modal>
    </div>
  )
}
