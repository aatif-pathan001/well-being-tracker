import React, { useState, useEffect } from 'react';
import { MoodLog, JournalEntry, SleepLog, FocusSession, ChatMessage, AIAnalysisReport } from './types';
import MoodLogger from './components/MoodLogger';
import JournalLogger from './components/JournalLogger';
import SleepLogger from './components/SleepLogger';
import FocusTimer from './components/FocusTimer';
import CopingStrategies from './components/CopingStrategies';
import AIBuddy from './components/AIBuddy';
import { Sparkles, Brain, Heart, Calendar, Moon, BookOpen, Smile, Award, Activity, RefreshCw, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Default welcome messaging
const DEFAULT_WELCOME_MSG = (timestamp: string): ChatMessage => ({
  id: 'welcome',
  role: 'assistant',
  content: "Greetings, friend! I am your always-available AI Study Buddy. Preparing for competitive exams and entrance tests is a major emotional and mental stamina race. I'm right here with you to validate your hard work, protect your sleep cycles, untangle your journaling doubts, and analyze secret burnout patterns. Let me know how your revisions are progressing today, or simply vent about your pressure!",
  timestamp,
});

export default function App() {
  // Main databases
  const [moodLogs, setMoodLogs] = useState<MoodLog[]>([]);
  const [journals, setJournals] = useState<JournalEntry[]>([]);
  const [sleepLogs, setSleepLogs] = useState<SleepLog[]>([]);
  const [focusSessions, setFocusSessions] = useState<FocusSession[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysisReport | null>(null);

  // Loading states
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isChatting, setIsChatting] = useState(false);

  // Active view section switcher (single view design)
  const [activeTab, setActiveTab] = useState<'buddy' | 'mood' | 'journal' | 'sleep' | 'focus' | 'coping'>('buddy');

  // Load state from localstorage on mount
  useEffect(() => {
    try {
      const storedMood = localStorage.getItem('s_wellbeing_moods');
      const storedJournal = localStorage.getItem('s_wellbeing_journals');
      const storedSleep = localStorage.getItem('s_wellbeing_sleeps');
      const storedFocus = localStorage.getItem('s_wellbeing_focus');
      const storedChat = localStorage.getItem('s_wellbeing_chat');
      const storedAnalysis = localStorage.getItem('s_wellbeing_analysis');

      if (storedMood) setMoodLogs(JSON.parse(storedMood));
      if (storedJournal) setJournals(JSON.parse(storedJournal));
      if (storedSleep) setSleepLogs(JSON.parse(storedSleep));
      if (storedFocus) setFocusSessions(JSON.parse(storedFocus));
      if (storedAnalysis) setAiAnalysis(JSON.parse(storedAnalysis));

      if (storedChat) {
        setChatHistory(JSON.parse(storedChat));
      } else {
        setChatHistory([DEFAULT_WELCOME_MSG(new Date().toISOString())]);
      }
    } catch (e) {
      console.error('Error loading stored logs:', e);
      setChatHistory([DEFAULT_WELCOME_MSG(new Date().toISOString())]);
    }
  }, []);

  // Save updates helper
  const updateStorage = (key: string, data: any) => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      console.error(`Error saving ${key}:`, e);
    }
  };

  // Add handlers
  const handleAddMoodLog = (newLog: Omit<MoodLog, 'id' | 'timestamp'>) => {
    const updated = [
      ...moodLogs,
      {
        ...newLog,
        id: 'mood_' + Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toISOString(),
      },
    ];
    setMoodLogs(updated);
    updateStorage('s_wellbeing_moods', updated);
  };

  const handleDeleteMoodLog = (id: string) => {
    const updated = moodLogs.filter(m => m.id !== id);
    setMoodLogs(updated);
    updateStorage('s_wellbeing_moods', updated);
  };

  const handleAddJournal = (text: string) => {
    const updated = [
      ...journals,
      {
        id: 'journal_' + Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toISOString(),
        text,
        wordCount: text.trim().split(/\s+/).length,
      },
    ];
    setJournals(updated);
    updateStorage('s_wellbeing_journals', updated);
  };

  const handleDeleteJournal = (id: string) => {
    const updated = journals.filter(j => j.id !== id);
    setJournals(updated);
    updateStorage('s_wellbeing_journals', updated);
  };

  const handleAddSleep = (date: string, sleepTime: string, wakeTime: string, quality: number) => {
    // calculate duration
    const [sHr, sMin] = sleepTime.split(':').map(Number);
    const [wHr, wMin] = wakeTime.split(':').map(Number);
    let sleepMin = sHr * 60 + sMin;
    let wakeMin = wHr * 60 + wMin;
    if (wakeMin <= sleepMin) wakeMin += 24 * 60; // overnight
    const hoursSlept = (wakeMin - sleepMin) / 60;

    const updated = [
      ...sleepLogs,
      {
        id: 'sleep_' + Math.random().toString(36).substr(2, 9),
        date,
        sleepTime,
        wakeTime,
        hoursSlept,
        quality,
      },
    ];
    setSleepLogs(updated);
    updateStorage('s_wellbeing_sleeps', updated);
  };

  const handleDeleteSleep = (id: string) => {
    const updated = sleepLogs.filter(s => s.id !== id);
    setSleepLogs(updated);
    updateStorage('s_wellbeing_sleeps', updated);
  };

  const handleAddFocusSession = (durationSeconds: number, subject: string, notes?: string) => {
    const updated = [
      ...focusSessions,
      {
        id: 'focus_' + Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toISOString(),
        durationSeconds,
        subject,
        notes,
      },
    ];
    setFocusSessions(updated);
    updateStorage('s_wellbeing_focus', updated);
  };

  // Conversational API message dispatch
  const handleSendMessage = async (content: string) => {
    // 1. Add user message
    const userMsg: ChatMessage = {
      id: 'msg_' + Math.random().toString(36).substr(2, 9),
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    };
    const updatedChat = [...chatHistory, userMsg];
    setChatHistory(updatedChat);
    updateStorage('s_wellbeing_chat', updatedChat);
    setIsChatting(true);

    try {
      // 2. Fetch server answer proxying Gemini
      const response = await fetch('/api/buddy/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedChat,
          context: {
            moodLogs,
            journals,
            sleepLogs,
            focusSessions
          }
        }),
      });

      if (!response.ok) {
        throw new Error('Problem connecting to AI Buddy server');
      }

      const data = await response.json();
      const assistantMsg: ChatMessage = {
        id: 'msg_' + Math.random().toString(36).substr(2, 9),
        role: 'assistant',
        content: data.text,
        timestamp: new Date().toISOString(),
      };
      
      const nextChat = [...updatedChat, assistantMsg];
      setChatHistory(nextChat);
      updateStorage('s_wellbeing_chat', nextChat);
    } catch (err: any) {
      console.error(err);
      // Fallback
      const errorMsg: ChatMessage = {
        id: 'msg_' + Math.random().toString(36).substr(2, 9),
        role: 'assistant',
        content: "Oh no! I encountered a brief latency block parsing details. Let's take a slow deep inhale together. Is there something specific you'd like to talk through regarding your test preparation?",
        timestamp: new Date().toISOString(),
      };
      const nextChat = [...updatedChat, errorMsg];
      setChatHistory(nextChat);
      updateStorage('s_wellbeing_chat', nextChat);
    } finally {
      setIsChatting(false);
    }
  };

  // Run structured pattern analyzer
  const handleRunAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const response = await fetch('/api/buddy/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          context: {
            moodLogs,
            journals,
            sleepLogs,
            focusSessions
          }
        }),
      });

      if (!response.ok) {
        throw new Error('Pattern analysis failure');
      }

      const report: AIAnalysisReport = await response.json();
      setAiAnalysis(report);
      updateStorage('s_wellbeing_analysis', report);
    } catch (e) {
      console.error(e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Seed sample data helper
  const handleSeedDemoData = () => {
    const demoMoods: MoodLog[] = [
      {
        id: 'm1',
        timestamp: new Date(Date.now() - 3 * 24 * 3600000).toISOString(),
        emoji: '😰',
        label: 'Anxious / Stressed',
        color: 'bg-amber-50 text-amber-700 border-amber-200',
        energyLevel: 4,
        notes: "Mock exam is next week. Scoring horribly in thermodynamics practice papers. Feel terrified I'm wasting time.",
        tags: ['Mock Test pressure', 'Concepts clicked!']
      },
      {
        id: 'm2',
        timestamp: new Date(Date.now() - 2 * 24 * 3600000).toISOString(),
        emoji: '😫',
        label: 'Exhausted / Burnt out',
        color: 'bg-purple-50 text-purple-700 border-purple-200',
        energyLevel: 1,
        notes: "Studied until 3:30 AM memorizing equations. Eyes burning, felt completely drained during school modules.",
        tags: ['Late night study', 'Imposter syn']
      },
      {
        id: 'm3',
        timestamp: new Date(Date.now() - 1 * 24 * 3600000).toISOString(),
        emoji: '😌',
        label: 'Relaxed / Confident',
        color: 'bg-sky-50 text-sky-700 border-sky-200',
        energyLevel: 3,
        notes: "Slept 8 full hours. Actually completed my physics mechanics revisions by 9 PM without panic. Feels good.",
        tags: ['Slept well', 'Concepts clicked!']
      }
    ];

    const demoJournals: JournalEntry[] = [
      {
        id: 'j1',
        timestamp: new Date(Date.now() - 3 * 24 * 3600000).toISOString(),
        text: "I spent hours today crying over mock scorecard. It feels like no matter how much syllabus I cover, I will fail the national cutoff. My peers talk about finishing whole reference volumes, while I am stuck on chapter 5.",
        wordCount: 42
      },
      {
        id: 'j2',
        timestamp: new Date(Date.now() - 1 * 24 * 3600000).toISOString(),
        text: "Today was physically better because I finally shut off my table lamp at 11 PM. I must accept that pushing beyond midnight is self-inflicted torture. Re-solving my mistakes with a calm mind worked.",
        wordCount: 37
      }
    ];

    const demoSleep: SleepLog[] = [
      { id: 's1', date: new Date(Date.now() - 3 * 24 * 3600000).toISOString().split('T')[0], sleepTime: '01:30', wakeTime: '06:30', hoursSlept: 5.0, quality: 2 },
      { id: 's2', date: new Date(Date.now() - 2 * 24 * 3600000).toISOString().split('T')[0], sleepTime: '03:30', wakeTime: '07:00', hoursSlept: 3.5, quality: 1 },
      { id: 's3', date: new Date(Date.now() - 1 * 24 * 3600000).toISOString().split('T')[0], sleepTime: '23:00', wakeTime: '07:00', hoursSlept: 8.0, quality: 5 },
    ];

    const demoFocus: FocusSession[] = [
      { id: 'f1', timestamp: new Date(Date.now() - 3 * 24 * 3600000).toISOString(), durationSeconds: 7200, subject: 'Chemistry Thermodynamics', notes: 'Solving difficult enthalpy problems' },
      { id: 'f2', timestamp: new Date(Date.now() - 2 * 24 * 3600000).toISOString(), durationSeconds: 14400, subject: 'Math Integration Revisions', notes: 'Continuous study, eyes felt very heavy' },
      { id: 'f3', timestamp: new Date(Date.now() - 1 * 24 * 3600000).toISOString(), durationSeconds: 5400, subject: 'Physics Mechanics Revise', notes: 'Slightly happier study slot' },
    ];

    setMoodLogs(demoMoods);
    setJournals(demoJournals);
    setSleepLogs(demoSleep);
    setFocusSessions(demoFocus);

    updateStorage('s_wellbeing_moods', demoMoods);
    updateStorage('s_wellbeing_journals', demoJournals);
    updateStorage('s_wellbeing_sleeps', demoSleep);
    updateStorage('s_wellbeing_focus', demoFocus);
    
    // Clear old analytics to trigger fresh review
    setAiAnalysis(null);
    localStorage.removeItem('s_wellbeing_analysis');
  };

  const handleClearAllHistory = () => {
    if (confirm("Are you sure you want to clear your study wellness logs and start clean?")) {
      setMoodLogs([]);
      setJournals([]);
      setSleepLogs([]);
      setFocusSessions([]);
      setAiAnalysis(null);
      setChatHistory([DEFAULT_WELCOME_MSG(new Date().toISOString())]);
      
      localStorage.removeItem('s_wellbeing_moods');
      localStorage.removeItem('s_wellbeing_journals');
      localStorage.removeItem('s_wellbeing_sleeps');
      localStorage.removeItem('s_wellbeing_focus');
      localStorage.removeItem('s_wellbeing_analysis');
      localStorage.removeItem('s_wellbeing_chat');
    }
  };

  // Simple statistics indicators
  const avgSleep = sleepLogs.length > 0 
    ? (sleepLogs.reduce((acc, s) => acc + s.hoursSlept, 0) / sleepLogs.length).toFixed(1) 
    : 'N/A';
  
  const studyMins = focusSessions.length > 0
    ? (focusSessions.reduce((acc, f) => acc + f.durationSeconds, 0) / 60).toFixed(0)
    : '0';

  const lastMood = moodLogs.length > 0 ? moodLogs[moodLogs.length - 1] : null;

  return (
    <div className="min-h-screen pastel-bg pb-12 transition-all font-sans" id="application-container">
      {/* Visual banner */}
      <header className="bg-white border-b border-stone-100 shadow-xs sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center space-x-2.5">
            <div className="p-2.5 bg-sage-500 rounded-2xl text-white shadow-xs">
              <Brain className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-display text-lg font-black text-stone-900 leading-tight">Student Well-being Tracker</h1>
              <p className="text-[10px] text-sage-700 font-bold uppercase tracking-wider">Exam Stamina & Mind Companion</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Quick Demo Pre-seeding button */}
            <button
              onClick={handleSeedDemoData}
              className="text-xs font-semibold px-3 py-1.5 bg-sage-100 hover:bg-sage-200/60 text-sage-700 border border-sage-200 rounded-xl transition flex items-center space-x-1 cursor-pointer"
              title="Prep mock logs to immediately test AI wellness reports"
            >
              <span>🌿 Seed Exam Stress Sample Logs</span>
            </button>

            {/* Clear all logs */}
            <button
              onClick={handleClearAllHistory}
              className="text-xs font-semibold px-3 py-1.5 bg-stone-50 hover:bg-red-50 hover:text-red-600 border border-stone-205 text-stone-500 rounded-xl transition cursor-pointer"
            >
              Clear Logs
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 mt-6">
        {/* Quick statistical counters widgets */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          {/* Mood status block */}
          <div className="bg-white p-5 rounded-3xl border border-stone-100 shadow-sm flex items-center space-x-3">
            <div className="p-3 bg-sage-100 rounded-xl text-sage-700">
              <Smile className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-stone-400 uppercase block">Active Mood State</span>
              <span className="text-sm font-bold text-stone-800 font-display">
                {lastMood ? `${lastMood.emoji} ${lastMood.label.split(' / ')[0]}` : 'Unlogged today'}
              </span>
            </div>
          </div>

          {/* Sleep average block */}
          <div className="bg-white p-5 rounded-3xl border border-stone-100 shadow-sm flex items-center space-x-3">
            <div className="p-3 bg-sage-100 rounded-xl text-sage-700">
              <Moon className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-stone-400 uppercase block">Typical Sleep Duration</span>
              <span className="text-sm font-bold text-stone-800 font-mono">
                {avgSleep !== 'N/A' ? `${avgSleep} hours/night` : 'Track sleep below'}
              </span>
            </div>
          </div>

          {/* Focus hours block */}
          <div className="bg-white p-5 rounded-3xl border border-stone-100 shadow-sm flex items-center space-x-3">
            <div className="p-3 bg-sand-150 bg-sand-200/40 rounded-xl text-sand-500">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-stone-400 uppercase block">Recorded Study Timer</span>
              <span className="text-sm font-bold text-stone-800 font-mono">
                {studyMins} minutes study
              </span>
            </div>
          </div>
        </section>

        {/* Dynamic Inner Tab Navigational Control (Single view approach) */}
        <section className="bg-white p-1.5 rounded-3xl border border-stone-100 shadow-sm flex flex-wrap gap-1 mb-6">
          <button
            onClick={() => setActiveTab('buddy')}
            className={`flex-1 min-w-[120px] py-2.5 rounded-2xl text-xs font-bold transition flex items-center justify-center space-x-1.5 cursor-pointer ${
              activeTab === 'buddy' ? 'bg-sage-500 text-stone-900 shadow-xs' : 'text-stone-500 hover:bg-stone-100/50'
            }`}
          >
            <Brain className="w-4 h-4" />
            <span>AI Companion</span>
          </button>
          
          <button
            onClick={() => setActiveTab('focus')}
            className={`flex-1 min-w-[120px] py-2.5 rounded-2xl text-xs font-bold transition flex items-center justify-center space-x-1.5 cursor-pointer ${
              activeTab === 'focus' ? 'bg-sage-500 text-stone-900 shadow-xs' : 'text-stone-500 hover:bg-stone-100/50'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Focus stopwatch</span>
          </button>

          <button
            onClick={() => setActiveTab('coping')}
            className={`flex-1 min-w-[120px] py-2.5 rounded-2xl text-xs font-bold transition flex items-center justify-center space-x-1.5 cursor-pointer ${
              activeTab === 'coping' ? 'bg-sage-500 text-stone-900 shadow-xs' : 'text-stone-500 hover:bg-stone-100/50'
            }`}
          >
            <Heart className="w-4 h-4" />
            <span>Coping decks</span>
          </button>

          <button
            onClick={() => setActiveTab('mood')}
            className={`flex-1 min-w-[100px] py-2.5 rounded-2xl text-xs font-bold transition flex items-center justify-center space-x-1.5 cursor-pointer ${
              activeTab === 'mood' ? 'bg-sage-500 text-stone-900 shadow-xs' : 'text-stone-500 hover:bg-stone-100/50'
            }`}
          >
            <Smile className="w-4 h-4" />
            <span>Mood logger</span>
          </button>

          <button
            onClick={() => setActiveTab('journal')}
            className={`flex-1 min-w-[100px] py-2.5 rounded-2xl text-xs font-bold transition flex items-center justify-center space-x-1.5 cursor-pointer ${
              activeTab === 'journal' ? 'bg-sage-500 text-stone-900 shadow-xs' : 'text-stone-500 hover:bg-stone-100/50'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Daily Journal</span>
          </button>

          <button
            onClick={() => setActiveTab('sleep')}
            className={`flex-1 min-w-[100px] py-2.5 rounded-2xl text-xs font-bold transition flex items-center justify-center space-x-1.5 cursor-pointer ${
              activeTab === 'sleep' ? 'bg-sage-500 text-stone-900 shadow-xs' : 'text-stone-500 hover:bg-stone-100/50'
            }`}
          >
            <Moon className="w-4 h-4" />
            <span>Rest Tracker</span>
          </button>
        </section>

        {/* Mount Active Tab Element */}
        <section className="relative">
          <AnimatePresence mode="wait">
            {activeTab === 'buddy' && (
              <motion.div
                key="buddy"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.15 }}
              >
                <AIBuddy
                  chatHistory={chatHistory}
                  onSendMessage={handleSendMessage}
                  context={{ moodLogs, journals, sleepLogs, focusSessions }}
                  aiAnalysis={aiAnalysis}
                  onRunAnalysis={handleRunAnalysis}
                  isAnalyzing={isAnalyzing}
                  isChatting={isChatting}
                />
              </motion.div>
            )}

            {activeTab === 'focus' && (
              <motion.div
                key="focus"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.15 }}
              >
                <FocusTimer
                  sessions={focusSessions}
                  onAddSession={handleAddFocusSession}
                />
              </motion.div>
            )}

            {activeTab === 'coping' && (
              <motion.div
                key="coping"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.15 }}
              >
                <CopingStrategies />
              </motion.div>
            )}

            {activeTab === 'mood' && (
              <motion.div
                key="mood"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.15 }}
              >
                <MoodLogger
                  moodLogs={moodLogs}
                  onAddLog={handleAddMoodLog}
                  onDeleteLog={handleDeleteMoodLog}
                />
              </motion.div>
            )}

            {activeTab === 'journal' && (
              <motion.div
                key="journal"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.15 }}
              >
                <JournalLogger
                  journals={journals}
                  onAddJournal={handleAddJournal}
                  onDeleteJournal={handleDeleteJournal}
                />
              </motion.div>
            )}

            {activeTab === 'sleep' && (
              <motion.div
                key="sleep"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.15 }}
              >
                <SleepLogger
                  sleepLogs={sleepLogs}
                  onAddSleep={handleAddSleep}
                  onDeleteSleep={handleDeleteSleep}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>

      {/* Humble Footer */}
      <footer className="mt-16 text-center text-slate-400 text-xs font-medium space-y-1">
        <p>Student well-being tracker &bull; Empathetic companion with active breathing guides</p>
        <p className="text-[10px] text-slate-300">Your health is always your most valuable success index</p>
      </footer>
    </div>
  );
}
