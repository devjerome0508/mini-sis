import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export default async function gradeRoutes(app) {

  // -------------------------------
  // POST /grades — Upsert grade
  // -------------------------------
  app.post('/grades', {
    preHandler: [app.authenticate]
  }, async (req, reply) => {
    try {
      const { student_id, subject_id, prelim, midterm, finals } = req.body

      // 1️⃣ Find student
      const student = await prisma.student.findUnique({
        where: { id: student_id }
      })
      if (!student) return reply.code(404).send({ message: 'Student not found' })

      // 2️⃣ Find subject
      const subject = await prisma.subject.findUnique({
        where: { id: subject_id }
      })
      if (!subject) return reply.code(404).send({ message: 'Subject not found' })

      // 3️⃣ Validate course match
      if (student.course_id !== subject.course_id) {
        return reply.code(400).send({
          message: 'Student and subject course mismatch'
        })
      }

      // 4️⃣ Compute final grade
      const final_grade = (prelim + midterm + finals) / 3
      const remarks = final_grade >= 75 ? 'PASSED' : 'FAILED'

      // 5️⃣ Upsert grade (prevents duplicates)
      const grade = await prisma.grade.upsert({
        where: {
          student_id_subject_id_course_id: {
            student_id,
            subject_id,
            course_id: student.course_id
          }
        },
        update: {
          prelim,
          midterm,
          finals,
          final_grade,
          remarks
        },
        create: {
          student_id,
          subject_id,
          course_id: student.course_id,
          prelim,
          midterm,
          finals,
          final_grade,
          remarks,
          encoded_by_user_id: req.user.id
        }
      })

      return reply.code(200).send(grade)

    } catch (error) {
      console.error(error)
      return reply.code(500).send({ message: 'Internal Server Error' })
    }
  })


  // -------------------------------
  // GET /grades — Filter grades
  // -------------------------------
  app.get('/grades', {
    preHandler: [app.authenticate]
  }, async (req, reply) => {
    try {
      const { courseId, subjectId, studentId } = req.query

      const grades = await prisma.grade.findMany({
        where: {
          course_id: courseId || undefined,
          subject_id: subjectId || undefined,
          student_id: studentId || undefined
        }
      })

      return reply.code(200).send(grades)
    } catch (error) {
      console.error(error)
      return reply.code(500).send({ message: 'Internal Server Error' })
    }
  })
}
