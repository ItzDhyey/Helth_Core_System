"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Loader2, AlertTriangle, Printer } from "lucide-react"
import { PageLayout } from "@/components/page-layout"
import { printPatientRecord } from "@/lib/print-utils"

type MedicalRecord = {
  id: string;
  name: string;
  age: number;
  bloodType: string;
  allergies?: string | null;
  medicalHistory: string | null;
  totalVisits: number;
  totalPrescriptions: number;
  lastVisit: string;
};

export default function RecordsPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState("")
  const [records, setRecords] = useState<MedicalRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // 1. If not logged in at all, go to login
    if (!user) {
      router.push("/login")
      return;
    }

    // 2. SECURITY CHECK: Kick out Receptionists
    if (user.role === "RECEPTIONIST") {
      router.push("/dashboard") 
      return;
    }

    // 3. If they pass the checks, fetch the records
    const fetchRecords = async () => {
      try {
        const response = await fetch('/api/records')
        if (response.ok) {
          const data = await response.json()
          setRecords(data)
        }
      } catch (error) {
        console.error("Error loading records:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchRecords()
  }, [user, router])

  // Prevent rendering anything while checking auth
  if (!user) return null

  const filteredRecords = records.filter(
    (record) =>
      record.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.id.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <PageLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Medical Records</h1>
          <p className="text-muted-foreground">View patient medical history</p>
        </div>

        <div className="relative max-w-xl">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by patient name or ID..."
            className="pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {isLoading ? (
          <div className="flex h-64 items-center justify-center border rounded-md">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {filteredRecords.map((record) => (
              <Card key={record.id}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
                      {record.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-lg truncate">{record.name}</p>
                      <p className="text-sm font-normal text-muted-foreground">{record.id}</p>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Age</p>
                      <p className="font-medium text-foreground">{record.age} years</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Blood Type</p>
                      <p className="font-medium text-foreground">{record.bloodType}</p>
                    </div>
                  </div>

                  {/* Allergies Section */}
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
                    {record.allergies ? (
                      <div className="rounded-md bg-amber-50 border border-amber-200 px-2 py-1 flex-1">
                        <p className="text-xs font-semibold text-amber-700 mb-0.5">Known Allergies</p>
                        <p className="text-xs text-amber-800">{record.allergies}</p>
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground italic">No known allergies</p>
                    )}
                  </div>

                  {record.medicalHistory && (
                    <div>
                      <p className="mb-1 text-sm text-muted-foreground">Medical History</p>
                      <p className="text-sm text-foreground">{record.medicalHistory}</p>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-4 border-t border-border pt-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Total Visits</p>
                      <p className="text-lg font-semibold text-foreground">{record.totalVisits}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Prescriptions</p>
                      <p className="text-lg font-semibold text-foreground">{record.totalPrescriptions}</p>
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground italic">
                    Last visit: {record.lastVisit}
                  </div>

                  {/* Print Record Button */}
                  <div className="pt-2 border-t border-border">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full flex items-center gap-2"
                      id={`print-record-${record.id}`}
                      onClick={() => printPatientRecord({
                        id: record.id,
                        name: record.name,
                        age: record.age,
                        gender: "—",
                        phone: "—",
                        bloodType: record.bloodType,
                        allergies: record.allergies,
                        medicalHistory: record.medicalHistory,
                        totalVisits: record.totalVisits,
                        totalPrescriptions: record.totalPrescriptions,
                        lastVisit: record.lastVisit,
                      })}
                    >
                      <Printer className="h-4 w-4" />
                      Print / Export PDF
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