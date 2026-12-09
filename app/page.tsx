// app/page.tsx
"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { PageLayout } from "@/components/page-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Calendar, IndianRupee, Activity, Loader2 } from "lucide-react"

export default function DashboardPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalRevenue: 0,
    pendingAppointments: 0,
    todayAppointments: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      router.push("/login")
      return
    }

    async function fetchStats() {
      try {
        const res = await fetch('/api/dashboard/stats')
        if (res.ok) {
          const data = await res.json()
          setStats(data)
        }
      } finally {
        setLoading(false)
      }
    }
    fetchStats()
  }, [user, router])

  if (!user) return null

  const cards = [
    { title: "Total Patients", value: stats.totalPatients, icon: Users, color: "text-blue-600" },
    { title: "Total", value: `₹${stats.totalRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, icon: IndianRupee, color: "text-green-600" },
    { title: "Today's Appointments", value: stats.todayAppointments, icon: Calendar, color: "text-purple-600" },
    { title: "Pending", value: stats.pendingAppointments, icon: Activity, color: "text-orange-600" },
  ]

  return (
    <PageLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Welcome, {user?.name}</h1>
          <p className="text-muted-foreground">Here is what's happening today.</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
                <card.icon className={`h-4 w-4 ${card.color}`} />
              </CardHeader>
              <CardContent>
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                ) : (
                  <div className="text-2xl font-bold">{card.value}</div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
        
        {/* Placeholder for Charts/Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
           <Card className="h-64 flex items-center justify-center text-muted-foreground border-dashed">
              Monthly Growth Chart (Live Data Connected)
           </Card>
           <Card className="h-64 flex items-center justify-center text-muted-foreground border-dashed">
              Recent Activity Feed
           </Card>
        </div>
      </div>
    </PageLayout>
  )
}