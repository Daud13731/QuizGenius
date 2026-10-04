import { useState } from 'react'
import { motion } from 'framer-motion'
import { CourseSection, CreateCourseModal, useCourses } from '../../components/teacher/CourseManager'
import TeacherSidebar from '../../components/teacher/TeacherSidebar'

export default function TeacherCourses() {
  const [showCreateCourse, setShowCreateCourse] = useState(false)
  const { courses, loading, loadError, reload } = useCourses()

  return (
    <div className="min-h-screen flex" style={{ background: '#0A0A0F' }}>
      <TeacherSidebar />

      <main className="flex-1 md:ml-64 pt-0">
        <div className="p-6 md:px-4 md:py-8" style={{ background: '#0A0A0F' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-3xl font-bold text-white">My Courses</h1>
            <p className="text-[#94A3B8] mt-1">
              Create courses and share the course code with your students.
            </p>
          </motion.div>

          <CourseSection
            courses={courses}
            loading={loading}
            loadError={loadError}
            onCreateCourse={() => setShowCreateCourse(true)}
            showOpenAction
          />
        </div>
      </main>

      <CreateCourseModal
        isOpen={showCreateCourse}
        onClose={() => setShowCreateCourse(false)}
        onCreated={reload}
      />
    </div>
  )
}