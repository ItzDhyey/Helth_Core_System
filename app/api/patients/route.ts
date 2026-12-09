import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

// GET: Fetches all patients to display in the DataTable AND the Edit Form
export async function GET() {
  try {
    const patients = await prisma.patient.findMany({
      orderBy: { id: 'desc' }, 
      include: {
        appointments: {
          orderBy: { date: 'desc' },
          take: 1
        }
      }
    });

    const formattedPatients = patients.map((p) => ({
      id: p.id,
      name: p.name,
      age: p.age,
      gender: p.gender,
      phone: p.phone,
      email: p.email || "",
      address: p.address || "",
      bloodType: p.bloodType || "O+",
      allergies: p.allergies || "",
      lastVisit: p.appointments.length > 0 ? p.appointments[0].date : "New Patient"
    }));

    return NextResponse.json(formattedPatients);
  } catch (error: any) {
    console.error("DEBUG PATIENTS GET API:", error.message);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// POST: Receives data from the Add Patient Form and saves it to PostgreSQL
export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // We validate that mandatory fields are present before hitting the DB
    if (!body.name || !body.phone || !body.email) {
       return NextResponse.json({ error: "Name, Phone, and Email are required." }, { status: 400 });
    }

    // Create the patient in Prisma
    const newPatient = await prisma.patient.create({
      data: {
        name: body.name,
        age: Number(body.age), 
        gender: body.gender,
        phone: body.phone,
        email: body.email, 
        address: body.address || "", 
        bloodType: body.bloodType || "O+",
        medicalHistory: body.medicalHistory || "",
        allergies: body.allergies || null,
      }
    });

    return NextResponse.json(newPatient, { status: 201 });
  } catch (error: any) {
    console.error("Error creating patient:", error.message);
    
    // Check for unique constraint errors (e.g., duplicate email)
    if (error.code === 'P2002') {
      return NextResponse.json({ error: "A patient with this email already exists." }, { status: 400 });
    }

    return NextResponse.json({ error: "Failed to create patient record." }, { status: 500 });
  }
}