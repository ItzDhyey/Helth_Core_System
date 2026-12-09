"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Plus, Eye, Edit, Loader2 } from "lucide-react"
import { DataTable } from "@/components/data-table"
import Link from "next/link"
import { PageLayout } from "@/components/page-layout"
import { AddPatientForm } from "@/components/add-patient-form"
import { EditPatientForm } from "@/components/edit-patient-form"

type PatientRecord = {
  id: string;
  name: string;
  age: number;
  gender: string;
  phone: string;
  email?: string;
  address?: string;
  bloodType?: string;
  lastVisit: string;
};

export default function PatientsPage() {
  const { user } = useAuth()
  const router = useRouter()
  
  const [patients, setPatients] = useState<PatientRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  
  // UI Toggle States
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingPatient, setEditingPatient] = useState<PatientRecord | null>(null)

  const loadPatients = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/patients')
      if (response.ok) {
        const data = await response.json()
        setPatients(data)
      }
    } catch (error) {
      console.error("Error fetching patients:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (!user) {
      router.push("/login")
      return;
    }
    loadPatients()
  }, [user, router])

  if (!user) return null

  const columns = [
    { key: "id", label: "Patient ID" },
    { key: "name", label: "Name" },
    { key: "age", label: "Age/Gender", render: (p: PatientRecord) => `${p.age} / ${p.gender}` },
    { key: "phone", label: "Phone" },
    { key: "lastVisit", label: "Last Visit" },
    {
      key: "actions",
      label: "Actions",
      render: (p: PatientRecord) => (
        <div className="flex gap-2">
          <Link href={`/patients/${p.id}`}>
            <Button variant="outline" size="sm">
              <Eye className="h-4 w-4 mr-1" />View
            </Button>
          </Link>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => {
              setShowAddForm(false);
              setEditingPatient(p);
            }}
          >
            <Edit className="h-4 w-4 mr-1" />Edit
          </Button>
        </div>
      ),
    },
  ]

  return (
    <PageLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Patients</h1>
            <p className="text-muted-foreground">Manage patient records</p>
          </div>
          <Button 
            className="w-full sm:w-auto" 
            onClick={() => {
              setEditingPatient(null);
              setShowAddForm(!showAddForm);
            }}
          >
            <Plus className="mr-2 h-4 w-4" /> 
            {showAddForm ? "Cancel Adding" : "Add Patient"}
          </Button>
        </div>

        {showAddForm && (
          <AddPatientForm 
            onCancel={() => setShowAddForm(false)} 
            onSuccess={() => {
              setShowAddForm(false);
              loadPatients(); 
            }} 
          />
        )}

        {editingPatient && (
          <EditPatientForm 
            key={editingPatient.id} 
            patient={editingPatient}
            onCancel={() => setEditingPatient(null)} 
            onSuccess={() => {
              setEditingPatient(null);
              loadPatients(); 
            }} 
          />
        )}

        {isLoading ? (
          <div className="flex h-48 items-center justify-center border rounded-md bg-card/50">
             <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <DataTable data={patients} columns={columns} searchKey="name" />
        )}
      </div>
    </PageLayout>
  )
}