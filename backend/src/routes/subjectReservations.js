import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export default async function reservationRoutes(app) {
  // -------------------
  // Create a reservation
  // -------------------
  app.post('/reservations', { preHandler: [app.authenticate] }, async (req, reply) => {
    const { student_id, subject_id } = req.body

    // 1️⃣ Check student exists
    const student = await prisma.student.findUnique({ where: { id: student_id } })
    if (!student) {
      return reply.code(404).send({ message: 'Student not found' })
    }

    // 2️⃣ Check subject exists
    const subject = await prisma.subject.findUnique({ where: { id: subject_id } })
    if (!subject) {
      return reply.code(404).send({ message: 'Subject not found' })
    }

    // 3️⃣ Ensure student and subject are in the same course
    if (student.course_id !== subject.course_id) {
      return reply.code(400).send({ message: 'Student and subject course mismatch' })
    }

    // 4️⃣ Prevent duplicate reservation
    const existing = await prisma.subjectReservation.findUnique({
      where: {
        student_id_subject_id: {
          student_id,
          subject_id,
        },
      },
    })

    if (existing) {
      return reply.code(400).send({ message: 'Subject already reserved' })
    }

    // 5️⃣ Create reservation
    const reservation = await prisma.subjectReservation.create({
      data: {
        student_id,
        subject_id,
        status: 'reserved',
      },
    })

    return reply.code(201).send(reservation)
  })

  // -------------------
  // Get all reservations for a student
  // -------------------
  app.get('/students/:id/reservations', { preHandler: [app.authenticate] }, async (req) => {
    const student_id = req.params.id

    const reservations = await prisma.subjectReservation.findMany({
      where: { student_id },
      include: { subject: true },
    })

    return reservations
  })

  // -------------------
  // Cancel a reservation
  // -------------------
  app.delete('/reservations/:id', { preHandler: [app.authenticate] }, async (req, reply) => {
    const id = req.params.id

    const reservation = await prisma.subjectReservation.findUnique({ where: { id } })
    if (!reservation) {
      return reply.code(404).send({ message: 'Reservation not found' })
    }

    await prisma.subjectReservation.delete({ where: { id } })
    return { message: 'Reservation cancelled' }
  })
}
