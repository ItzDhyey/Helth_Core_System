// app/api/dashboard/stats/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    // 1. Total Patients
    const totalPatients = await prisma.patient.count();

    // 2. Total Revenue (Sum of all 'paid' bills)
    const revenueData = await prisma.bill.aggregate({
      where: { status: 'paid' },
      _sum: { total: true }
    });

    // 3. Pending Appointments (Scheduled)
    const pendingAppointments = await prisma.appointment.count({
      where: { status: 'scheduled' }
    });

    // 4. Today's Appointments (Based on current date)
    const today = new Date().toISOString().split('T')[0];
    const todayAppointments = await prisma.appointment.count({
      where: { date: today }
    });

    return NextResponse.json({
      totalPatients,
      totalRevenue: revenueData._sum.total || 0,
      pendingAppointments,
      todayAppointments
    });
  } catch (error) {
    console.error("DASHBOARD STATS ERROR:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}