import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { reportsApi } from '../api/auth'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { formatCurrency } from '../lib/utils'

export function ReportsPage() {
  const { data: summary } = useQuery({ queryKey: ['reports', 'summary'], queryFn: () => reportsApi.salesSummary() })
  const { data: topProducts = [] } = useQuery({ queryKey: ['reports', 'top-products'], queryFn: () => reportsApi.topProducts() })
  const { data: dailySales = [] } = useQuery({ queryKey: ['reports', 'daily'], queryFn: () => reportsApi.dailySales() })

  const maxDaily = Math.max(...dailySales.map((d: any) => Number(d.total)), 1)

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-xl font-bold text-gray-900">Reports</h1>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Revenue', value: formatCurrency(Number(summary?._sum?.total ?? 0)), icon: '💰' },
          { label: 'Total Orders', value: summary?._count ?? 0, icon: '🧾' },
          { label: 'Tax Collected', value: formatCurrency(Number(summary?._sum?.taxAmount ?? 0)), icon: '📊' },
          { label: 'Discounts Given', value: formatCurrency(Number(summary?._sum?.discountAmount ?? 0)), icon: '🏷️' },
        ].map(card => (
          <Card key={card.label}>
            <CardContent className="py-4">
              <p className="text-2xl mb-1">{card.icon}</p>
              <p className="text-xl font-bold text-gray-900">{card.value}</p>
              <p className="text-xs text-gray-500">{card.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Sales Chart */}
        <Card>
          <CardHeader><CardTitle>Daily Sales (Last 30 days)</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-end gap-1 h-32">
              {dailySales.slice(-30).map((d: any) => (
                <div key={d.date} className="flex-1 flex flex-col items-center gap-0.5 group">
                  <div className="w-full bg-purple-600 rounded-t hover:bg-purple-500 transition-colors"
                    style={{ height: `${(Number(d.total) / maxDaily) * 100}%` }}
                    title={`${d.date}: ${formatCurrency(Number(d.total))}`} />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Products */}
        <Card>
          <CardHeader><CardTitle>Top Products</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2">
              {topProducts.slice(0, 8).map((p: any, i: number) => (
                <div key={p.productId} className="flex items-center gap-3">
                  <span className="text-xs text-gray-400 w-5">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{p.productName}</p>
                    <p className="text-xs text-gray-400">{Number(p._sum.quantity).toFixed(0)} sold</p>
                  </div>
                  <span className="text-sm font-bold text-purple-700">{formatCurrency(Number(p._sum.total))}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
