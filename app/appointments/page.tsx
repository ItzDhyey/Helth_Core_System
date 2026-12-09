"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Plus, CalendarIcon, Loader2, Printer, CalendarPlus, ArrowUpRight } from "lucide-react"
import { DataTable } from "@/components/data-table"
import { StatusBadge } from "@/components/status-badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PageLayout } from "@/components/page-layout"
import { BookAppointmentForm } from "@/components/book-appointment-form"
import { ReappointForm } from "@/components/reappoint-form"
import { printAppointment } from "@/lib/print-utils"

interface AppointmentRecord {
  id: string
  patientId: string
  patientName: string
  doctorId: string
  doctorName: string
  type: string
  date: string
  time: string
  status: string
  parentId?: string | null
  hasFollowUps?: boolean
}

export default function AppointmentsPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [view, setView] = useState<"table" | "calendar">("table")
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [reappointData, setReappointData] = useState<AppointmentRecord | null>(null)

  const fetchAppointments = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/appointments')
      if (!response.ok) throw new Error('Failed to fetch')
      const data = await response.json()
      
      const formattedData = data.map((apt: any) => ({
        id: apt.id,
        patientId: apt.patientId,
        patientName: apt.patient?.name || "Unknown Patient",
        doctorId: apt.doctorId || "",
        doctorName: apt.doctor?.name || "No Doctor Assigned",
        type: apt.type,
        date: apt.date,
        time: apt.time,
        status: apt.status,
        parentId: apt.parentId || null,
        hasFollowUps: apt.followUps && apt.followUps.length > 0,
      }))
      
      setAppointments(formattedData)
    } catch (error) {
      console.error("Error loading appointments:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (!user) {
      router.push("/login")
      return;
    }
    fetchAppointments()
  }, [user, router])

  if (!user) return null

  const handleReappoint = (apt: AppointmentRecord) => {
    setReappointData(apt)
    setShowAddForm(false) // close the booking form if open
  }

  const columns = [
    { key: "id", label: "Appointment ID" },
    { key: "patientName", label: "Patient" },
    { key: "doctorName", label: "Doctor" },
    {
      key: "type",
      label: "Type",
      render: (apt: AppointmentRecord) => (
        <div className="flex items-center gap-1.5">
          <span>{apt.type}</span>
          {apt.parentId && (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/40 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 dark:text-indigo-300">
              ↩ Follow-Up
            </span>
          )}
          {apt.hasFollowUps && (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/40 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
              <ArrowUpRight className="h-2.5 w-2.5" /> Has Follow-Up
            </span>
          )}
        </div>
      ),
    },
    {
      key: "datetime",
      label: "Date & Time",
      render: (apt: AppointmentRecord) => `${apt.date} at ${apt.time}`,
    },
    {
      key: "status",
      label: "Status",
      render: (apt: AppointmentRecord) => <StatusBadge status={apt.status} />,
    },
    {
      key: "actions",
      label: "Actions",
      render: (apt: AppointmentRecord) => (
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            id={`print-apt-${apt.id}`}
            onClick={() => printAppointment({
              id: apt.id,
              patientName: apt.patientName,
              doctorName: apt.doctorName,
              type: apt.type,
              date: apt.date,
              time: apt.time,
              status: apt.status,
            })}
          >
            <Printer className="h-4 w-4 mr-1" /> Slip
          </Button>
          {user.role === "DOCTOR" && (
            <Button
              variant="outline"
              size="sm"
              id={`reappoint-${apt.id}`}
              className="text-blue-600 border-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/30"
              onClick={() => handleReappoint(apt)}
            >
              <CalendarPlus className="h-4 w-4 mr-1" /> Re-Appoint
            </Button>
          )}
        </div>
      ),
    },
  ]

  const appointmentsByDate = appointments.reduce(
    (acc, apt) => {
      if (!acc[apt.date]) acc[apt.date] = []
      acc[apt.date].push(apt)
      return acc
    },
    {} as Record<string, AppointmentRecord[]>,
  )

  return (
    <PageLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Appointments</h1>
            <p className="text-muted-foreground">Manage patient appointments</p>
          </div>
          
          {user.role !== "DOCTOR" && (
            <Button 
              className="w-full sm:w-auto"
              onClick={() => { setShowAddForm(!showAddForm); setReappointData(null); }}
            >
              <Plus className="mr-2 h-4 w-4" />
              {showAddForm ? "Cancel Booking" : "Book Appointment"}
            </Button>
          )}
        </div>

        {showAddForm && (
          <BookAppointmentForm 
            onSuccess={() => {
              setShowAddForm(false);
              fetchAppointments();
            }} 
          />
        )}

        {/* Re-Appoint Form (Doctor only) */}
        {reappointData && (
          <ReappointForm
            appointmentId={reappointData.id}
            patientId={reappointData.patientId}
            patientName={reappointData.patientName}
            doctorId={reappointData.doctorId}
            doctorName={reappointData.doctorName}
            onSuccess={() => {
              setReappointData(null);
              fetchAppointments();
            }}
            onCancel={() => setReappointData(null)}
          />
        )}

        <Tabs value={view} onValueChange={(v) => setView(v as "table" | "calendar")} className="space-y-6">
          <TabsList>
            <TabsTrigger value="table">Table View</TabsTrigger>
            <TabsTrigger value="calendar">Calendar View</TabsTrigger>
          </TabsList>

          {isLoading ? (
            <div className="flex h-64 items-center justify-center border rounded-md">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              <TabsContent value="table">
                <DataTable data={appointments} columns={columns} searchKey="patientName" />
              </TabsContent>

              <TabsContent value="calendar">
                {Object.keys(appointmentsByDate).length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">No appointments scheduled.</div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {Object.entries(appointmentsByDate).map(([date, dateAppointments]) => (
                      <Card key={date}>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-lg">
                            <CalendarIcon className="h-5 w-5" />
                            {date}
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            {dateAppointments.map((apt) => (
                              <div
                                key={apt.id}
                                className="rounded-lg border border-border p-3 transition-colors hover:bg-muted/30"
                              >
                                <div className="mb-2 flex items-start justify-between">
                                  <p className="text-sm font-medium text-foreground">{apt.time}</p>
                                  <StatusBadge status={apt.status} />
                                </div>
                                <p className="text-sm text-foreground">{apt.patientName}</p>
                                <div className="flex items-center gap-1.5">
                                  <p className="text-xs text-muted-foreground">{apt.type}</p>
                                  {apt.parentId && (
                                    <span className="text-[10px] text-indigo-500 font-semibold">↩ Follow-Up</span>
                                  )}
                                </div>
                                <p className="text-xs text-muted-foreground font-medium text-primary">{apt.doctorName}</p>
                                <div className="flex gap-1.5 mt-2">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="flex-1 h-7 text-xs"
                                    onClick={() => printAppointment({
                                      id: apt.id,
                                      patientName: apt.patientName,
                                      doctorName: apt.doctorName,
                                      type: apt.type,
                                      date: apt.date,
                                      time: apt.time,
                                      status: apt.status,
                                    })}
                                  >
                                    <Printer className="h-3 w-3 mr-1" /> Print Slip
                                  </Button>
                                  {user.role === "DOCTOR" && (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="flex-1 h-7 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950/30"
                                      onClick={() => handleReappoint(apt)}
                                    >
                                      <CalendarPlus className="h-3 w-3 mr-1" /> Re-Appoint
                                    </Button>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>
            </>
          )}
        </Tabs>
      </div>
    </PageLayout>
  )
}