import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ordersApi } from '../api/auth'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Modal } from '../components/ui/modal'
import { formatCurrency, formatDate } from '../lib/utils'

const statusVariant: any = { COMPLETED: 'success', REFUNDED: 'destructive', CANCELLED: 'warning', PENDING: 'default' }

export function OrdersPage() {
  const [selectedOrder, setSelectedOrder] = useState<any>(null)
  const qc = useQueryClient()
  const { data: orders = [], isLoading } = useQuery({ queryKey: ['orders'], queryFn: () => ordersApi.list() })
  const refund = useMutation({ mutationFn: (id: string) => ordersApi.refund(id, 'Customer request'), onSuccess: () => { qc.invalidateQueries({ queryKey: ['orders'] }); setSelectedOrder(null) } })

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-xl font-bold text-gray-900">Order History</h1>
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="bg-gray-50 border-b border-gray-100 text-left">
            {['Order #', 'Date', 'Customer', 'Items', 'Payment', 'Total', 'Status', ''].map(h => <th key={h} className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>)}
          </tr></thead>
          <tbody>
            {isLoading ? <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-400">Loading…</td></tr> :
            orders.map((o: any) => (
              <tr key={o.id} className="border-b border-gray-50 hover:bg-gray-50 cursor-pointer" onClick={() => setSelectedOrder(o)}>
                <td className="px-4 py-3 font-mono text-purple-700 font-medium">{o.orderNumber}</td>
                <td className="px-4 py-3 text-gray-500">{formatDate(o.createdAt)}</td>
                <td className="px-4 py-3">{o.customer?.name ?? 'Walk-in'}</td>
                <td className="px-4 py-3">{o.items?.length ?? 0} items</td>
                <td className="px-4 py-3"><Badge>{o.paymentMethod}</Badge></td>
                <td className="px-4 py-3 font-semibold">{formatCurrency(Number(o.total))}</td>
                <td className="px-4 py-3"><Badge variant={statusVariant[o.status]}>{o.status}</Badge></td>
                <td className="px-4 py-3 text-right">
                  {!o.isRefunded && o.status === 'COMPLETED' && (
                    <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); if (confirm('Refund this order?')) refund.mutate(o.id) }}>Refund</Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={!!selectedOrder} onClose={() => setSelectedOrder(null)} title={`Order ${selectedOrder?.orderNumber}`} className="max-w-lg mx-4">
        {selectedOrder && (
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><p className="text-gray-500">Date</p><p className="font-medium">{formatDate(selectedOrder.createdAt)}</p></div>
              <div><p className="text-gray-500">Customer</p><p className="font-medium">{selectedOrder.customer?.name ?? 'Walk-in'}</p></div>
              <div><p className="text-gray-500">Payment</p><p className="font-medium">{selectedOrder.paymentMethod}</p></div>
              <div><p className="text-gray-500">Status</p><Badge variant={statusVariant[selectedOrder.status]}>{selectedOrder.status}</Badge></div>
            </div>
            <table className="w-full text-sm border-t pt-3">
              <thead><tr className="text-gray-500 text-xs"><th className="text-left py-1">Item</th><th className="text-right py-1">Qty</th><th className="text-right py-1">Price</th><th className="text-right py-1">Total</th></tr></thead>
              <tbody>
                {selectedOrder.items?.map((item: any) => (
                  <tr key={item.id} className="border-t border-gray-50">
                    <td className="py-2">{item.productName}</td>
                    <td className="py-2 text-right">{item.quantity}</td>
                    <td className="py-2 text-right">{formatCurrency(Number(item.unitPrice))}</td>
                    <td className="py-2 text-right font-medium">{formatCurrency(Number(item.total))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="border-t pt-3 space-y-1 text-sm">
              <div className="flex justify-between text-gray-500"><span>Subtotal</span><span>{formatCurrency(Number(selectedOrder.subtotal))}</span></div>
              <div className="flex justify-between text-gray-500"><span>Tax</span><span>{formatCurrency(Number(selectedOrder.taxAmount))}</span></div>
              <div className="flex justify-between font-bold text-gray-900 text-base"><span>Total</span><span className="text-purple-700">{formatCurrency(Number(selectedOrder.total))}</span></div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
