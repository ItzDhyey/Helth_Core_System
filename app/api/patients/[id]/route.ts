// app/api/patients/[id]/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

type Props = {
  params: Promise<{ id: string }>
}

// 1. GET: Fetch a single patient with ALL their history
export async function GET(request: Request, props: Props) {
  try {
    const params = await props.params;
    const id = params.id;

    const patient = await prisma.patient.findUnique({
      where: { id: id },
      include: {
        // We include these so the Profile Page has data for all tabs
        appointments: {
          orderBy: { date: 'desc' }
        },
        prescriptions: {
          orderBy: { date: 'desc' }
        },
        bills: {
          orderBy: { date: 'desc' }
        }
      }
    });

    if (!patient) {
      return NextResponse.json({ error: "Patient not found" }, { status: 404 });
    }

    return NextResponse.json(patient);
  } catch (error) {
    console.error("DEBUG GET PATIENT ERROR:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// 2. PUT: Update patient details
export async function PUT(request: Request, props: Props) {
  try {
    const params = await props.params;
    const id = params.id;
    
    const body = await request.json();

    // Clean up the email. Force empty strings to be null to avoid unique constraint errors.
    const cleanEmail = body.email && body.email.trim() !== "" ? body.email.trim() : null;

    const updatedPatient = await prisma.patient.update({
      where: { id: id },
      data: {
        name: body.name,
        age: Number(body.age),
        gender: body.gender,
        phone: body.phone,
        email: cleanEmail,
        address: body.address || null,
        bloodType: body.bloodType || null,
        allergies: body.allergies && body.allergies.trim() !== "" ? body.allergies.trim() : null,
      }
    });

    return NextResponse.json(updatedPatient, { status: 200 });
  } catch (error: any) {
    console.error("DEBUG UPDATE ERROR:", error);
    
    // Catch Prisma Unique Constraint error (P2002) for email or phone
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: "This email or phone number is already registered to another patient." }, 
        { status: 400 } 
      );
    }

    return NextResponse.json({ error: "Failed to update patient" }, { status: 500 });
  }
}