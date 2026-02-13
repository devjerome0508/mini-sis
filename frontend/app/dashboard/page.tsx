"use client"

import { useEffect, useState } from "react"
import axios from "axios"

export default function DashboardPage() {
  const [stats, setStats] = useState({
    students: 0,
    courses: 0,
    subjects: 0,
    reservations: 0,
  })

  useEffect(() => {
  const fetchStats = async () => {
    try {
      const token = localStorage.getItem("token")
      console.log("TOKEN BEING SENT:", token)

      const response = await axios.get(
        "http://localhost:3002/dashboard/stats",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      setStats(response.data)
    } catch (error: any) {
      console.error("ERROR RESPONSE:", error.response?.data)
    }
  }

  fetchStats()
}, [])


  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">
        Dashboard Overview
      </h1>

      <div className="grid grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded shadow">
          <h2 className="text-gray-500">Students</h2>
          <p className="text-3xl font-bold">{stats.students}</p>
        </div>

        <div className="bg-white p-6 rounded shadow">
          <h2 className="text-gray-500">Courses</h2>
          <p className="text-3xl font-bold">{stats.courses}</p>
        </div>

        <div className="bg-white p-6 rounded shadow">
          <h2 className="text-gray-500">Subjects</h2>
          <p className="text-3xl font-bold">{stats.subjects}</p>
        </div>

        <div className="bg-white p-6 rounded shadow">
          <h2 className="text-gray-500">Reservations</h2>
          <p className="text-3xl font-bold">{stats.reservations}</p>
        </div>
      </div>
    </div>
  )
}
