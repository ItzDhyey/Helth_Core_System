// lib/print-utils.ts
// Shared utility for printing patient records, bills, prescriptions, and appointments as PDF

const HOSPITAL_NAME = "Healthcare System"
const HOSPITAL_ADDRESS = "CG Road, Ahmedabad, Gujarat — 380006"
const HOSPITAL_PHONE = "+91 78619 66752"

/** Base styles injected into every print window */
const baseStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Inter', sans-serif; color: #1a1a1a; background: #fff; padding: 32px; font-size: 13px; }
  h1 { font-size: 22px; font-weight: 700; }
  h2 { font-size: 16px; font-weight: 600; margin-bottom: 8px; }
  h3 { font-size: 14px; font-weight: 600; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #1d4ed8; padding-bottom: 16px; margin-bottom: 24px; }
  .hospital-info { }
  .hospital-name { font-size: 20px; font-weight: 700; color: #1d4ed8; }
  .hospital-sub { font-size: 11px; color: #6b7280; margin-top: 2px; }
  .doc-title { text-align: right; }
  .doc-title h1 { font-size: 18px; color: #374151; }
  .doc-title p { font-size: 11px; color: #6b7280; margin-top: 4px; }
  .section { margin-bottom: 20px; }
  .section-title { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #6b7280; border-bottom: 1px solid #e5e7eb; padding-bottom: 4px; margin-bottom: 10px; }
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; }
  .field label { font-size: 11px; color: #6b7280; display: block; margin-bottom: 2px; }
  .field p { font-size: 13px; font-weight: 500; }
  .badge { display: inline-block; padding: 2px 10px; border-radius: 9999px; font-size: 11px; font-weight: 600; }
  .badge-green { background: #d1fae5; color: #065f46; }
  .badge-amber { background: #fef3c7; color: #92400e; }
  .badge-red { background: #fee2e2; color: #991b1b; }
  .badge-blue { background: #dbeafe; color: #1e40af; }
  .allergy-box { background: #fff7ed; border: 1px solid #fed7aa; border-radius: 6px; padding: 8px 12px; }
  .allergy-box p { color: #c2410c; font-weight: 500; }
  .no-allergy { color: #6b7280; font-style: italic; }
  table { width: 100%; border-collapse: collapse; }
  th { background: #f3f4f6; text-align: left; padding: 8px 12px; font-size: 11px; font-weight: 700; text-transform: uppercase; color: #6b7280; }
  td { padding: 8px 12px; border-bottom: 1px solid #f3f4f6; font-size: 13px; }
  .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #e5e7eb; display: flex; justify-content: space-between; font-size: 11px; color: #9ca3af; }
  .amount { font-weight: 700; font-size: 15px; }
  .medicine-row { background: #f9fafb; border-radius: 6px; padding: 8px 12px; margin-bottom: 6px; }
  @media print { body { padding: 20px; } }
`

/** Opens a print window with the given HTML content */
function openPrintWindow(title: string, bodyContent: string) {
  const win = window.open("", "_blank", "width=800,height=900")
  if (!win) {
    alert("Please allow popups for this site to enable printing.")
    return
  }
  win.document.write(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <title>${title} — ${HOSPITAL_NAME}</title>
      <style>${baseStyles}</style>
    </head>
    <body>${bodyContent}</body>
    </html>
  `)
  win.document.close()
  // Give fonts a moment to load then print
  setTimeout(() => {
    win.focus()
    win.print()
    win.close()
  }, 600)
}

/** Generates the standard hospital header HTML */
function hospitalHeader(docTitle: string, docId: string) {
  const now = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })
  return `
    <div class="header">
      <div class="hospital-info">
        <div class="hospital-name">🏥 ${HOSPITAL_NAME}</div>
        <div class="hospital-sub">${HOSPITAL_ADDRESS}</div>
        <div class="hospital-sub">Tel: ${HOSPITAL_PHONE}</div>
      </div>
      <div class="doc-title">
        <h1>${docTitle}</h1>
        <p>ID: ${docId}</p>
        <p>Printed: ${now}</p>
      </div>
    </div>
  `
}

/** Print a full patient record (from the patient profile or records page) */
export function printPatientRecord(patient: {
  id: string
  name: string
  age: number
  gender: string
  phone: string
  email?: string
  address?: string
  bloodType?: string
  allergies?: string | null
  medicalHistory?: string | null
  totalVisits?: number
  totalPrescriptions?: number
  lastVisit?: string
}) {
  const allergyHtml = patient.allergies
    ? `<div class="allergy-box"><p>⚠️ ${patient.allergies}</p></div>`
    : `<p class="no-allergy">No known allergies on record.</p>`

  const body = `
    ${hospitalHeader("Patient Medical Record", patient.id)}

    <div class="section">
      <div class="section-title">Patient Information</div>
      <div class="grid-3">
        <div class="field"><label>Full Name</label><p>${patient.name}</p></div>
        <div class="field"><label>Age</label><p>${patient.age} years</p></div>
        <div class="field"><label>Gender</label><p>${patient.gender}</p></div>
        <div class="field"><label>Phone</label><p>${patient.phone}</p></div>
        <div class="field"><label>Email</label><p>${patient.email || "—"}</p></div>
        <div class="field"><label>Blood Type</label><p><strong>${patient.bloodType || "—"}</strong></p></div>
      </div>
      ${patient.address ? `<div class="field" style="margin-top:10px"><label>Address</label><p>${patient.address}</p></div>` : ""}
    </div>

    <div class="section">
      <div class="section-title">⚠ Known Allergies</div>
      ${allergyHtml}
    </div>

    ${patient.medicalHistory ? `
    <div class="section">
      <div class="section-title">Medical History</div>
      <p>${patient.medicalHistory}</p>
    </div>` : ""}

    ${patient.totalVisits !== undefined ? `
    <div class="section">
      <div class="section-title">Visit Summary</div>
      <div class="grid-2">
        <div class="field"><label>Total Visits</label><p>${patient.totalVisits}</p></div>
        <div class="field"><label>Total Prescriptions</label><p>${patient.totalPrescriptions}</p></div>
      </div>
      <div class="field" style="margin-top:8px"><label>Last Visit</label><p>${patient.lastVisit || "—"}</p></div>
    </div>` : ""}

    <div class="footer">
      <span>${HOSPITAL_NAME} — Confidential Medical Record</span>
      <span>Patient ID: ${patient.id}</span>
    </div>
  `
  openPrintWindow(`Patient Record — ${patient.name}`, body)
}

/** Print a billing invoice */
export function printBillRecord(bill: {
  id: string
  patientName: string
  date: string
  amount: number
  status: string
  consultationFee?: number
  tax?: number
}) {
  const statusClass = bill.status === "Paid" ? "badge-green" : bill.status === "Pending" ? "badge-amber" : "badge-red"
  const formattedAmount = `₹${Number(bill.amount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`

  const body = `
    ${hospitalHeader("Tax Invoice", bill.id)}

    <div class="section">
      <div class="section-title">Bill To</div>
      <div class="field"><label>Patient Name</label><p>${bill.patientName}</p></div>
      <div class="field" style="margin-top:8px"><label>Invoice Date</label><p>${bill.date}</p></div>
    </div>

    <div class="section">
      <div class="section-title">Invoice Details</div>
      <table>
        <thead>
          <tr><th>Description</th><th>Amount</th></tr>
        </thead>
        <tbody>
          ${bill.consultationFee !== undefined ? `<tr><td>Consultation Fee</td><td>₹${Number(bill.consultationFee).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td></tr>` : ""}
          ${bill.tax !== undefined ? `<tr><td>Tax</td><td>₹${Number(bill.tax).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td></tr>` : ""}
          <tr>
            <td><strong>Total Amount</strong></td>
            <td class="amount">${formattedAmount}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="section">
      <div class="section-title">Payment Status</div>
      <span class="badge ${statusClass}">${bill.status}</span>
    </div>

    <div class="footer">
      <span>Thank you for choosing ${HOSPITAL_NAME}</span>
      <span>Invoice ID: ${bill.id}</span>
    </div>
  `
  openPrintWindow(`Invoice — ${bill.patientName}`, body)
}

/** Print a prescription */
export function printPrescription(prescription: {
  id: string
  date: string
  patientName: string
  diagnosis: string
  medicines: Array<{ name: string; dosage: string; duration: string }>
  notes?: string | null
}) {
  const medicinesHtml = prescription.medicines
    .map(
      (med, i) => `
      <div class="medicine-row">
        <strong>${i + 1}. ${med.name}</strong>
        <p style="color:#6b7280; margin-top:2px">${med.dosage} &bull; ${med.duration}</p>
      </div>
    `
    )
    .join("")

  const body = `
    ${hospitalHeader("Medical Prescription", prescription.id)}

    <div class="section">
      <div class="grid-2">
        <div class="field"><label>Patient Name</label><p>${prescription.patientName}</p></div>
        <div class="field"><label>Date</label><p>${prescription.date}</p></div>
      </div>
    </div>

    <div class="section">
      <div class="section-title">Diagnosis</div>
      <p>${prescription.diagnosis}</p>
    </div>

    <div class="section">
      <div class="section-title">Prescribed Medicines</div>
      ${medicinesHtml}
    </div>

    ${prescription.notes ? `
    <div class="section">
      <div class="section-title">Additional Notes</div>
      <p>${prescription.notes}</p>
    </div>` : ""}

    <div class="section" style="margin-top: 40px">
      <div class="grid-2">
        <div>
          <p style="border-top: 1px solid #374151; padding-top: 8px; font-size:11px; color:#6b7280;">Doctor's Signature</p>
        </div>
        <div>
          <p style="border-top: 1px solid #374151; padding-top: 8px; font-size:11px; color:#6b7280;">Patient / Guardian Signature</p>
        </div>
      </div>
    </div>

    <div class="footer">
      <span>${HOSPITAL_NAME} — Valid for 30 days from date of issue</span>
      <span>Rx ID: ${prescription.id}</span>
    </div>
  `
  openPrintWindow(`Prescription — ${prescription.patientName}`, body)
}

/** Print an appointment slip */
export function printAppointment(appointment: {
  id: string
  patientName: string
  doctorName: string
  type: string
  date: string
  time: string
  status: string
}) {
  const statusClass = appointment.status === "Completed" ? "badge-green"
    : appointment.status === "Scheduled" ? "badge-blue"
    : appointment.status === "Cancelled" ? "badge-red"
    : "badge-amber"

  const body = `
    ${hospitalHeader("Appointment Slip", appointment.id)}

    <div class="section">
      <div class="section-title">Appointment Details</div>
      <div class="grid-2">
        <div class="field"><label>Patient Name</label><p>${appointment.patientName}</p></div>
        <div class="field"><label>Doctor</label><p>${appointment.doctorName}</p></div>
        <div class="field"><label>Appointment Type</label><p>${appointment.type}</p></div>
        <div class="field"><label>Date &amp; Time</label><p>${appointment.date} at ${appointment.time}</p></div>
      </div>
      <div class="field" style="margin-top:12px">
        <label>Status</label>
        <p><span class="badge ${statusClass}">${appointment.status}</span></p>
      </div>
    </div>

    <div class="section" style="background:#f0f9ff; border-radius:8px; padding:12px 16px; border:1px solid #bae6fd;">
      <p style="font-size:12px; color:#0369a1;">📍 Please arrive 10 minutes before your scheduled time. Bring a valid photo ID and any previous medical reports.</p>
    </div>

    <div class="footer">
      <span>${HOSPITAL_NAME} — Appointment Confirmation</span>
      <span>Appt ID: ${appointment.id}</span>
    </div>
  `
  openPrintWindow(`Appointment — ${appointment.patientName}`, body)
}
