import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ShoppingCart, Package, Tag, Users, BarChart2, Settings, ChevronLeft, ChevronRight, LogOut, CreditCard, Truck, BookOpen, Warehouse, DollarSign } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { cn } from '../../lib/utils'

const navItems = [
  { to: '/pos', label: 'POS', icon: ShoppingCart },
  { to: '/orders', label: 'Orders', icon: CreditCard },
  { to: '/products', label: 'Products', icon: Package },
  { to: '/categories', label: 'Categories', icon: Tag },
  { to: '/inventory', label: 'Inventory', icon: Warehouse },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/suppliers', label: 'Suppliers', icon: Truck },
  { to: '/purchases', label: 'Purchases', icon: DollarSign },
  { to: '/recipes', label: 'Recipes', icon: BookOpen },
  { to: '/reports', label: 'Reports', icon: BarChart2 },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()
  const { user, currentBranch, logout } = useAuthStore()

  return (
    <aside className={cn('h-screen bg-gradient-to-b from-purple-900 to-purple-800 text-white flex flex-col transition-all duration-200 sticky top-0', collapsed ? 'w-16' : 'w-64')}>
      {/* Logo */}
      <div className="px-4 py-5 flex items-center gap-3 border-b border-purple-700">
        <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0 text-white font-bold text-sm">🥐</div>
        {!collapsed && (
          <div className="overflow-hidden">
            <p className="font-bold text-sm truncate">{user?.name ?? 'ksPos'}</p>
            <p className="text-xs text-purple-300 truncate">{currentBranch?.name ?? 'Select Branch'}</p>
          </div>
        )}
        <button onClick={() => setCollapsed(c => !c)} className="ml-auto p-1 hover:bg-purple-700 rounded">
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 space-y-0.5 px-2">
        {navItems.map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to} className={cn(
            'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
            location.pathname.startsWith(to) ? 'bg-white/20 text-white' : 'text-purple-200 hover:bg-white/10 hover:text-white'
          )}>
            <Icon size={18} className="flex-shrink-0" />
            {!collapsed && <span>{label}</span>}
          </Link>
        ))}
      </nav>

      <button onClick={logout} className="m-3 flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-purple-200 hover:bg-white/10 hover:text-white transition-colors">
        <LogOut size={18} className="flex-shrink-0" />
        {!collapsed && <span>Logout</span>}
      </button>
    </aside>
  )
}
