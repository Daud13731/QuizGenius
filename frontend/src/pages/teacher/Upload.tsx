import { motion } from 'framer-motion'
import QuizGenerator from '../../components/teacher/QuizGenerator'
import TeacherSidebar from '../../components/teacher/TeacherSidebar'

export default function TeacherUpload() {
  return (
    <div className="min-h-screen flex" style={{ background: '#0A0A0F' }}>
      <TeacherSidebar />

      <main className="flex-1 md:ml-64 pt-0">
        <div className="p-4 sm:p-6 lg:px-4 lg:py-8">
          <div className="max-w-5xl mx-auto">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-2xl sm:text-3xl font-bold text-white mb-6 lg:mb-8"
            >
              Create New Quiz with AI
            </motion.h1>

            <QuizGenerator />
          </div>
        </div>
      </main>
    </div>
  )
}