export default async function dashboardRoutes(app) {

  app.get(
    '/dashboard/stats',
    { preHandler: [app.authenticate] },  // 👈 PROTECT ROUTE
    async (request, reply) => {

      const students = await app.prisma.student.count()
      const courses = await app.prisma.course.count()
      const subjects = await app.prisma.subject.count()
      const reservations = await app.prisma.subjectReservation.count()

      return {
        students,
        courses,
        subjects,
        reservations
      }
    }
  )
}
