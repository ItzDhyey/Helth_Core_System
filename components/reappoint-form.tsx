"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import {
  Loader2,
  CalendarPlus,
  X,
  History,
  ArrowRight,
  Clock,
  User,
  Stethoscope,
} from "lucide-react"
import { StatusBadge } from "@/components/status-badge"

interface AppointmentHistory {
  id: string
  date: string
  time: string
  type: string
  status: string
  doctor?: { name: string } | null
  parentId?: string | null
  followUps?: { id: string }[]
}

interface ReappointFormProps {
  appointmentId: string
  patientId: string
  patientName: string
  doctorId: string
  doctorName: string
  onSuccess: () => void
  onCancel: () => void
}

export function ReappointForm({
  appointmentId,
  patientId,
  patientName,
  doctorId,
  doctorName,
  onSuccess,
  onCancel,
}: ReappointFormProps) {
  const [date, setDate] = useState("")
  const [time, setTime] = useState("")
  const [type, setType] = useState("Follow-Up")
  const [isLoading, setIsLoading] = useState(false)
  const [history, setHistory] = useState<AppointmentHistory[]>([])
  const [historyLoading, setHistoryLoading] = useState(true)
  const { toast } = useToast()

  // Fetch patient's previous appointment history
  useEffect(() => {
    async function fetchHistory() {
      try {
        const res = await fetch(
          `/api/appointments/patient-history?patientId=${patientId}`
        )
        if (res.ok) {
          const data = await res.json()
          setHistory(data)
        }
      } catch (err) {
        console.error("Failed to load patient history:", err)
      } finally {
        setHistoryLoading(false)
      }
    }
    fetchHistory()
  }, [patientId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId,
          doctorId,
          date,
          time,
          type,
          parentId: appointmentId,
        }),
      })

      if (res.ok) {
        toast({
          title: "Follow-Up Scheduled",
          description: `Follow-up for ${patientName} booked on ${date} at ${time}.`,
        })
        onSuccess()
      } else {
        const error = await res.json()
        throw new Error(error.error || "Failed to book follow-up")
      }
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message,
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const inputClass =
    "w-full p-2.5 border rounded-lg bg-background text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
  const labelClass =
    "block text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1"

  return (
    <div className="border rounded-xl bg-card shadow-lg mb-6 overflow-hidden animate-in slide-in-from-top-2 duration-300">
      {/* Header */}
      <div className="flex items-center justify-between bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4">
        <div className="flex items-center gap-3">
          <CalendarPlus className="h-5 w-5 text-white" />
          <h2 className="text-lg font-semibold text-white">
            Schedule Follow-Up Appointment
          </h2>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="text-white hover:bg-white/20 h-8 w-8 p-0"
          onClick={onCancel}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="p-6 space-y-6">
        {/* Pre-filled Info Banner */}
        <div className="flex flex-wrap gap-4 p-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-medium">Patient:</span>
            <span className="text-sm text-foreground font-semibold">
              {patientName}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Stethoscope className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-medium">Doctor:</span>
            <span className="text-sm text-foreground font-semibold">
              {doctorName}
            </span>
          </div>
        </div>

        {/* Previous Appointment History */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <History className="h-4 w-4 text-muted-foreground" />
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">
              Previous Appointments
            </h3>
          </div>

          {historyLoading ? (
            <div className="flex items-center gap-2 py-6 justify-center text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="text-sm">Loading history…</span>
            </div>
          ) : history.length === 0 ? (
            <div className="text-sm text-muted-foreground text-center py-4 border rounded-lg border-dashed">
              No previous appointments found for this patient.
            </div>
          ) : (
            <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
              {history.map((apt) => (
                <div
                  key={apt.id}
                  className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                    apt.id === appointmentId
                      ? "bg-blue-50 dark:bg-blue-950/30 border-blue-300 dark:border-blue-700"
                      : "bg-muted/30 hover:bg-muted/50"
                  }`}
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <Clock className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {apt.type}
                        {apt.id === appointmentId && (
                          <span className="ml-2 text-xs text-blue-600 font-semibold">
                            (Current)
                          </span>
                        )}
                        {apt.parentId && (
                          <span className="ml-2 text-xs text-indigo-500">
                            ↩ Follow-Up
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {apt.date} at {apt.time}
                        {apt.doctor && ` • Dr. ${apt.doctor.name}`}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={apt.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Follow-Up Booking Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <ArrowRight className="h-4 w-4 text-muted-foreground" />
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">
              New Follow-Up Details
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Date *</label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Time *</label>
              <Input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Type</label>
              <Input
                value={type}
                onChange={(e) => setType(e.target.value)}
                placeholder="e.g. Follow-Up, Re-Check"
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="bg-blue-600 hover:bg-blue-700 min-w-[180px]"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Scheduling…
                </>
              ) : (
                <>
                  <CalendarPlus className="h-4 w-4 mr-2" /> Schedule Follow-Up
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
