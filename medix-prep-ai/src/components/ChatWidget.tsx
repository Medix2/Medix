import { useState } from 'react';
import { MessageSquare, Mic, X, Minus, Maximize2, GraduationCap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ChatInterface } from './ChatInterface';
import { LiveInterface } from './LiveInterface';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'live'>('chat');

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="mb-4 w-[400px] h-[600px] bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="bg-indigo-600 p-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-white/20 p-2 rounded-lg">
                  <GraduationCap size={24} />
                </div>
                <div>
                  <h2 className="font-bold text-lg leading-tight">Medix Prep AI</h2>
                  <p className="text-xs text-indigo-100">MDCAT & Military Exam Coach</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 hover:bg-white/10 rounded-md transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-slate-200 bg-slate-50">
              <button
                onClick={() => setActiveTab('chat')}
                className={cn(
                  "flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 transition-colors relative",
                  activeTab === 'chat' ? "text-indigo-600" : "text-slate-500 hover:text-slate-700"
                )}
              >
                <MessageSquare size={16} />
                Chat
                {activeTab === 'chat' && (
                  <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600" />
                )}
              </button>
              <button
                onClick={() => setActiveTab('live')}
                className={cn(
                  "flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 transition-colors relative",
                  activeTab === 'live' ? "text-indigo-600" : "text-slate-500 hover:text-slate-700"
                )}
              >
                <Mic size={16} />
                Live Voice
                {activeTab === 'live' && (
                  <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600" />
                )}
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-hidden">
              {activeTab === 'chat' ? <ChatInterface /> : <LiveInterface />}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Trigger Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-16 h-16 rounded-full flex items-center justify-center shadow-xl transition-colors",
          isOpen ? "bg-slate-800 text-white" : "bg-indigo-600 text-white"
        )}
      >
        {isOpen ? <X size={28} /> : <MessageSquare size={28} />}
      </motion.button>
    </div>
  );
}
