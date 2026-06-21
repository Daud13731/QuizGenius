import { Calendar, User } from 'lucide-react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

export default function Blog() {
  const posts = [
    {
      id: 1,
      title: 'How AI is Revolutionizing Quiz Creation in Education',
      excerpt: 'Discover how artificial intelligence is transforming the way educators create assessments, saving time while improving quality.',
      category: 'AI Education',
      date: 'April 15, 2025',
      author: 'Daud Khan',
      readTime: '5 min read',
      image: null
    },
    {
      id: 2,
      title: '5 Tips for Creating Effective Multiple Choice Questions',
      excerpt: 'Learn the best practices for writing MCQs that accurately assess student understanding and promote better learning.',
      category: 'Teaching Tips',
      date: 'April 10, 2025',
      author: 'Rayan Malik',
      readTime: '7 min read',
      image: null
    },
    {
      id: 3,
      title: 'The Future of AI in Classrooms: What to Expect',
      excerpt: 'A deep dive into the emerging trends in educational technology and how AI-powered tools will shape classroom learning.',
      category: 'EdTech',
      date: 'April 5, 2025',
      author: 'Daud Khan',
      readTime: '6 min read',
      image: null
    },
    {
      id: 4,
      title: 'Understanding Our Multi-Agent AI Architecture',
      excerpt: 'An inside look at how four specialized AI agents work together to generate high-quality quiz questions.',
      category: 'Technology',
      date: 'March 28, 2025',
      author: 'Rayan Malik',
      readTime: '8 min read',
      image: null
    },
    {
      id: 5,
      title: 'How to Engage Students with AI-Generated Quizzes',
      excerpt: 'Strategies for using AI-powered assessments to increase student engagement and improve learning outcomes.',
      category: 'Teaching Tips',
      date: 'March 20, 2025',
      author: 'Daud Khan',
      readTime: '5 min read',
      image: null
    },
    {
      id: 6,
      title: 'QuizGenius Launch: A New Era in Assessment Creation',
      excerpt: 'We are excited to announce the launch of QuizGenius and share our vision for the future of education.',
      category: 'Company',
      date: 'March 15, 2025',
      author: 'Daud Khan',
      readTime: '4 min read',
      image: null
    },
  ]

  const categories = ['All', 'AI Education', 'Teaching Tips', 'EdTech', 'Technology', 'Company']

  return (
    <div style={{ background: '#0A0A0F' }}>
      {/* Hero */}
      <section className="pt-32 pb-20" style={{ background: '#0A0A0F' }}>
        {/* Gradient Orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="gradient-orb gradient-orb-purple w-[600px] h-[600px] -top-40 -left-40 animate-orb-float"></div>
          <div className="gradient-orb gradient-orb-cyan w-[500px] h-[500px] top-1/2 right-0 animate-orb-float" style={{ animationDelay: '-7s' }}></div>
        </div>

        <div className="relative max-w-4xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-h1 font-bold text-white mb-6">
              <span className="bg-gradient-to-r from-[#6366F1] to-cyan-400 bg-clip-text text-transparent">Blog</span>
            </h1>
            <p className="text-lg text-[#94A3B8] max-w-2xl mx-auto">
              Insights, updates, and stories from the QuizGenius team
            </p>
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section className="pb-8" style={{ background: '#0A0A0F' }}>
        <div className="max-w-4xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-wrap justify-center gap-3"
          >
            {categories.map((category, idx) => (
              <button
                key={idx}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  category === 'All'
                    ? 'bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white'
                    : 'bg-[#111118] text-[#94A3B8] border border-white/8 hover:border-[#6366F1]/50'
                }`}
              >
                {category}
              </button>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Posts Grid */}
      <section className="py-12" style={{ background: '#0D0D14' }}>
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post, idx) => (
              <motion.article
                key={post.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="group"
              >
                <Link to={`/blog/${post.id}`} className="block">
                  <div className="glass-card p-6 h-full hover:border-[#6366F1]/40 transition-all">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-medium text-[#818CF8] px-3 py-1 bg-[#6366F1]/10 rounded-full">
                        {post.category}
                      </span>
                      <span className="text-xs text-[#64748B]">{post.readTime}</span>
                    </div>
                    
                    <h2 className="text-lg font-semibold text-white mb-3 group-hover:text-[#818CF8] transition-colors">
                      {post.title}
                    </h2>
                    
                    <p className="text-sm text-[#94A3B8] mb-4 line-clamp-2">
                      {post.excerpt}
                    </p>
                    
                    <div className="flex items-center justify-between pt-4 border-t border-white/8">
                      <div className="flex items-center space-x-2">
                        <User className="w-4 h-4 text-[#64748B]" />
                        <span className="text-xs text-[#64748B]">{post.author}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4 text-[#64748B]" />
                        <span className="text-xs text-[#64748B]">{post.date}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-20" style={{ background: '#0A0A0F' }}>
        <div className="max-w-2xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-card p-10"
          >
            <h2 className="text-2xl font-bold text-white mb-4">Stay Updated</h2>
            <p className="text-[#94A3B8] mb-6">
              Subscribe to our newsletter for the latest insights and updates.
            </p>
            <div className="flex gap-3 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="premium-input flex-1"
              />
              <button className="btn-premium-primary whitespace-nowrap">
                Subscribe
              </button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}