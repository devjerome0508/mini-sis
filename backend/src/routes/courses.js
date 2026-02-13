import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export default async function (app, opts) {
  // Get all courses
  app.get("/courses", async () => {
    const courses = await prisma.course.findMany()
    return courses
  })

  // Get single course
  app.get("/courses/:id", async (req) => {
    const course = await prisma.course.findUnique({
      where: { id: req.params.id },
    })
    return course
  })

  // Create course
  app.post("/courses", async (req) => {
    const { code, name, description } = req.body
    const course = await prisma.course.create({
      data: { code, name, description },
    })
    return course
  })

  // Update course
  app.patch("/courses/:id", async (req) => {
    const { code, name, description } = req.body
    const course = await prisma.course.update({
      where: { id: req.params.id },
      data: { code, name, description },
    })
    return course
  })

  // Delete course
  app.delete("/courses/:id", async (req) => {
    await prisma.course.delete({ where: { id: req.params.id } })
    return { message: "Course deleted" }
  })
}
