import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export default async function (app, opts) {
  // -----------------------------
  // Get all students
  // -----------------------------
  app.get("/students", async (req, reply) => {
    try {
      const students = await prisma.student.findMany({
        include: { course: true },
      })
      return students
    } catch (err) {
      console.error("Fetch students failed:", err)
      reply.code(500).send({ error: "Failed to fetch students" })
    }
  })

  // -----------------------------
  // Get single student
  // -----------------------------
  app.get("/students/:id", async (req, reply) => {
    try {
      const student = await prisma.student.findUnique({
        where: { id: req.params.id },
        include: { course: true },
      })
      if (!student) {
        return reply.code(404).send({ error: "Student not found" })
      }
      return student
    } catch (err) {
      console.error("Fetch student failed:", err)
      reply.code(500).send({ error: "Failed to fetch student" })
    }
  })

  // -----------------------------
  // Create student
  // -----------------------------
  app.post("/students", async (req, reply) => {
    try {
      const { first_name, last_name, email, student_no, birth_date, course_id } = req.body
      const student = await prisma.student.create({
        data: { first_name, last_name, email, student_no, birth_date, course_id },
      })
      return student
    } catch (err) {
      console.error("Create student failed:", err)
      reply.code(500).send({ error: "Failed to create student" })
    }
  })

  // -----------------------------
  // Update student
  // -----------------------------
  app.patch("/students/:id", async (req, reply) => {
    try {
      const { first_name, last_name, email, student_no, birth_date, course_id } = req.body
      const student = await prisma.student.update({
        where: { id: req.params.id },
        data: { first_name, last_name, email, student_no, birth_date, course_id },
      })
      return student
    } catch (err) {
      console.error("Update student failed:", err)
      reply.code(500).send({ error: "Failed to update student" })
    }
  })

  // -----------------------------
  // Delete student
  // -----------------------------
  app.delete("/students/:id", async (req, reply) => {
    try {
      await prisma.student.delete({ where: { id: req.params.id } })
      return { message: "Student deleted successfully" }
    } catch (err) {
      console.error("Delete student failed:", err)
      reply.code(500).send({ error: "Failed to delete student" })
    }
  })
}
