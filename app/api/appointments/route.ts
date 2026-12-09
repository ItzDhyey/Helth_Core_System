import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const appointments = await prisma.appointment.findMany({
      include: {
        patient: true,
        doctor: true,
        parentAppointment: true,
        followUps: true,
      },
      orderBy: { 
        date: 'desc' 
      },
    });
    return NextResponse.json(appointments, { status: 200 });
  } catch (error: any) {
    // This will show you the EXACT database error in your VS Code terminal
    console.error("DEBUG_APPOINTMENTS_GET_ERROR:", error.message);
    return NextResponse.json({ error: "Database connection failed" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { patientId, doctorId, date, time, type, parentId } = body;

    if (!patientId || !doctorId || !date || !time || !type) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    const newAppointment = await prisma.appointment.create({
      data: {
        patientId,
        doctorId,
        date,
        time,
        type,
        status: "SCHEDULED",
        ...(parentId ? { parentId } : {}),
      },
    });

    return NextResponse.json(newAppointment, { status: 201 });
  } catch (error: any) {
    console.error("DEBUG_APPOINTMENTS_POST_ERROR:", error.message);
    return NextResponse.json({ error: "Failed to create appointment" }, { status: 500 });
  }
}