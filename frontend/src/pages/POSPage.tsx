import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Search, Plus, Minus, Trash2, ShoppingCart, ChevronRight, User, Tag } from 'lucide-react'
import { categoriesApi, productsApi, ordersApi, customersApi } from '../api/auth'
import { useCartStore } from '../store/cartStore'
import { useAuthStore } from '../store/authStore'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Badge } from '../components/ui/badge'
import { Modal } from '../components/ui/modal'
import { formatCurrency } from '../lib/utils'

export function POSPage() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [showPayment, setShowPayment] = useState(false)
  const [showCustomer, setShowCustomer] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState('CASH')
  const [amountPaid, setAmountPaid] = useState('')
  const [orderSuccess, setOrderSuccess] = useState<any>(null)
  const [mobileView, setMobileView] = useState<'products' | 'cart'>('products')

  const { currentBranch } = useAuthStore()
  const cart = useCartStore()
  const qc = useQueryClient()

  const { data: categories = [] } = useQuery({ queryKey: ['categories'], queryFn: categoriesApi.list })
  const { data: products = [], isLoading } = useQuery({
    queryKey: ['products', selectedCategory, search],
    queryFn: () => productsApi.list({ categoryId: selectedCategory ?? undefined, search: search || undefined }),
  })
  const { data: customers = [] } = useQuery({ queryKey: ['customers'], queryFn: () => customersApi.list() })

  const placeOrder = useMutation({
    mutationFn: (data: any) => ordersApi.create(data),
    onSuccess: (order) => {
      setOrderSuccess(order)
      cart.clearCart()
      setShowPayment(false)
      qc.invalidateQueries({ queryKey: ['orders'] })
    },
  })

  const totals = cart.totals()
  const change = Number(amountPaid) - totals.total

  const handlePay = () => {
    if (!currentBranch?.id) { alert('Please select a branch first'); return }
    placeOrder.mutate({
      branchId: currentBranch.id,
      customerId: cart.customerId ?? undefined,
      items: cart.items.map(i => ({ productId: i.productId, quantity: i.quantity, discount: i.discount })),
      paymentMethod,
      amountPaid: Number(amountPaid),
      discountAmount: cart.discountAmount,
    })
  }

  return (
    <div className="flex h-full">
      {/* Products Panel */}
      <div className={`flex-1 flex flex-col overflow-hidden ${mobileView === 'cart' ? 'hidden md:flex' : 'flex'}`}>
        {/* Top bar */}
        <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-purple-500" placeholder="Search products…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button onClick={() => setShowCustomer(true)} className="flex items-center gap-2 px-3 py-2 text-sm rounded-lg border border-gray-200 hover:bg-gray-50">
            <User size={15} />
            <span className="hidden md:inline">{cart.customerName ?? 'Walk-in'}</span>
          </button>
        </div>

        {/* Categories */}
        <div className="bg-white border-b border-gray-100 px-4 py-2 flex gap-2 overflow-x-auto">
          <button onClick={() => setSelectedCategory(null)} className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${!selectedCategory ? 'bg-purple-700 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>All</button>
          {categories.map((c: any) => (
            <button key={c.id} onClick={() => setSelectedCategory(c.id === selectedCategory ? null : c.id)}
              className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${selectedCategory === c.id ? 'bg-purple-700 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {c.name}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {[...Array(8)].map((_, i) => <div key={i} className="bg-gray-100 rounded-xl h-36 animate-pulse" />)}
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-gray-400">
              <Package size={40} className="mb-3 opacity-30" />
              <p className="text-sm">No products found</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {products.map((p: any) => (
                <button key={p.id} onClick={() => cart.addItem(p)}
                  className="bg-white rounded-xl border border-gray-200 p-3 text-left hover:border-purple-400 hover:shadow-md transition-all active:scale-95">
                  {p.imageUrl ? (
                    <img src={p.imageUrl} alt={p.name} className="w-full h-20 object-cover rounded-lg mb-2" />
                  ) : (
                    <div className="w-full h-20 bg-gradient-to-br from-purple-100 to-purple-50 rounded-lg mb-2 flex items-center justify-center text-2xl">🥖</div>
                  )}
                  <p className="text-sm font-medium text-gray-900 truncate">{p.name}</p>
                  <p className="text-purple-700 font-bold text-sm mt-0.5">{formatCurrency(Number(p.price))}</p>
                  {p.category && <Badge variant="purple" className="mt-1">{p.category.name}</Badge>}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Cart Panel */}
      <div className={`w-full md:w-96 bg-white border-l border-gray-200 flex flex-col ${mobileView === 'products' ? 'hidden md:flex' : 'flex'}`}>
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900 flex items-center gap-2"><ShoppingCart size={18} /> Cart</h2>
          {cart.items.length > 0 && <button onClick={cart.clearCart} className="text-xs text-red-500 hover:text-red-600">Clear</button>}
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
          {cart.items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-gray-300">
              <ShoppingCart size={40} className="mb-2 opacity-50" />
              <p className="text-sm">Cart is empty</p>
            </div>
          ) : (
            cart.items.map(item => (
              <div key={item.productId} className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                  <p className="text-xs text-gray-500">{formatCurrency(item.price)} each</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button onClick={() => cart.updateQty(item.productId, item.quantity - 1)} className="w-7 h-7 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center"><Minus size={12} /></button>
                  <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                  <button onClick={() => cart.updateQty(item.productId, item.quantity + 1)} className="w-7 h-7 rounded-full bg-purple-100 hover:bg-purple-200 flex items-center justify-center text-purple-700"><Plus size={12} /></button>
                </div>
                <div className="text-sm font-semibold text-gray-900 min-w-[60px] text-right">{formatCurrency(item.price * item.quantity - item.discount)}</div>
                <button onClick={() => cart.removeItem(item.productId)} className="text-gray-300 hover:text-red-500"><Trash2 size={14} /></button>
              </div>
            ))
          )}
        </div>

        {/* Totals */}
        {cart.items.length > 0 && (
          <div className="border-t border-gray-100 px-4 py-3 space-y-1.5">
            <div className="flex justify-between text-sm text-gray-600"><span>Subtotal</span><span>{formatCurrency(totals.subtotal)}</span></div>
            <div className="flex justify-between text-sm text-gray-600"><span>Tax</span><span>{formatCurrency(totals.tax)}</span></div>
            {totals.discount > 0 && <div className="flex justify-between text-sm text-green-600"><span>Discount</span><span>-{formatCurrency(totals.discount)}</span></div>}
            <div className="flex justify-between font-bold text-gray-900 text-base pt-1 border-t border-gray-100"><span>Total</span><span className="text-purple-700">{formatCurrency(totals.total)}</span></div>
            <Button className="w-full mt-2" size="lg" onClick={() => setShowPayment(true)}>
              Pay {formatCurrency(totals.total)} <ChevronRight size={16} className="ml-1" />
            </Button>
          </div>
        )}
      </div>

      {/* Mobile cart toggle */}
      {cart.items.length > 0 && (
        <button onClick={() => setMobileView(v => v === 'products' ? 'cart' : 'products')}
          className="md:hidden fixed bottom-4 right-4 bg-purple-700 text-white rounded-full px-5 py-3 shadow-lg flex items-center gap-2 z-40">
          <ShoppingCart size={18} />
          <span className="font-semibold">{cart.items.reduce((s, i) => s + i.quantity, 0)} · {formatCurrency(totals.total)}</span>
        </button>
      )}

      {/* Payment Modal */}
      <Modal open={showPayment} onClose={() => setShowPayment(false)} title="Complete Payment" className="max-w-sm mx-4">
        <div className="p-6 space-y-4">
          <div className="bg-purple-50 rounded-xl p-4 text-center">
            <p className="text-sm text-gray-500">Total Amount</p>
            <p className="text-3xl font-bold text-purple-700">{formatCurrency(totals.total)}</p>
            {cart.customerName && <p className="text-sm text-gray-500 mt-1">{cart.customerName}</p>}
          </div>

          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Payment Method</p>
            <div className="grid grid-cols-3 gap-2">
              {['CASH', 'CARD', 'UPI'].map(m => (
                <button key={m} onClick={() => setPaymentMethod(m)}
                  className={`py-2 rounded-lg text-sm font-medium transition-colors ${paymentMethod === m ? 'bg-purple-700 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                  {m}
                </button>
              ))}
            </div>
          </div>

          <Input label="Amount Received" type="number" step="0.01" value={amountPaid} onChange={e => setAmountPaid(e.target.value)} placeholder={totals.total.toFixed(2)} />

          {amountPaid && change >= 0 && (
            <div className="bg-green-50 rounded-lg p-3 flex justify-between items-center">
              <span className="text-sm text-green-700">Change</span>
              <span className="font-bold text-green-700">{formatCurrency(change)}</span>
            </div>
          )}

          <Button className="w-full" size="lg" onClick={handlePay} disabled={placeOrder.isPending || (paymentMethod === 'CASH' && Number(amountPaid) < totals.total)}>
            {placeOrder.isPending ? 'Processing…' : 'Complete Sale'}
          </Button>
        </div>
      </Modal>

      {/* Success Modal */}
      <Modal open={!!orderSuccess} onClose={() => setOrderSuccess(null)} title="Order Complete 🎉" className="max-w-sm mx-4">
        <div className="p-6 space-y-4 text-center">
          <div className="text-5xl">✅</div>
          <div>
            <p className="font-bold text-gray-900">#{orderSuccess?.orderNumber}</p>
            <p className="text-2xl font-bold text-purple-700 mt-1">{formatCurrency(Number(orderSuccess?.total))}</p>
          </div>
          {Number(orderSuccess?.changeAmount) > 0 && (
            <div className="bg-green-50 rounded-lg p-3"><p className="text-green-700">Change: <strong>{formatCurrency(Number(orderSuccess?.changeAmount))}</strong></p></div>
          )}
          <Button className="w-full" onClick={() => { setOrderSuccess(null); setMobileView('products') }}>New Order</Button>
        </div>
      </Modal>

      {/* Customer Selector Modal */}
      <Modal open={showCustomer} onClose={() => setShowCustomer(false)} title="Select Customer" className="max-w-sm mx-4">
        <div className="p-4 space-y-2 max-h-80 overflow-y-auto">
          <button onClick={() => { cart.setCustomer(null, null); setShowCustomer(false) }}
            className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-gray-50 text-sm">
            Walk-in Customer
          </button>
          {customers.map((c: any) => (
            <button key={c.id} onClick={() => { cart.setCustomer(c.id, c.name); setShowCustomer(false) }}
              className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-purple-50 text-sm flex justify-between">
              <span>{c.name}</span>
              <span className="text-gray-400">{c.phone}</span>
            </button>
          ))}
        </div>
      </Modal>
    </div>
  )
}

// Fix missing import
function Package({ size, className }: { size: number; className?: string }) {
  return <svg width={size} height={size} className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 10V11" /></svg>
}
