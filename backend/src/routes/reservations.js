import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export default async function reservationRoutes(app) {

  // Reserve subject
  app.post('/students/:id/reservations', {
    preHandler: [app.authenticate]
  }, async (req, reply) => {

    const { id } = req.params
    const { subjectId } = req.body

    // 1️⃣ Get student
    const student = await prisma.student.findUnique({
      where: { id }
    })

    if (!student) {
      return reply.code(404).send({ message: 'Student not found' })
    }

    // 2️⃣ Get subject
    const subject = await prisma.subject.findUnique({
      where: { id: subjectId }
    })

    if (!subject) {
      return reply.code(404).send({ message: 'Subject not found' })
    }

    // 3️⃣ Validate subject belongs to student's course
    if (subject.course_id !== student.course_id) {
      return reply.code(400).send({
        message: 'Cannot reserve subject outside student course'
      })
    }

    // 4️⃣ Create reservation (unique constraint prevents duplicates)
    const reservation = await prisma.subjectReservation.create({
      data: {
        student_id: student.id,
        subject_id: subject.id,
        status: 'reserved'
      }
    })

    return reservation
  })


  // Cancel reservation
  app.delete('/students/:id/reservations/:reservationId', {
    preHandler: [app.authenticate]
  }, async (req) => {

    const { reservationId } = req.params

    await prisma.subjectReservation.delete({
      where: { id: reservationId }
    })

    return { message: 'Reservation cancelled' }
  })
}
