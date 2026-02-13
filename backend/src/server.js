// ------------------- IMPORTS -------------------
import Fastify from "fastify"
import { PrismaClient } from '@prisma/client'
import jwt from "@fastify/jwt"
import cors from "@fastify/cors"
import dotenv from "dotenv"
import authRoutes from "./routes/auth.js"
import courseRoutes from "./routes/courses.js"
import studentRoutes from "./routes/students.js"
import gradeRoutes from './routes/grades.js'
import reservationRoutes from './routes/subjectReservations.js'
import dashboardRoutes from './routes/dashboard.js'



dotenv.config()

// ------------------- CREATE APP -------------------
const app = Fastify({ logger: true })

const prisma = new PrismaClient()

// ------------------- PLUGINS -------------------
// CORS
app.register(cors, { origin: true, credentials: true })

app.decorate('prisma', prisma)

// JWT
app.register(jwt, { secret: process.env.JWT_SECRET })

// ------------------- AUTH HELPER -------------------
app.decorate("authenticate", async (request, reply) => {
  try {
    await request.jwtVerify()
  } catch (err) {
    return reply.status(401).send({ message: "Unauthorized" })
  }
})

// ------------------- ROUTES -------------------
// Auth routes
app.register(authRoutes)

//Dashboard
app.register(dashboardRoutes)

//Reservation
app.register(reservationRoutes)

//Grades
app.register(gradeRoutes)

// Courses CRUD
app.register(courseRoutes, { prefix: "/api" })

// Students CRUD
app.register(studentRoutes, { prefix: "/api" })

// Health check
app.get("/health", async () => {
  return { status: "ok" }
})

// Protected test route
app.get("/protected", { preValidation: [app.authenticate] }, async () => {
  return { message: "You are authenticated!" }
})

// ------------------- START SERVER -------------------
const start = async () => {
  try {
    await app.listen({ port: 3002 }) // <- change if port in use
    console.log("🚀 Server running on http://localhost:3002")
  } catch (err) {
    app.log.error(err)
    process.exit(1)
  }
}

start()
