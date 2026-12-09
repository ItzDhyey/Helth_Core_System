import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const prescriptions = await prisma.prescription.findMany({
      orderBy: { date: 'desc' },
      include: {
        patient: {
          select: { name: true }
        },
      }
    });

    const formattedPrescriptions = prescriptions.map((p) => ({
      id: p.id,
      date: p.date,
      patientName: p.patient.name,
      diagnosis: p.diagnosis,
      medicines: p.medicines, 
      notes: p.notes
    }));

    return NextResponse.json(formattedPrescriptions);
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { patientId, date, diagnosis, medicines, notes } = body;

    if (!patientId || !date || !diagnosis || !medicines || medicines.length === 0) {
      return NextResponse.json(
        { error: "Missing required fields: patientId, date, diagnosis, and at least one medicine." },
        { status: 400 }
      );
    }

    const prescription = await prisma.prescription.create({
      data: {
        patientId,
        date,
        diagnosis,
        medicines,       // Prisma stores this as Json
        notes: notes || null,
      },
    });

    return NextResponse.json(prescription, { status: 201 });
  } catch (error) {
    console.error("Error creating prescription:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}