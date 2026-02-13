"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      router.push("/login")
    }
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("token")
    router.push("/login")
  }

  return (
    <div className="flex min-h-screen">
      
      {/* Sidebar */}
      <div className="w-64 bg-gray-900 text-white p-6">
        <h2 className="text-xl font-bold mb-6">Mini SIS</h2>

        <nav className="flex flex-col space-y-3">
        <Link className="hover:text-gray-300" href="/dashboard">
            Dashboard
        </Link>
        <Link className="hover:text-gray-300" href="/dashboard/students">
            Students
        </Link>
        <Link className="hover:text-gray-300" href="/dashboard/courses">
            Courses
        </Link>
        <Link className="hover:text-gray-300" href="/dashboard/reservations">
            Reservations
        </Link>

        </nav>


        <button
          onClick={handleLogout}
          className="mt-10 bg-red-500 px-4 py-2 rounded"
        >
          Logout
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 p-10 bg-gray-100">
        {children}
      </div>
    </div>
  )
}
