import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { useAuthStore } from '../store/authStore'

export function SettingsPage() {
  const { user } = useAuthStore()
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-xl font-bold text-gray-900">Settings</h1>
      <Card>
        <CardHeader><CardTitle>Account</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <div className="flex gap-4"><span className="text-gray-500 w-24">Name</span><span className="font-medium">{user?.name}</span></div>
            <div className="flex gap-4"><span className="text-gray-500 w-24">Email</span><span className="font-medium">{user?.email}</span></div>
            <div className="flex gap-4"><span className="text-gray-500 w-24">Role</span><span className="font-medium">{user?.role}</span></div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
