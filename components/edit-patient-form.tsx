// components/edit-patient-form.tsx
"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Loader2, AlertTriangle } from "lucide-react"

export function EditPatientForm({ 
  patient, 
  onSuccess, 
  onCancel 
}: { 
  patient: any, 
  onSuccess: () => void, 
  onCancel: () => void 
}) {
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState("") // New state to hold errors
  
  const [formData, setFormData] = useState({
    name: patient.name || "",
    age: patient.age?.toString() || "",
    gender: patient.gender || "Male",
    phone: patient.phone || "",
    email: patient.email || "",
    address: patient.address || "",
    bloodType: patient.bloodType || "O+",
    allergies: patient.allergies || "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMessage("") // Clear previous errors

    try {
      const res = await fetch(`/api/patients/${patient.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      
      if (res.ok) {
        onSuccess() 
      } else {
        // Read the error sent by our backend API
        const data = await res.json()
        setErrorMessage(data.error || "Failed to update patient.")
      }
    } catch (err) {
      setErrorMessage("A network error occurred. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="p-6 border rounded-lg bg-card space-y-4 mb-6 border-blue-200 shadow-sm">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-blue-600">Edit Patient Details</h2>
        <span className="text-xs text-muted-foreground font-mono bg-muted px-2 py-1 rounded">ID: {patient.id}</span>
      </div>
      
      {/* ERROR ALERT BOX */}
      {errorMessage && (
        <div className="p-3 text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-md">
          {errorMessage}
        </div>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-sm font-medium">Full Name *</label>
          <input required type="text" className="w-full p-2 border rounded-md bg-background" 
            value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
        </div>
        
        <div className="space-y-1">
          <label className="text-sm font-medium">Phone Number *</label>
          <input required type="tel" className="w-full p-2 border rounded-md bg-background" 
            value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <label className="text-sm font-medium">Age *</label>
            <input required type="number" className="w-full p-2 border rounded-md bg-background" 
              value={formData.age} onChange={e => setFormData({...formData, age: e.target.value})} />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">Gender</label>
            <select className="w-full p-2 border rounded-md bg-background" 
              value={formData.gender} onChange={e => setFormData({...formData, gender: e.target.value})}>
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
           <div className="space-y-1">
            <label className="text-sm font-medium">Blood Type</label>
            <select className="w-full p-2 border rounded-md bg-background" 
              value={formData.bloodType} onChange={e => setFormData({...formData, bloodType: e.target.value})}>
              <option>A+</option><option>A-</option><option>B+</option><option>B-</option>
              <option>O+</option><option>O-</option><option>AB+</option><option>AB-</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">Email</label>
            <input type="email" className="w-full p-2 border rounded-md bg-background" 
              value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
          </div>
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium">Address</label>
        <input type="text" className="w-full p-2 border rounded-md bg-background" 
          value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
      </div>

      {/* Allergies Field */}
      <div className="space-y-1">
        <label className="text-sm font-medium flex items-center gap-1.5">
          <AlertTriangle className="h-4 w-4 text-amber-500" />
          Known Allergies
          <span className="text-xs text-muted-foreground font-normal ml-1">(Optional)</span>
        </label>
        <textarea 
          rows={2}
          placeholder="e.g. Penicillin, Dust, Peanuts — leave blank if none"
          className="w-full p-2 border rounded-md bg-background resize-none text-sm"
          value={formData.allergies} 
          onChange={e => setFormData({...formData, allergies: e.target.value})} 
        />
        <p className="text-xs text-muted-foreground">Separate multiple allergies with commas.</p>
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700">
          {loading ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : null}
          Update Patient
        </Button>
      </div>
    </form>
  )
}