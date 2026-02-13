import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // -------------------
  // ADMIN USER (Safe Upsert)
  // -------------------
  const hashedPassword = await bcrypt.hash('admin123', 10)

  await prisma.user.upsert({
    where: { email: 'admin@school.com' },
    update: {
      password_hash: hashedPassword, // ensures password is always correct
      role: 'ADMIN'
    },
    create: {
      email: 'admin@school.com',
      password_hash: hashedPassword,
      role: 'ADMIN'
    }
  })

  console.log('✅ Admin created or updated')

  // -------------------
  // COURSES
  // -------------------
  await prisma.course.createMany({
    data: [
      { code: 'BSCS', name: 'Computer Science', description: 'CS Course' },
      { code: 'BSIT', name: 'Information Technology', description: 'IT Course' },
      { code: 'BSBA', name: 'Business Administration', description: 'Business Course' },
    ],
    skipDuplicates: true,
  })

  console.log('✅ Courses seeded')

  const courses = await prisma.course.findMany()

  // -------------------
  // SUBJECTS
  // -------------------
  for (const course of courses) {
    await prisma.subject.createMany({
      data: [
        {
          course_id: course.id,
          code: 'SUB1',
          title: 'Introduction',
          units: 3,
        },
        {
          course_id: course.id,
          code: 'SUB2',
          title: 'Advanced Concepts',
          units: 3,
        },
      ],
      skipDuplicates: true,
    })
  }

  console.log('✅ Subjects seeded')

  // -------------------
  // STUDENTS (20 sample)
  // -------------------
  const students = []

  for (let i = 1; i <= 20; i++) {
    const randomCourse = courses[i % courses.length]

    students.push({
      student_no: `2024-00${i}`,
      first_name: `First${i}`,
      last_name: `Last${i}`,
      email: `student${i}@school.com`,
      birth_date: new Date('2000-01-01'),
      course_id: randomCourse.id,
    })
  }

  await prisma.student.createMany({
    data: students,
    skipDuplicates: true,
  })

  console.log('✅ Students seeded')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
