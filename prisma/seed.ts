import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'
import 'dotenv/config'

const connectionString = `${process.env.DATABASE_URL}`
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool as any)
const prisma = new PrismaClient({ adapter })

function formatDate(offsetDays: number): string {
  const d = new Date()
  d.setDate(d.getDate() + offsetDays)
  return d.toISOString().split('T')[0]
}

async function main() {
  console.log('Seeding database with roles and realistic sample data...')

  // --- 1. SEED USERS ---
  await prisma.user.upsert({
    where: { email: 'admin@hospital.com' },
    update: { name: 'Admin User', role: 'ADMIN' },
    create: {
      name: 'Admin User',
      email: 'admin@hospital.com',
      password: 'admin123',
      role: 'ADMIN',
    },
  })

  const doc1 = await prisma.user.upsert({
    where: { email: 'doctor@hospital.com' },
    update: { name: 'Dr. Krishna Sharma', role: 'DOCTOR' },
    create: {
      name: 'Dr. Krishna Sharma',
      email: 'doctor@hospital.com',
      password: 'doctor123',
      role: 'DOCTOR',
    },
  })

  const doc2 = await prisma.user.upsert({
    where: { email: 'doctor2@hospital.com' },
    update: { name: 'Dr. Ananya Mehta', role: 'DOCTOR' },
    create: {
      name: 'Dr. Ananya Mehta',
      email: 'doctor2@hospital.com',
      password: 'doctor456',
      role: 'DOCTOR',
    },
  })

  const doc3 = await prisma.user.upsert({
    where: { email: 'dr.patel@hospital.com' },
    update: { name: 'Dr. Rohan Patel', role: 'DOCTOR' },
    create: {
      name: 'Dr. Rohan Patel',
      email: 'dr.patel@hospital.com',
      password: 'doctor789',
      role: 'DOCTOR',
    },
  })

  await prisma.user.upsert({
    where: { email: 'frontdesk@hospital.com' },
    update: { name: 'Reception Team', role: 'RECEPTIONIST' },
    create: {
      name: 'Reception Team',
      email: 'frontdesk@hospital.com',
      password: 'receptionist123',
      role: 'RECEPTIONIST',
    },
  })

  const doctors = [doc1, doc2, doc3]

  // --- 2. SEED REALISTIC PATIENTS ---
  const patientsData = [
    {
      name: 'Aarav Deshmukh',
      age: 42,
      gender: 'Male',
      phone: '+91 98204 51234',
      email: 'aarav.deshmukh@gmail.com',
      address: '14 Gulmohar Park, Satellite, Ahmedabad',
      bloodType: 'O+',
      medicalHistory: 'Essential hypertension (diagnosed 2021), controlled with lifestyle and medication',
      allergies: 'Penicillin',
    },
    {
      name: 'Priya Nair',
      age: 29,
      gender: 'Female',
      phone: '+91 98451 67890',
      email: 'priya.nair@outlook.com',
      address: '204 Palm Residency, Indiranagar, Bengaluru',
      bloodType: 'A+',
      medicalHistory: 'Mild bronchial asthma since childhood; occasional seasonal rhinitis',
      allergies: 'Dust mites, Sulfa drugs',
    },
    {
      name: 'Rajeshwari Iyer',
      age: 61,
      gender: 'Female',
      phone: '+91 94440 23198',
      email: 'rajeshwari.iyer@yahoo.com',
      address: '78 Besant Avenue, Adyar, Chennai',
      bloodType: 'B+',
      medicalHistory: 'Type 2 Diabetes Mellitus (8 years), mild osteoarthritis of right knee',
      allergies: null,
    },
    {
      name: 'Vikram Malhotra',
      age: 53,
      gender: 'Male',
      phone: '+91 98112 34987',
      email: 'vikram.malhotra@gmail.com',
      address: 'B-42 Defence Colony, New Delhi',
      bloodType: 'AB+',
      medicalHistory: 'Dyslipidemia, history of laparoscopic cholecystectomy (2019)',
      allergies: 'Aspirin',
    },
    {
      name: 'Sneha Kulkarni',
      age: 34,
      gender: 'Female',
      phone: '+91 97654 11209',
      email: 'sneha.kulkarni@gmail.com',
      address: '9 Prabhat Road, Deccan Gymkhana, Pune',
      bloodType: 'O-',
      medicalHistory: 'Hypothyroidism on daily levothyroxine; iron deficiency anemia (resolved)',
      allergies: 'Latex',
    },
    {
      name: 'Mohammed Farhan',
      age: 47,
      gender: 'Male',
      phone: '+91 99890 45612',
      email: 'm.farhan@hotmail.com',
      address: '12 Jubilee Hills Road No. 5, Hyderabad',
      bloodType: 'B-',
      medicalHistory: 'Gastroesophageal reflux disease (GERD), lumbar disc bulge L4-L5',
      allergies: null,
    },
    {
      name: 'Kavita Joshi',
      age: 26,
      gender: 'Female',
      phone: '+91 98250 78341',
      email: 'kavita.joshi@gmail.com',
      address: '305 Shivalik Enclave, Navrangpura, Ahmedabad',
      bloodType: 'A-',
      medicalHistory: 'Recurrent migraine with aura; otherwise healthy',
      allergies: 'Ibuprofen',
    },
    {
      name: 'Suresh Babu',
      age: 67,
      gender: 'Male',
      phone: '+91 94471 89023',
      email: 'sureshbabu.k@gmail.com',
      address: '18 Marine Drive Apartments, Kochi',
      bloodType: 'O+',
      medicalHistory: 'Coronary artery disease (stent placed 2022), Type 2 Diabetes, Hypertension',
      allergies: 'Shellfish',
    },
    {
      name: 'Neha Verma',
      age: 31,
      gender: 'Female',
      phone: '+91 98301 55432',
      email: 'neha.verma@gmail.com',
      address: '56 Salt Lake Sector II, Kolkata',
      bloodType: 'B+',
      medicalHistory: 'Polycystic ovary syndrome (PCOS), Vitamin D deficiency',
      allergies: null,
    },
    {
      name: 'Arjun Singhania',
      age: 39,
      gender: 'Male',
      phone: '+91 98290 66114',
      email: 'arjun.singhania@gmail.com',
      address: '22 Civil Lines, Jaipur',
      bloodType: 'A+',
      medicalHistory: 'Allergic sinusitis, mild sleep apnea',
      allergies: 'Pollen, Peanuts',
    },
    {
      name: 'Meenakshi Sundaram',
      age: 58,
      gender: 'Female',
      phone: '+91 98409 32145',
      email: 'meenakshi.s@yahoo.in',
      address: '41 Anna Nagar West, Chennai',
      bloodType: 'O+',
      medicalHistory: 'Post-menopausal osteopenia, mild hypothyroidism',
      allergies: null,
    },
    {
      name: 'Siddharth Rao',
      age: 24,
      gender: 'Male',
      phone: '+91 99001 74125',
      email: 'siddharth.rao@gmail.com',
      address: '88 Koramangala 4th Block, Bengaluru',
      bloodType: 'AB-',
      medicalHistory: 'Right ankle sprain recovery (2025); no chronic illnesses',
      allergies: 'Amoxicillin',
    },
    {
      name: 'Pooja Chawla',
      age: 45,
      gender: 'Female',
      phone: '+91 98104 90876',
      email: 'pooja.chawla@gmail.com',
      address: '102 Vasant Vihar, New Delhi',
      bloodType: 'A+',
      medicalHistory: 'Stage 1 Hypertension, seasonal allergic conjunctivitis',
      allergies: 'Cephalosporins',
    },
    {
      name: 'Harshvardhan Shah',
      age: 51,
      gender: 'Male',
      phone: '+91 98795 22418',
      email: 'harsh.shah@gmail.com',
      address: '7 Alkapuri Society, Vadodara',
      bloodType: 'B+',
      medicalHistory: 'Gout (hyperuricemia), mild fatty liver',
      allergies: null,
    },
    {
      name: 'Anjali Banerjee',
      age: 36,
      gender: 'Female',
      phone: '+91 98312 67091',
      email: 'anjali.banerjee@outlook.com',
      address: '19 Ballygunge Circular Road, Kolkata',
      bloodType: 'O+',
      medicalHistory: 'Gestational diabetes history (2022), currently normoglycemic',
      allergies: 'Erythromycin',
    },
    {
      name: 'Karanveer Gill',
      age: 28,
      gender: 'Male',
      phone: '+91 98140 53219',
      email: 'karanveer.gill@gmail.com',
      address: '33 Sector 17-C, Chandigarh',
      bloodType: 'A+',
      medicalHistory: 'ACL reconstruction left knee (2023), cleared for sports',
      allergies: null,
    },
    {
      name: 'Divya Menon',
      age: 49,
      gender: 'Female',
      phone: '+91 98950 41236',
      email: 'divya.menon@gmail.com',
      address: '64 Panampilly Nagar, Kochi',
      bloodType: 'B+',
      medicalHistory: 'Chronic kidney stones (nephrolithiasis), recurrent UTI (2024)',
      allergies: 'Ciprofloxacin',
    },
    {
      name: 'Nitin Gadkariya',
      age: 64,
      gender: 'Male',
      phone: '+91 98220 87412',
      email: 'nitin.gadkariya@yahoo.com',
      address: '55 Shivaji Nagar, Nagpur',
      bloodType: 'O-',
      medicalHistory: 'Benign prostatic hyperplasia (BPH), controlled hypertension',
      allergies: 'Codeine',
    },
  ]

  const createdPatients = []
  for (const p of patientsData) {
    const patient = await prisma.patient.upsert({
      where: { email: p.email },
      update: p,
      create: p,
    })
    createdPatients.push(patient)
  }

  // Clear child records so re-running seed does not duplicate them
  await prisma.bill.deleteMany()
  await prisma.prescription.deleteMany()
  await prisma.appointment.deleteMany({ where: { parentId: { not: null } } })
  await prisma.appointment.deleteMany()

  const appointmentSpecs = [
    { pIdx: 0, dIdx: 0, offset: -18, time: '09:30', type: 'Cardiology Follow-up', status: 'completed', followUpOffset: 2, followUpTime: '10:00' },
    { pIdx: 1, dIdx: 1, offset: -14, time: '11:00', type: 'Pulmonology Consultation', status: 'completed', followUpOffset: 0, followUpTime: '16:30' },
    { pIdx: 2, dIdx: 2, offset: -12, time: '10:15', type: 'Diabetes & Endocrinology Review', status: 'completed' },
    { pIdx: 3, dIdx: 0, offset: -10, time: '14:00', type: 'Lipid Profile Review', status: 'completed' },
    { pIdx: 4, dIdx: 1, offset: -9, time: '15:30', type: 'Thyroid Panel Follow-up', status: 'completed' },
    { pIdx: 5, dIdx: 2, offset: -7, time: '12:00', type: 'Orthopedic & Spine Consultation', status: 'completed' },
    { pIdx: 6, dIdx: 1, offset: -6, time: '16:00', type: 'Neurology Migraine Assessment', status: 'cancelled' },
    { pIdx: 7, dIdx: 0, offset: -5, time: '09:00', type: 'Post-Stent Cardiac Checkup', status: 'completed', followUpOffset: 5, followUpTime: '09:30' },
    { pIdx: 8, dIdx: 1, offset: -4, time: '11:30', type: 'General Health Checkup', status: 'completed' },
    { pIdx: 9, dIdx: 2, offset: -3, time: '17:00', type: 'ENT Sinusitis Evaluation', status: 'completed' },
    { pIdx: 10, dIdx: 1, offset: -2, time: '10:00', type: 'Bone Density & Wellness Review', status: 'completed' },
    { pIdx: 11, dIdx: 2, offset: -1, time: '14:30', type: 'Sports Injury Physiotherapy', status: 'completed' },
    { pIdx: 12, dIdx: 0, offset: 0, time: '10:30', type: 'Blood Pressure Monitoring', status: 'scheduled' },
    { pIdx: 13, dIdx: 2, offset: 0, time: '15:00', type: 'Rheumatology & Gout Check', status: 'scheduled' },
    { pIdx: 14, dIdx: 1, offset: 0, time: '17:30', type: 'Preventive Metabolic Screening', status: 'scheduled' },
    { pIdx: 15, dIdx: 2, offset: 1, time: '09:45', type: 'Post-ACL Knee Evaluation', status: 'scheduled' },
    { pIdx: 16, dIdx: 0, offset: 2, time: '11:15', type: 'Nephrology Ultrasound Review', status: 'scheduled' },
    { pIdx: 17, dIdx: 0, offset: 3, time: '10:00', type: 'Urology & BP Follow-up', status: 'scheduled' },
    { pIdx: 6, dIdx: 1, offset: 4, time: '16:15', type: 'Neurology Rescheduled Visit', status: 'scheduled' },
    { pIdx: 3, dIdx: 0, offset: 7, time: '13:30', type: 'Annual Executive Health Check', status: 'scheduled' },
  ]

  for (const spec of appointmentSpecs) {
    const parent = await prisma.appointment.create({
      data: {
        patientId: createdPatients[spec.pIdx].id,
        doctorId: doctors[spec.dIdx].id,
        date: formatDate(spec.offset),
        time: spec.time,
        type: spec.type,
        status: spec.status,
      },
    })

    if (spec.followUpOffset !== undefined && spec.followUpTime) {
      await prisma.appointment.create({
        data: {
          patientId: createdPatients[spec.pIdx].id,
          doctorId: doctors[spec.dIdx].id,
          date: formatDate(spec.followUpOffset),
          time: spec.followUpTime,
          type: `${spec.type} (Follow-up)`,
          status: 'scheduled',
          parentId: parent.id,
        },
      })
    }
  }

  const prescriptionsData = [
    {
      pIdx: 0,
      offset: -18,
      diagnosis: 'Stage 1 Essential Hypertension',
      medicines: [
        { name: 'Telmisartan', dosage: '40mg once daily', duration: '30 days' },
        { name: 'Amlodipine', dosage: '5mg at bedtime', duration: '30 days' },
      ],
      notes: 'Reduce dietary sodium below 2g/day; monitor home BP twice weekly.',
    },
    {
      pIdx: 1,
      offset: -14,
      diagnosis: 'Mild Persistent Bronchial Asthma & Allergic Rhinitis',
      medicines: [
        { name: 'Budesonide + Formoterol Inhaler', dosage: '200/6 mcg 1 puff BID', duration: '30 days' },
        { name: 'Montelukast + Levocetirizine', dosage: '10mg/5mg at night', duration: '15 days' },
      ],
      notes: 'Rinse mouth after inhaler use. Avoid cold air and dust exposure.',
    },
    {
      pIdx: 2,
      offset: -12,
      diagnosis: 'Type 2 Diabetes Mellitus & Knee Osteoarthritis',
      medicines: [
        { name: 'Metformin SR', dosage: '500mg twice daily after meals', duration: '60 days' },
        { name: 'Glimepiride', dosage: '1mg before breakfast', duration: '60 days' },
        { name: 'Paracetamol ER', dosage: '650mg SOS for joint pain', duration: '10 days' },
      ],
      notes: 'Repeat HbA1c and fasting lipid panel before next review.',
    },
    {
      pIdx: 3,
      offset: -10,
      diagnosis: 'Mixed Dyslipidemia',
      medicines: [
        { name: 'Rosuvastatin', dosage: '10mg once daily at night', duration: '45 days' },
        { name: 'Omega-3 Fatty Acid Capsules', dosage: '1000mg once daily', duration: '45 days' },
      ],
      notes: 'Brisk walking 30 mins daily; avoid saturated fats.',
    },
    {
      pIdx: 4,
      offset: -9,
      diagnosis: 'Primary Hypothyroidism',
      medicines: [
        { name: 'Levothyroxine Sodium', dosage: '50mcg empty stomach morning', duration: '90 days' },
      ],
      notes: 'Wait 45 minutes before breakfast or coffee. Repeat TSH in 8 weeks.',
    },
    {
      pIdx: 5,
      offset: -7,
      diagnosis: 'GERD & Lumbar Radiculopathy (L4-L5)',
      medicines: [
        { name: 'Pantoprazole + Domperidone', dosage: '40mg/30mg before breakfast', duration: '14 days' },
        { name: 'Pregabalin + Methylcobalamin', dosage: '75mg/1500mcg at night', duration: '21 days' },
      ],
      notes: 'Avoid bending forward; start supervised core-strengthening physiotherapy.',
    },
    {
      pIdx: 7,
      offset: -5,
      diagnosis: 'Stable Ischemic Heart Disease (Post-PCI)',
      medicines: [
        { name: 'Clopidogrel + Aspirin', dosage: '75mg/75mg once daily after lunch', duration: '90 days' },
        { name: 'Atorvastatin', dosage: '40mg at bedtime', duration: '90 days' },
        { name: 'Metoprolol Succinate', dosage: '25mg once daily', duration: '90 days' },
      ],
      notes: 'Do not miss antiplatelet doses. Report chest tightness immediately.',
    },
    {
      pIdx: 8,
      offset: -4,
      diagnosis: 'PCOS & Vitamin D3 Insufficiency',
      medicines: [
        { name: 'Cholecalciferol (Vitamin D3)', dosage: '60,000 IU once weekly', duration: '8 weeks' },
        { name: 'Myo-Inositol + Folic Acid', dosage: '2000mg once daily', duration: '30 days' },
      ],
      notes: 'Maintain balanced high-protein diet and regular sleep cycle.',
    },
    {
      pIdx: 9,
      offset: -3,
      diagnosis: 'Acute Allergic Rhinosinusitis',
      medicines: [
        { name: 'Fluticasone Furoate Nasal Spray', dosage: '2 sprays each nostril OD', duration: '21 days' },
        { name: 'Fexofenadine', dosage: '120mg once daily', duration: '10 days' },
      ],
      notes: 'Perform saline nasal irrigation twice daily.',
    },
    {
      pIdx: 10,
      offset: -2,
      diagnosis: 'Post-Menopausal Osteopenia',
      medicines: [
        { name: 'Calcium Citrate + Vitamin D3', dosage: '1000mg/500 IU after dinner', duration: '60 days' },
        { name: 'Alendronate Sodium', dosage: '70mg once weekly', duration: '8 weeks' },
      ],
      notes: 'Take Alendronate with full glass of water and remain upright 30 mins.',
    },
    {
      pIdx: 11,
      offset: -1,
      diagnosis: 'Mild Lateral Ankle Ligament Strain',
      medicines: [
        { name: 'Aceclofenac + Paracetamol', dosage: '100/325mg twice daily after food', duration: '5 days' },
        { name: 'Diclofenac Gel', dosage: 'Apply topically TID', duration: '7 days' },
      ],
      notes: 'RICE protocol (Rest, Ice, Compression, Elevation) for 72 hours.',
    },
    {
      pIdx: 12,
      offset: -15,
      diagnosis: 'Newly Diagnosed Mild Hypertension',
      medicines: [
        { name: 'Losartan Potassium', dosage: '25mg once daily', duration: '30 days' },
      ],
      notes: 'Maintain daily blood pressure log.',
    },
    {
      pIdx: 13,
      offset: -11,
      diagnosis: 'Hyperuricemia & Acute Gouty Arthritis',
      medicines: [
        { name: 'Febuxostat', dosage: '40mg once daily', duration: '30 days' },
        { name: 'Colchicine', dosage: '0.5mg twice daily', duration: '5 days' },
      ],
      notes: 'Drink 3L water daily; limit red meat and sugary beverages.',
    },
    {
      pIdx: 14,
      offset: -8,
      diagnosis: 'Post-Gestational Preventive Care',
      medicines: [
        { name: 'Multivitamin with Zinc & Iron', dosage: '1 tablet daily after lunch', duration: '30 days' },
      ],
      notes: 'Fasting blood glucose within normal limits; annual screening advised.',
    },
    {
      pIdx: 16,
      offset: -6,
      diagnosis: 'Right Renal Calculus (4mm) & Urinary Tract Irritation',
      medicines: [
        { name: 'Tamsulosin', dosage: '0.4mg once daily at night', duration: '14 days' },
        { name: 'Potassium Magnesium Citrate Syrup', dosage: '15ml diluted TID', duration: '21 days' },
      ],
      notes: 'Increase oral hydration to 3.5L/day; strain urine and return for USG.',
    },
    {
      pIdx: 17,
      offset: -4,
      diagnosis: 'Benign Prostatic Hyperplasia (BPH)',
      medicines: [
        { name: 'Silodosin', dosage: '8mg once daily after dinner', duration: '30 days' },
      ],
      notes: 'Avoid excess fluids 2 hours before bedtime.',
    },
  ]

  for (const pr of prescriptionsData) {
    await prisma.prescription.create({
      data: {
        patientId: createdPatients[pr.pIdx].id,
        date: formatDate(pr.offset),
        diagnosis: pr.diagnosis,
        medicines: pr.medicines,
        notes: pr.notes,
      },
    })
  }

  const billsData = [
    { pIdx: 0, offset: -18, fee: 800, status: 'paid' },
    { pIdx: 1, offset: -14, fee: 950, status: 'paid' },
    { pIdx: 2, offset: -12, fee: 1200, status: 'paid' },
    { pIdx: 3, offset: -10, fee: 1500, status: 'paid' },
    { pIdx: 4, offset: -9, fee: 750, status: 'paid' },
    { pIdx: 5, offset: -7, fee: 1400, status: 'paid' },
    { pIdx: 6, offset: -6, fee: 600, status: 'cancelled' },
    { pIdx: 7, offset: -5, fee: 2200, status: 'paid' },
    { pIdx: 8, offset: -4, fee: 1100, status: 'paid' },
    { pIdx: 9, offset: -3, fee: 850, status: 'paid' },
    { pIdx: 10, offset: -2, fee: 1350, status: 'paid' },
    { pIdx: 11, offset: -1, fee: 900, status: 'pending' },
    { pIdx: 12, offset: 0, fee: 800, status: 'pending' },
    { pIdx: 13, offset: 0, fee: 1150, status: 'paid' },
    { pIdx: 14, offset: 0, fee: 1000, status: 'pending' },
    { pIdx: 15, offset: -8, fee: 1600, status: 'paid' },
    { pIdx: 16, offset: -6, fee: 1850, status: 'paid' },
    { pIdx: 17, offset: -4, fee: 1250, status: 'pending' },
  ]

  for (const b of billsData) {
    const tax = Number((b.fee * 0.15).toFixed(2))
    const total = Number((b.fee + tax).toFixed(2))
    await prisma.bill.create({
      data: {
        patientId: createdPatients[b.pIdx].id,
        date: formatDate(b.offset),
        consultationFee: b.fee,
        tax,
        total,
        status: b.status,
      },
    })
  }

  console.log('Database seeded successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
    await pool.end()
  })
