import { ChatWidget } from './components/ChatWidget';
import { GraduationCap, BookOpen, ShieldCheck, Trophy, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

export default function App() {
  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans text-slate-900 selection:bg-indigo-100">
      {/* Navigation */}
      <nav className="border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-1.5 rounded-lg text-white">
              <GraduationCap size={24} />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-800">Medix Prep AI</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <a href="#" className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors">Courses</a>
            <a href="#" className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors">Exams</a>
            <a href="#" className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors">Resources</a>
            <button className="bg-indigo-600 text-white px-5 py-2 rounded-full text-sm font-semibold hover:bg-indigo-700 transition-all shadow-md shadow-indigo-200">
              Get Started
            </button>
          </div>
        </div>
      </nav>

      <main>
        {/* Hero Section */}
        <section className="relative pt-20 pb-32 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center max-w-3xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <span className="inline-block px-4 py-1.5 rounded-full bg-indigo-50 text-indigo-600 text-xs font-bold uppercase tracking-wider mb-6">
                  Pakistan's #1 AI Exam Coach
                </span>
                <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 mb-6 leading-[1.1]">
                  Master Your Medical & Military <span className="text-indigo-600">Entrance Exams</span>
                </h1>
                <p className="text-lg text-slate-600 mb-10 leading-relaxed">
                  Personalized guidance for MDCAT, NUMS, AFNS, and AMC. Get instant answers in Urdu and English through our intelligent chat and live voice assistant.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <button className="w-full sm:w-auto px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 flex items-center justify-center gap-2">
                    Start Preparing Now <ArrowRight size={20} />
                  </button>
                  <button className="w-full sm:w-auto px-8 py-4 bg-white text-slate-700 border border-slate-200 rounded-2xl font-bold text-lg hover:bg-slate-50 transition-all">
                    View Exam Guides
                  </button>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Background Decoration */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 pointer-events-none">
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-100 rounded-full blur-[120px] opacity-50" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-50 rounded-full blur-[120px] opacity-50" />
          </div>
        </section>

        {/* Features Grid */}
        <section className="py-24 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
              <div className="space-y-4">
                <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center">
                  <BookOpen size={24} />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Comprehensive Syllabus</h3>
                <p className="text-slate-600 leading-relaxed">
                  Detailed coverage of MDCAT and NUMS curriculum including Biology, Chemistry, Physics, and English.
                </p>
              </div>
              <div className="space-y-4">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center">
                  <ShieldCheck size={24} />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Military Career Paths</h3>
                <p className="text-slate-600 leading-relaxed">
                  Expert guidance for AFNS, AMC, and PAF medical branch admissions and selection processes.
                </p>
              </div>
              <div className="space-y-4">
                <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center">
                  <Trophy size={24} />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Proven Strategies</h3>
                <p className="text-slate-600 leading-relaxed">
                  Learn time management and test-taking techniques from top scorers and educational experts.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section className="py-20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-slate-900 rounded-[32px] p-12 text-center relative overflow-hidden">
              <div className="relative z-10">
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Ready to secure your future?</h2>
                <p className="text-slate-400 mb-10 text-lg max-w-2xl mx-auto">
                  Join thousands of students preparing for their medical and military careers with Medix Prep AI.
                </p>
                <button className="px-10 py-4 bg-white text-slate-900 rounded-2xl font-bold text-lg hover:bg-slate-100 transition-all">
                  Create Free Account
                </button>
              </div>
              {/* Decorative circle */}
              <div className="absolute top-[-50%] right-[-20%] w-[60%] h-[120%] bg-indigo-500/10 rounded-full blur-[80px]" />
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white border-t border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-6">
            <div className="bg-indigo-600 p-1 rounded-md text-white">
              <GraduationCap size={20} />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-800">Medix Prep AI</span>
          </div>
          <p className="text-slate-500 text-sm">
            © {new Date().getFullYear()} Medix Prep AI. Dedicated to the future doctors and officers of Pakistan.
          </p>
        </div>
      </footer>

      {/* The AI Assistant Widget */}
      <ChatWidget />
    </div>
  );
}
