import { create } from 'zustand'

export interface CartItem {
  productId: string
  name: string
  price: number
  taxRate: number
  imageUrl?: string
  quantity: number
  discount: number
}

interface CartState {
  items: CartItem[]
  customerId: string | null
  customerName: string | null
  discountAmount: number
  addItem: (product: { id: string; name: string; price: number; taxRate: number; imageUrl?: string }) => void
  removeItem: (productId: string) => void
  updateQty: (productId: string, qty: number) => void
  updateDiscount: (productId: string, discount: number) => void
  setCustomer: (id: string | null, name: string | null) => void
  setGlobalDiscount: (amount: number) => void
  clearCart: () => void
  totals: () => { subtotal: number; tax: number; discount: number; total: number }
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  customerId: null,
  customerName: null,
  discountAmount: 0,

  addItem: (product) => set((s: CartState) => {
    const existing = s.items.find((i: CartItem) => i.productId === product.id)
    if (existing) {
      return { items: s.items.map((i: CartItem) => i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i) }
    }
    return {
      items: [...s.items, {
        productId: product.id, name: product.name, price: Number(product.price),
        taxRate: Number(product.taxRate), imageUrl: product.imageUrl, quantity: 1, discount: 0,
      }],
    }
  }),

  removeItem: (productId: string) =>
    set((s: CartState) => ({ items: s.items.filter((i: CartItem) => i.productId !== productId) })),

  updateQty: (productId: string, qty: number) =>
    set((s: CartState) => ({
      items: qty <= 0
        ? s.items.filter((i: CartItem) => i.productId !== productId)
        : s.items.map((i: CartItem) => i.productId === productId ? { ...i, quantity: qty } : i),
    })),

  updateDiscount: (productId: string, discount: number) =>
    set((s: CartState) => ({
      items: s.items.map((i: CartItem) => i.productId === productId ? { ...i, discount } : i),
    })),

  setCustomer: (id: string | null, name: string | null) => set({ customerId: id, customerName: name }),
  setGlobalDiscount: (amount: number) => set({ discountAmount: amount }),
  clearCart: () => set({ items: [], customerId: null, customerName: null, discountAmount: 0 }),

  totals: () => {
    const { items, discountAmount } = get()
    let subtotal = 0
    let tax = 0
    for (const item of items) {
      const line = item.price * item.quantity - item.discount
      tax += line * item.taxRate / 100
      subtotal += line
    }
    return { subtotal, tax, discount: discountAmount, total: subtotal + tax - discountAmount }
  },
}))
