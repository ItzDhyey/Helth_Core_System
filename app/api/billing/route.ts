import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

// GET: Fetch all bills with patient name for the billing table
export async function GET() {
  try {
    const bills = await prisma.bill.findMany({
      orderBy: { date: 'desc' },
      include: {
        patient: {
          select: { name: true }
        }
      }
    });

    const formattedBills = bills.map((b) => ({
      id: b.id,
      patientName: b.patient.name,
      date: b.date,
      amount: b.total,
      consultationFee: b.consultationFee,
      tax: b.tax,
      status: b.status,
    }));

    return NextResponse.json(formattedBills);
  } catch (error: any) {
    console.error("BILLING_GET_ERROR:", error.message);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { patientId, total, status, date } = body;

    // We calculate simple tax/fee from the total to satisfy the database requirements
    const totalVal = parseFloat(total);
    const taxVal = totalVal * 0.15; // 15% tax
    const feeVal = totalVal - taxVal;

    const newBill = await prisma.bill.create({
      data: {
        patientId,
        consultationFee: feeVal,
        tax: taxVal,
        total: totalVal,
        status: status || "PENDING",
        date: date || new Date().toISOString().split('T')[0]
      }
    });

    return NextResponse.json(newBill, { status: 201 });
  } catch (error: any) {
    console.error("CREATE_BILL_ERROR:", error.message);
    return NextResponse.json({ error: "Failed to create invoice" }, { status: 500 });
  }
}