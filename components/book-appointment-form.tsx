"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"

export function BookAppointmentForm({ onSuccess }: { onSuccess: () => void }) {
  const [patients, setPatients] = useState<any[]>([])
  const [doctors, setDoctors] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  // Form states
  const [patientId, setPatientId] = useState("")
  const [doctorId, setDoctorId] = useState("")
  const [date, setDate] = useState("")
  const [time, setTime] = useState("")
  const [type, setType] = useState("General Checkup")

  useEffect(() => {
    // Fetch Patients
    fetch('/api/patients')
      .then(res => res.json())
      .then(data => setPatients(Array.isArray(data) ? data : []))
      .catch(err => console.error("Error fetching patients", err))

    // Fetch Doctors
    fetch('/api/doctors')
      .then(res => res.json())
      .then(data => setDoctors(Array.isArray(data) ? data : []))
      .catch(err => console.error("Error fetching doctors", err))
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!doctorId) {
      return toast({ title: "Error", description: "Please select a doctor.", variant: "destructive" });
    }
    setIsLoading(true)

    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patientId, doctorId, date, time, type }),
      })

      if (res.ok) {
        toast({ title: "Success", description: "Appointment booked successfully!" })
        onSuccess()
      } else {
        const error = await res.json()
        throw new Error(error.error || "Failed to book")
      }
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 py-4 border p-6 rounded-lg bg-card shadow-sm mb-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Select Patient</Label>
          <select 
            className="w-full p-2 border rounded-md bg-background text-sm" 
            value={patientId} 
            onChange={(e) => setPatientId(e.target.value)} 
            required
          >
            <option value="">Choose a patient...</option>
            {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>

        <div className="space-y-2">
          <Label>Select Doctor</Label>
          <select 
            className="w-full p-2 border rounded-md bg-background text-sm" 
            value={doctorId} 
            onChange={(e) => setDoctorId(e.target.value)} 
            required
          >
            <option value="">Choose a doctor...</option>
            {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Date</Label>
          <Input type="date" value={date} onChange={e => setDate(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label>Time</Label>
          <Input type="time" value={time} onChange={e => setTime(e.target.value)} required />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Appointment Type</Label>
        <Input 
          value={type} 
          onChange={e => setType(e.target.value)} 
          placeholder="e.g. Blood Test, Consultation"
          required 
        />
      </div>

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Confirm Booking"}
      </Button>
    </form>
  )
}