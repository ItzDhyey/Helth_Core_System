import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  try {
    const records = await prisma.patient.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { appointments: true, prescriptions: true }
        },
        appointments: {
          orderBy: { date: 'desc' },
          take: 1,
          select: { date: true }
        }
      }
    });

    const formattedRecords = records.map((r) => ({
      id: r.id,
      name: r.name,
      age: r.age,
      bloodType: r.bloodType,
      allergies: r.allergies || null,
      medicalHistory: r.medicalHistory,
      totalVisits: r._count.appointments,
      totalPrescriptions: r._count.prescriptions,
      lastVisit: r.appointments.length > 0 ? r.appointments[0].date : "No visits yet"
    }));

    return NextResponse.json(formattedRecords);
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}