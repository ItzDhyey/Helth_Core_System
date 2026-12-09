// components/add-patient-form.tsx
"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Loader2, AlertTriangle } from "lucide-react"

export function AddPatientForm({ onSuccess, onCancel }: { onSuccess: () => void, onCancel: () => void }) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    gender: "Male",
    phone: "",
    email: "",
    address: "",
    bloodType: "",
    allergies: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/patients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      if (res.ok) {
        onSuccess() // Refresh the table
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="p-6 border rounded-lg bg-card space-y-4 mb-6">
      <h2 className="text-xl font-bold mb-4">New Patient Details</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Name */}
        <div className="space-y-1">
          <label className="text-sm font-medium">Full Name *</label>
          <input required type="text" className="w-full p-2 border rounded-md bg-background" 
            value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
        </div>
        
        {/* Phone */}
        <div className="space-y-1">
          <label className="text-sm font-medium">Phone Number *</label>
          <input required type="tel" className="w-full p-2 border rounded-md bg-background" 
            value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
        </div>

        {/* Age & Gender */}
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

        {/* Blood Type & Email */}
        <div className="grid grid-cols-2 gap-2">
           <div className="space-y-1">
            <label className="text-sm font-medium">Blood Type</label>
            <select className="w-full p-2 border rounded-md bg-background" 
              value={formData.bloodType} onChange={e => setFormData({...formData, bloodType: e.target.value})}>
              <option value="" disabled>Select</option>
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
        <Button type="submit" disabled={loading}>
          {loading ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : null}
          Save Patient
        </Button>
      </div>
    </form>
  )
}