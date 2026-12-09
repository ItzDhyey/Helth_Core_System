import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const patientId = searchParams.get('patientId');

    if (!patientId) {
      return NextResponse.json({ error: "patientId is required" }, { status: 400 });
    }

    const appointments = await prisma.appointment.findMany({
      where: { patientId },
      include: {
        doctor: true,
        parentAppointment: true,
        followUps: true,
      },
      orderBy: { date: 'desc' },
    });

    return NextResponse.json(appointments, { status: 200 });
  } catch (error: any) {
    console.error("PATIENT_HISTORY_ERROR:", error.message);
    return NextResponse.json({ error: "Failed to fetch patient history" }, { status: 500 });
  }
}
