// components/create-invoice-form.tsx
"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Loader2, ReceiptText, AlertCircle, CheckCircle2 } from "lucide-react"

type Patient = { id: string; name: string }

interface CreateInvoiceFormProps {
  onSuccess: () => void
  onCancel: () => void
}

export function CreateInvoiceForm({ onSuccess, onCancel }: CreateInvoiceFormProps) {
  const [loading, setLoading] = useState(false)
  const [patients, setPatients] = useState<Patient[]>([])
  const [patientsLoading, setPatientsLoading] = useState(true)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)

  const [formData, setFormData] = useState({
    patientId: "",
    consultationFee: "",
    medicineCharges: "",
    labCharges: "",
    otherCharges: "",
    status: "Pending",
    date: new Date().toISOString().split("T")[0],
  })

  // Derived totals
  const consultation = parseFloat(formData.consultationFee) || 0
  const medicine    = parseFloat(formData.medicineCharges)  || 0
  const lab         = parseFloat(formData.labCharges)       || 0
  const other       = parseFloat(formData.otherCharges)     || 0
  const subtotal    = consultation + medicine + lab + other
  const tax         = parseFloat((subtotal * 0.18).toFixed(2)) // 18% GST
  const total       = parseFloat((subtotal + tax).toFixed(2))

  // Load patients list for the dropdown
  useEffect(() => {
    fetch("/api/patients")
      .then((r) => r.json())
      .then((data: Patient[]) => setPatients(data))
      .catch(() => setError("Could not load patient list."))
      .finally(() => setPatientsLoading(false))
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!formData.patientId) {
      setError("Please select a patient.")
      return
    }
    if (total <= 0) {
      setError("Please enter at least one charge amount.")
      return
    }

    setLoading(true)
    try {
      const res = await fetch("/api/billing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: formData.patientId,
          total: total,
          status: formData.status,
          date: formData.date,
        }),
      })

      if (res.ok) {
        setSuccess(true)
        setTimeout(() => {
          onSuccess()
        }, 800)
      } else {
        const data = await res.json()
        setError(data.error || "Failed to create invoice.")
      }
    } catch {
      setError("A network error occurred. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const inputClass = "w-full p-2.5 border rounded-lg bg-background text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
  const labelClass = "block text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1"

  return (
    <form
      onSubmit={handleSubmit}
      className="border rounded-xl bg-card shadow-sm mb-6 overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center gap-3 border-b bg-blue-600 px-6 py-4">
        <ReceiptText className="h-5 w-5 text-white" />
        <h2 className="text-lg font-semibold text-white">Create New Invoice</h2>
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
            Invoice created successfully!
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
                value={formData.patientId}
                onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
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
            <label className={labelClass}>Invoice Date *</label>
            <input
              required
              type="date"
              className={inputClass}
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            />
          </div>
        </div>

        {/* Charges Section */}
        <div>
          <p className={labelClass}>Charge Breakdown (₹)</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">Consultation Fee</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">₹</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  className={`${inputClass} pl-7`}
                  value={formData.consultationFee}
                  onChange={(e) => setFormData({ ...formData, consultationFee: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="text-sm text-muted-foreground mb-1 block">Medicine Charges</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">₹</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  className={`${inputClass} pl-7`}
                  value={formData.medicineCharges}
                  onChange={(e) => setFormData({ ...formData, medicineCharges: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="text-sm text-muted-foreground mb-1 block">Lab / Test Charges</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">₹</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  className={`${inputClass} pl-7`}
                  value={formData.labCharges}
                  onChange={(e) => setFormData({ ...formData, labCharges: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="text-sm text-muted-foreground mb-1 block">Other Charges</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">₹</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  className={`${inputClass} pl-7`}
                  value={formData.otherCharges}
                  onChange={(e) => setFormData({ ...formData, otherCharges: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Live Total Summary */}
        <div className="rounded-xl border bg-muted/30 p-4 space-y-2 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal</span>
            <span>₹{subtotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>GST (18%)</span>
            <span>₹{tax.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
          </div>
          <div className="flex justify-between font-bold text-base border-t pt-2 mt-1">
            <span>Total Amount</span>
            <span className="text-blue-600">₹{total.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
          </div>
        </div>

        {/* Payment Status */}
        <div className="max-w-xs">
          <label className={labelClass}>Payment Status</label>
          <select
            className={inputClass}
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
          >
            <option value="Pending">Pending</option>
            <option value="Paid">Paid</option>
            <option value="Overdue">Overdue</option>
          </select>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex justify-end gap-3 border-t px-6 py-4 bg-muted/20">
        <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={loading || success || total <= 0}
          className="bg-blue-600 hover:bg-blue-700 min-w-[140px]"
        >
          {loading ? (
            <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Saving…</>
          ) : success ? (
            <><CheckCircle2 className="h-4 w-4 mr-2" /> Saved!</>
          ) : (
            <><ReceiptText className="h-4 w-4 mr-2" /> Create Invoice</>
          )}
        </Button>
      </div>
    </form>
  )
}
