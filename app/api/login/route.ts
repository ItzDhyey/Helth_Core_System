// app/api/login/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db'; // <-- We import your central connection here!

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    // 1. Make sure they actually typed something
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" }, 
        { status: 400 }
      );
    }

    // 2. Ask Prisma to find the user with this exact email
    const user = await prisma.user.findUnique({
      where: {
        email: email,
      },
    });

    // 3. Check if the user exists AND if the password matches
    if (!user || user.password !== password) {
      return NextResponse.json(
        { error: "Invalid email or password" }, 
        { status: 401 }
      );
    }

    // 4. Success! Return the user data to the frontend
    return NextResponse.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role, // This passes "ADMIN", "DOCTOR", or "RECEPTIONIST"
    }, { status: 200 });

  } catch (error) {
    console.error("Login API Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" }, 
      { status: 500 }
    );
  }
}