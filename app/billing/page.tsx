"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { PageLayout } from "@/components/page-layout"
import { DataTable } from "@/components/data-table"
import { Button } from "@/components/ui/button"
import { Printer, Plus, Loader2, ReceiptText, X } from "lucide-react"
import { StatusBadge } from "@/components/status-badge"
import { printBillRecord } from "@/lib/print-utils"
import { CreateInvoiceForm } from "@/components/create-invoice-form"

type BillRecord = {
  id: string;
  patientName: string;
  date: string;
  amount: number;
  status: string;
  consultationFee?: number;
  tax?: number;
};

export default function BillingPage() {
  const { user } = useAuth()
  const router = useRouter()

  const [bills, setBills] = useState<BillRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)

  const fetchBills = async () => {
    try {
      const res = await fetch('/api/billing')
      if (res.ok) {
        const data = await res.json()
        setBills(data)
      }
    } catch (err) {
      console.error("Failed to load bills:", err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (!user) {
      router.push("/login")
      return;
    }
    // SECURITY CHECK: Doctors cannot see billing
    if (user.role === "DOCTOR") {
      router.push("/dashboard")
      return;
    }
    fetchBills()
  }, [user, router])

  if (!user || user.role === "DOCTOR") return null

  const columns = [
    { key: "id", label: "Invoice ID" },
    { key: "patientName", label: "Patient Name" },
    { key: "date", label: "Date" },
    { 
      key: "amount", 
      label: "Amount (₹)", 
      render: (b: BillRecord) => (
        <span className="font-bold">
          ₹{Number(b.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
        </span>
      )
    },
    { 
      key: "status", 
      label: "Status", 
      render: (b: BillRecord) => <StatusBadge status={b.status} /> 
    },
    {
      key: "actions",
      label: "Print / PDF",
      render: (b: BillRecord) => (
        <Button
          variant="outline"
          size="sm"
          id={`print-bill-${b.id}`}
          onClick={() => printBillRecord({
            id: b.id,
            patientName: b.patientName,
            date: b.date,
            amount: b.amount,
            status: b.status,
            consultationFee: b.consultationFee,
            tax: b.tax,
          })}
        >
          <Printer className="h-4 w-4 mr-2" /> Print Invoice
        </Button>
      ),
    },
  ]

  return (
    <PageLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <ReceiptText className="h-8 w-8 text-blue-600" /> Billing
            </h1>
            <p className="text-muted-foreground">Manage hospital invoices and revenue</p>
          </div>

          {/* Admin & Receptionist can both create invoices */}
          <Button
            className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700"
            id="create-invoice-btn"
            onClick={() => setShowCreateForm(!showCreateForm)}
          >
            {showCreateForm ? (
              <><X className="mr-2 h-4 w-4" /> Cancel</>
            ) : (
              <><Plus className="mr-2 h-4 w-4" /> Create Invoice</>
            )}
          </Button>
        </div>

        {/* Create Invoice Form — shown for ADMIN and RECEPTIONIST */}
        {showCreateForm && (
          <CreateInvoiceForm
            onCancel={() => setShowCreateForm(false)}
            onSuccess={() => {
              setShowCreateForm(false)
              setIsLoading(true)
              fetchBills()
            }}
          />
        )}

        {isLoading ? (
          <div className="flex h-64 items-center justify-center border rounded-lg bg-card/30">
            <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
          </div>
        ) : (
          <DataTable data={bills} columns={columns} searchKey="patientName" />
        )}
      </div>
    </PageLayout>
  )
}