# Health Core System (Hospital Management UI)

A full-stack Hospital Management System built with **Next.js (App Router)**, **React**, **Tailwind CSS**, **Radix UI**, **Prisma 7**, and **PostgreSQL**.

## Features

- **Role-Based Access Control (RBAC):** Supports `ADMIN`, `DOCTOR`, and `RECEPTIONIST` views and navigation.
- **Dashboard & Analytics:** Live KPI metrics (total patients, paid revenue, today's appointments, pending appointments) and visual reports.
- **Patients Management:** Create, view, edit, and search patient profiles with blood type, allergies, and medical history.
- **Appointments & Follow-Ups:** Book appointments, assign doctors, track status, and schedule linked follow-up visits.
- **Prescriptions:** Create and print multi-medicine prescriptions linked to patient diagnoses.
- **Medical Records:** Searchable patient clinical summaries with allergy alerts, visit counts, and PDF/print export.
- **Billing & Invoices:** Generate itemized invoices with automatic tax calculation and printable invoice views.

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **UI:** Tailwind CSS v4, Radix UI, Lucide Icons, Recharts
- **Database & ORM:** PostgreSQL + Prisma 7 (`@prisma/client`, `@prisma/adapter-pg`)
- **Validation:** Zod & React Hook Form

## Getting Started

### 1. Install Dependencies
```bash
npm install
```
*(This also runs `prisma generate` via the `postinstall` script.)*

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and set your PostgreSQL connection string:
```bash
cp .env.example .env
```
Update `DATABASE_URL` in `.env`:
```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE_NAME"
```

### 3. Setup & Seed the Database
```bash
npx prisma db push
npx prisma generate
npx prisma db seed
```

### 4. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

## Demo Login Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| Admin | `admin@hospital.com` | `admin123` |
| Doctor | `doctor@hospital.com` | `doctor123` |
| Doctor | `doctor2@hospital.com` | `doctor456` |
| Receptionist | `frontdesk@hospital.com` | `receptionist123` |
