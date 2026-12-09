// components/create-prescription-form.tsx
"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Loader2, Stethoscope, AlertCircle, CheckCircle2, Plus, Trash2 } from "lucide-react"

type Patient = { id: string; name: string }

type MedicineEntry = {
  name: string
  dosage: string
  duration: string
}

interface CreatePrescriptionFormProps {
  onSuccess: () => void
  onCancel: () => void
}

export function CreatePrescriptionForm({ onSuccess, onCancel }: CreatePrescriptionFormProps) {
  const [loading, setLoading] = useState(false)
  const [patients, setPatients] = useState<Patient[]>([])
  const [patientsLoading, setPatientsLoading] = useState(true)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)

  const [patientId, setPatientId] = useState("")
  const [date, setDate] = useState(new Date().toISOString().split("T")[0])
  const [diagnosis, setDiagnosis] = useState("")
  const [notes, setNotes] = useState("")
  const [medicines, setMedicines] = useState<MedicineEntry[]>([
    { name: "", dosage: "", duration: "" },
  ])

  // Load patients list for the dropdown
  useEffect(() => {
    fetch("/api/patients")
      .then((r) => r.json())
      .then((data: Patient[]) => setPatients(data))
      .catch(() => setError("Could not load patient list."))
      .finally(() => setPatientsLoading(false))
  }, [])

  const addMedicine = () => {
    setMedicines([...medicines, { name: "", dosage: "", duration: "" }])
  }

  const removeMedicine = (index: number) => {
    if (medicines.length <= 1) return
    setMedicines(medicines.filter((_, i) => i !== index))
  }

  const updateMedicine = (index: number, field: keyof MedicineEntry, value: string) => {
    const updated = [...medicines]
    updated[index] = { ...updated[index], [field]: value }
    setMedicines(updated)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!patientId) {
      setError("Please select a patient.")
      return
    }
    if (!diagnosis.trim()) {
      setError("Please enter a diagnosis.")
      return
    }

    // Validate at least one medicine has a name
    const validMedicines = medicines.filter((m) => m.name.trim())
    if (validMedicines.length === 0) {
      setError("Please add at least one medicine.")
      return
    }

    setLoading(true)
    try {
      const res = await fetch("/api/prescriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId,
          date,
          diagnosis: diagnosis.trim(),
          medicines: validMedicines,
          notes: notes.trim() || null,
        }),
      })

      if (res.ok) {
        setSuccess(true)
        setTimeout(() => {
          onSuccess()
        }, 800)
      } else {
        const data = await res.json()
        setError(data.error || "Failed to create prescription.")
      }
    } catch {
      setError("A network error occurred. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const inputClass =
    "w-full p-2.5 border rounded-lg bg-background text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
  const labelClass =
    "block text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1"

  return (
    <form
      onSubmit={handleSubmit}
      className="border rounded-xl bg-card shadow-sm mb-6 overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center gap-3 border-b bg-emerald-600 px-6 py-4">
        <Stethoscope className="h-5 w-5 text-white" />
        <h2 className="text-lg font-semibold text-white">Create New Prescription</h2>
      </div>

      <div className="p-6 space-y-6">
        {/* Error / Success banners */}
        {error && (
          <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}
        {success && (
          <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            Prescription created successfully!
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Patient */}
          <div>
            <label className={labelClass}>Patient *</label>
            {patientsLoading ? (
              <div className="flex items-center gap-2 h-10 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" /> Loading patients…
              </div>
            ) : (
              <select
                required
                className={inputClass}
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
              >
                <option value="">— Select a patient —</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Date */}
          <div>
            <label className={labelClass}>Prescription Date *</label>
            <input
              required
              type="date"
              className={inputClass}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
        </div>

        {/* Diagnosis */}
        <div>
          <label className={labelClass}>Diagnosis *</label>
          <input
            required
            type="text"
            placeholder="e.g. Viral Fever, Hypertension"
            className={inputClass}
            value={diagnosis}
            onChange={(e) => setDiagnosis(e.target.value)}
          />
        </div>

        {/* Medicines Section */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className={labelClass + " mb-0"}>Medicines *</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="text-emerald-600 border-emerald-300 hover:bg-emerald-50"
              onClick={addMedicine}
            >
              <Plus className="h-3.5 w-3.5 mr-1" /> Add Medicine
            </Button>
          </div>

          <div className="space-y-3">
            {medicines.map((medicine, index) => (
              <div
                key={index}
                className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_1fr_auto] gap-3 p-4 rounded-lg border bg-muted/30"
              >
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">
                    Medicine Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Paracetamol 500mg"
                    className={inputClass}
                    value={medicine.name}
                    onChange={(e) => updateMedicine(index, "name", e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Dosage</label>
                  <input
                    type="text"
                    placeholder="e.g. 1-0-1"
                    className={inputClass}
                    value={medicine.dosage}
                    onChange={(e) => updateMedicine(index, "dosage", e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Duration</label>
                  <input
                    type="text"
                    placeholder="e.g. 5 days"
                    className={inputClass}
                    value={medicine.duration}
                    onChange={(e) => updateMedicine(index, "duration", e.target.value)}
                  />
                </div>
                <div className="flex items-end">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="text-red-500 hover:bg-red-50 hover:text-red-600 border-red-200"
                    onClick={() => removeMedicine(index)}
                    disabled={medicines.length <= 1}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className={labelClass}>
            Notes <span className="text-muted-foreground font-normal normal-case">(optional)</span>
          </label>
          <textarea
            rows={3}
            placeholder="Additional instructions, diet advice, follow-up details…"
            className={inputClass + " resize-none"}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex justify-end gap-3 border-t px-6 py-4 bg-muted/20">
        <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={loading || success}
          className="bg-emerald-600 hover:bg-emerald-700 min-w-[180px]"
        >
          {loading ? (
            <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Saving…</>
          ) : success ? (
            <><CheckCircle2 className="h-4 w-4 mr-2" /> Saved!</>
          ) : (
            <><Stethoscope className="h-4 w-4 mr-2" /> Create Prescription</>
          )}
        </Button>
      </div>
    </form>
  )
}
