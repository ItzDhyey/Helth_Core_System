import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    // We only want users whose role is DOCTOR
    const doctors = await prisma.user.findMany({
      where: {
        role: 'DOCTOR'
      },
      select: {
        id: true,
        name: true,
      }
    });

    return NextResponse.json(doctors);
  } catch (error) {
    console.error("DOCTORS_FETCH_ERROR:", error);
    return NextResponse.json({ error: "Failed to fetch doctors" }, { status: 500 });
  }
}