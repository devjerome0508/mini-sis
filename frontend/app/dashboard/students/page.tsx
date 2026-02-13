"use client"

import { useEffect, useState } from "react"
import axios from "axios"

export default function StudentsPage() {
  const API = "http://localhost:3002/api" // Backend base URL

  const [students, setStudents] = useState<any[]>([])
  const [courses, setCourses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Modal & Form State
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    student_no: "",
    birth_date: "",
    course_id: ""
  })

  // Fetch Students
  const fetchStudents = async () => {
    try {
      const token = localStorage.getItem("token")
      if (!token) return

      const res = await axios.get(`${API}/students`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setStudents(res.data)
    } catch (err: any) {
      console.error("Fetch students error:", err.response?.data || err.message)
    } finally {
      setLoading(false)
    }
  }

  // Fetch Courses for dropdown
  const fetchCourses = async () => {
    try {
      const res = await axios.get(`${API}/courses`)
      setCourses(res.data)
    } catch (err) {
      console.error("Fetch courses failed", err)
    }
  }

  useEffect(() => {
    fetchStudents()
    fetchCourses()
  }, [])

  // Handle Create / Update
  const handleSubmit = async () => {
    try {
      const token = localStorage.getItem("token")
      if (!token) return

      if (!form.course_id) {
        alert("Please select a course")
        return
      }

      if (editingId) {
        // Update student
        await axios.patch(`${API}/students/${editingId}`, form, {
          headers: { Authorization: `Bearer ${token}` },
        })
      } else {
        // Create student
        await axios.post(`${API}/students`, form, {
          headers: { Authorization: `Bearer ${token}` },
        })
      }

      setShowModal(false)
      setEditingId(null)
      setForm({
        first_name: "",
        last_name: "",
        email: "",
        student_no: "",
        birth_date: "",
        course_id: ""
      })
      fetchStudents()
    } catch (err: any) {
      console.error("Submit error:", err.response?.data || err.message)
      alert("Operation failed. Check console for details.")
    }
  }

  // Handle Edit
  const handleEdit = (student: any) => {
    setEditingId(student.id)
    setForm({
      first_name: student.first_name,
      last_name: student.last_name,
      email: student.email || "",
      student_no: student.student_no,
      birth_date: student.birth_date.split("T")[0], // YYYY-MM-DD
      course_id: student.course_id
    })
    setShowModal(true)
  }

  // Handle Delete
  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this student?")) return
    try {
      const token = localStorage.getItem("token")
      if (!token) return

      await axios.delete(`${API}/students/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      fetchStudents()
    } catch (err: any) {
      console.error("Delete error:", err.response?.data || err.message)
      alert("Delete failed. Check console for details.")
    }
  }

  if (loading) return <p>Loading students...</p>

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Students Management</h1>

      <button
        onClick={() => { setShowModal(true); setEditingId(null) }}
        className="bg-blue-600 text-white px-4 py-2 rounded mb-4"
      >
        Add Student
      </button>

      <div className="bg-white shadow rounded-lg p-6">
        <table className="w-full">
          <thead>
            <tr className="border-b">
              <th className="text-left py-3">ID</th>
              <th className="text-left py-3">First Name</th>
              <th className="text-left py-3">Last Name</th>
              <th className="text-left py-3">Email</th>
              <th className="text-left py-3">Course</th>
              <th className="text-left py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center py-3">
                  No students found
                </td>
              </tr>
            )}
            {students.map((student) => (
              <tr key={student.id} className="border-b">
                <td className="py-3">{student.id}</td>
                <td className="py-3">{student.first_name}</td>
                <td className="py-3">{student.last_name}</td>
                <td className="py-3">{student.email}</td>
                <td className="py-3">{student.course?.name}</td>
                <td className="py-3">
                  <button
                    onClick={() => handleEdit(student)}
                    className="bg-yellow-500 text-white px-3 py-1 rounded mr-2"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(student.id)}
                    className="bg-red-500 text-white px-3 py-1 rounded"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded w-96">
            <h2 className="text-xl mb-4">{editingId ? "Edit Student" : "Add Student"}</h2>

            <input
              placeholder="First Name"
              className="border p-2 w-full mb-2"
              value={form.first_name}
              onChange={(e) => setForm({...form, first_name: e.target.value})}
            />
            <input
              placeholder="Last Name"
              className="border p-2 w-full mb-2"
              value={form.last_name}
              onChange={(e) => setForm({...form, last_name: e.target.value})}
            />
            <input
              placeholder="Student No"
              className="border p-2 w-full mb-2"
              value={form.student_no}
              onChange={(e) => setForm({...form, student_no: e.target.value})}
            />
            <input
              placeholder="Email"
              className="border p-2 w-full mb-2"
              value={form.email}
              onChange={(e) => setForm({...form, email: e.target.value})}
            />
            <input
              type="date"
              className="border p-2 w-full mb-2"
              value={form.birth_date}
              onChange={(e) => setForm({...form, birth_date: e.target.value})}
            />
            <select
              className="border p-2 w-full mb-2"
              value={form.course_id}
              onChange={(e) => setForm({...form, course_id: e.target.value})}
            >
              <option value="">Select Course</option>
              {courses.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>

            <div className="flex justify-end">
              <button
                onClick={handleSubmit}
                className="bg-green-600 text-white px-4 py-2 rounded mr-2"
              >
                Save
              </button>
              <button
                onClick={() => setShowModal(false)}
                className="bg-gray-400 px-4 py-2 rounded"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
