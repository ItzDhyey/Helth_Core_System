"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, User, Phone, Mail, MapPin, Droplet, Calendar, FileText, AlertTriangle, Printer } from "lucide-react"
import { StatusBadge } from "@/components/status-badge"
import { PageLayout } from "@/components/page-layout"
import { printPatientRecord } from "@/lib/print-utils"

type Medicine = { name: string; dosage: string; duration: string }

type PatientData = {
  id: string
  name: string
  age: number
  gender: string
  phone: string
  email: string
  address?: string
  bloodType: string
  allergies?: string | null
  medicalHistory?: string | null
  appointments: Array<{ id: string; type: string; date: string; time: string; status: string }>
  prescriptions: Array<{ id: string; date: string; diagnosis: string; medicines: Medicine[]; notes?: string | null }>
}

export default function PatientProfilePage() {
  const params = useParams()
  const router = useRouter()
  const id = params?.id as string

  const [patient, setPatient] = useState<PatientData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    fetch(`/api/patients/${id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) router.push("/patients")
        else setPatient(data)
      })
      .catch(() => router.push("/patients"))
      .finally(() => setIsLoading(false))
  }, [id, router])

  if (isLoading) {
    return (
      <PageLayout>
        <div className="flex h-96 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </PageLayout>
    )
  }

  if (!patient) return null

  const handlePrint = () => {
    printPatientRecord({
      id: patient.id,
      name: patient.name,
      age: patient.age,
      gender: patient.gender,
      phone: patient.phone,
      email: patient.email,
      address: patient.address,
      bloodType: patient.bloodType,
      allergies: patient.allergies,
      medicalHistory: patient.medicalHistory,
    })
  }

  return (
    <PageLayout>
      <div className="space-y-6">
        <div className="space-y-4">
          {/* Use Link with prefetch to keep the Auth State stable */}
          <Link href="/patients" prefetch={true}>
            <Button variant="ghost" className="w-full justify-start sm:w-auto">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Patients
            </Button>
          </Link>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h1 className="text-3xl font-bold text-foreground">Patient Profile</h1>
            <div className="flex items-center gap-3">
              <StatusBadge status="Active" />
              <Button
                variant="outline"
                size="sm"
                onClick={handlePrint}
                className="flex items-center gap-2"
                id="print-patient-record-btn"
              >
                <Printer className="h-4 w-4" />
                Print Record
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Sidebar: Personal Info */}
          <Card className="lg:col-span-1 h-fit">
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">
                  {patient.name.charAt(0)}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-lg font-semibold text-foreground">{patient.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{patient.id}</p>
                </div>
              </div>

              <div className="space-y-3 border-t border-border pt-4 text-sm">
                <div className="flex items-center gap-3">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{patient.age} years • {patient.gender}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>{patient.phone}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="truncate">{patient.email}</span>
                </div>
                {patient.address && (
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 text-muted-foreground" />
                    <span className="flex-1 italic">{patient.address}</span>
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <Droplet className="h-4 w-4 text-red-500" />
                  <span className="font-bold">Blood Group: {patient.bloodType}</span>
                </div>

                {/* Allergies Row */}
                <div className="flex items-start gap-3 pt-1">
                  <AlertTriangle className="mt-0.5 h-4 w-4 text-amber-500 shrink-0" />
                  {patient.allergies ? (
                    <div className="rounded-md bg-amber-50 border border-amber-200 px-2 py-1 flex-1">
                      <p className="text-xs font-semibold text-amber-700 mb-0.5">Allergies</p>
                      <p className="text-xs text-amber-800">{patient.allergies}</p>
                    </div>
                  ) : (
                    <span className="text-muted-foreground italic text-xs">No known allergies</span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Main Content: History */}
          <div className="space-y-6 lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-primary" />
                  Appointment History
                </CardTitle>
              </CardHeader>
              <CardContent>
                {patient.appointments.length > 0 ? (
                  <div className="space-y-3">
                    {patient.appointments.map((apt) => (
                      <div key={apt.id} className="flex items-center justify-between rounded-lg border p-4">
                        <div>
                          <p className="font-medium">{apt.type}</p>
                          <p className="text-xs text-muted-foreground">{apt.date} at {apt.time}</p>
                        </div>
                        <StatusBadge status={apt.status} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-10 text-center text-muted-foreground">No records found.</div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  Recent Prescriptions
                </CardTitle>
              </CardHeader>
              <CardContent>
                {patient.prescriptions.length > 0 ? (
                  <div className="space-y-4">
                    {patient.prescriptions.map((px) => (
                      <div key={px.id} className="rounded-lg border bg-muted/20 p-4">
                        <div className="mb-2 flex justify-between">
                          <p className="font-semibold">{px.diagnosis}</p>
                          <span className="text-xs font-mono">{px.date}</span>
                        </div>
                        <div className="grid grid-cols-1 gap-1 text-sm text-muted-foreground">
                          {/* Rendering medicine array from JSON field */}
                          {(px.medicines as any[]).map((med, i) => (
                            <p key={i}>• {med.name} — {med.dosage} ({med.duration})</p>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-10 text-center text-muted-foreground">No prescriptions on file.</div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PageLayout>
  )
}