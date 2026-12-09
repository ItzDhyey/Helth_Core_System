"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Plus, Loader2, Printer, X } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PageLayout } from "@/components/page-layout"
import { printPrescription } from "@/lib/print-utils"
import { CreatePrescriptionForm } from "@/components/create-prescription-form"

type Medicine = {
  name: string;
  dosage: string;
  duration: string;
};

type PrescriptionRecord = {
  id: string;
  date: string;
  patientName: string;
  diagnosis: string;
  medicines: Medicine[];
  notes?: string | null;
};

export default function PrescriptionsPage() {
  const { user } = useAuth()
  const router = useRouter()

  const [prescriptions, setPrescriptions] = useState<PrescriptionRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)

  const fetchPrescriptions = async () => {
    try {
      const response = await fetch('/api/prescriptions')
      if (response.ok) {
        const data = await response.json()
        setPrescriptions(data)
      }
    } catch (error) {
      console.error("Error fetching prescriptions:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (!user) {
      router.push("/login")
      return;
    }

    fetchPrescriptions()
  }, [user, router])

  if (!user) return null

  return (
    <PageLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Prescriptions</h1>
            <p className="text-muted-foreground">Create and manage prescriptions</p>
          </div>
          <Button
            className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700"
            id="create-prescription-btn"
            onClick={() => setShowCreateForm(!showCreateForm)}
          >
            {showCreateForm ? (
              <><X className="mr-2 h-4 w-4" /> Cancel</>
            ) : (
              <><Plus className="mr-2 h-4 w-4" /> Create Prescription</>
            )}
          </Button>
        </div>

        {/* Create Prescription Form */}
        {showCreateForm && (
          <CreatePrescriptionForm
            onCancel={() => setShowCreateForm(false)}
            onSuccess={() => {
              setShowCreateForm(false)
              setIsLoading(true)
              fetchPrescriptions()
            }}
          />
        )}

        {isLoading ? (
          <div className="flex h-48 items-center justify-center rounded-md border">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {prescriptions.map((prescription) => (
              <Card key={prescription.id}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="truncate">{prescription.id}</span>
                    <span className="text-sm font-normal text-muted-foreground ml-2 shrink-0">{prescription.date}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Patient</p>
                    <p className="font-medium text-foreground">{prescription.patientName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Diagnosis</p>
                    <p className="font-medium text-foreground">{prescription.diagnosis}</p>
                  </div>
                  <div>
                    <p className="mb-2 text-sm text-muted-foreground">Medicines</p>
                    <div className="space-y-2">
                      {prescription.medicines.map((medicine, index) => (
                        <div key={index} className="rounded-lg bg-muted/50 p-3">
                          <p className="text-sm font-medium text-foreground">{medicine.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {medicine.dosage} • {medicine.duration}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                  {prescription.notes && (
                    <div>
                      <p className="text-sm text-muted-foreground">Notes</p>
                      <p className="text-sm leading-relaxed text-foreground">{prescription.notes}</p>
                    </div>
                  )}

                  {/* Print Prescription Button */}
                  <div className="pt-2 border-t border-border">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full flex items-center gap-2"
                      id={`print-prescription-${prescription.id}`}
                      onClick={() => printPrescription({
                        id: prescription.id,
                        date: prescription.date,
                        patientName: prescription.patientName,
                        diagnosis: prescription.diagnosis,
                        medicines: prescription.medicines,
                        notes: prescription.notes,
                      })}
                    >
                      <Printer className="h-4 w-4" />
                      Print Prescription
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </PageLayout>
  )
}