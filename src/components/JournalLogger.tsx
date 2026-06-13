import React, { useState, useEffect } from 'react';
import { JournalEntry } from '../types';
import { BookOpen, HelpCircle, Flame, Calendar, Trash2, Timer, Play, Pause, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface JournalLoggerProps {
  journals: JournalEntry[];
  onAddJournal: (text: string) => void;
  onDeleteJournal: (id: string) => void;
}

const AWESOME_PROMPTS = [
  "Write down your absolute primary source of exam pressure today, then state why it won't matter in 5 years.",
  "Describe a concept or subject that used to scare you, but you successfully learned or parsed recently.",
  "Do a stream-of-consciousness dump: Type whatever comes to mind without correction for 2 minutes.",
  "Write yourself a letter of congrats for showing up to study today, even if it was difficult.",
  "If your best friend was failing their practice tests, what compassionate words would you tell them? Tell those to yourself."
];

export default function JournalLogger({ journals, onAddJournal, onDeleteJournal }: JournalLoggerProps) {
  const [text, setText] = useState('');
  const [currentPromptIndex, setCurrentPromptIndex] = useState(0);
  
  // 2 minute journaling timer (120s)
  const [timerSeconds, setTimerSeconds] = useState(120);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  useEffect(() => {
    let timer: any = null;
    if (isTimerRunning && timerSeconds > 0) {
      timer = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0) {
      setIsTimerRunning(false);
    }
    return () => clearInterval(timer);
  }, [isTimerRunning, timerSeconds]);

  const changePrompt = () => {
    setCurrentPromptIndex((prev) => (prev + 1) % AWESOME_PROMPTS.length);
  };

  const getWordCount = (string: string) => {
    const trimmed = string.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  };

  const startTimer = () => setIsTimerRunning(true);
  const pauseTimer = () => setIsTimerRunning(false);
  const resetTimer = () => {
    setIsTimerRunning(false);
    setTimerSeconds(120);
  };

  const formatTime = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onAddJournal(text);
    setText('');
    resetTimer();
  };

  return (
    <div className="space-y-6" id="journal-logger-root">
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-violet-50 rounded-2xl text-violet-500">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-display text-xl font-semibold text-slate-800">Mindful Daily Journaling</h2>
              <p className="text-sm text-slate-500">Unburden your subconscious to lower mental friction</p>
            </div>
          </div>
          
          {/* Quick writing support timer */}
          <div className="bg-slate-50/80 border border-slate-100 flex items-center space-x-2 py-1.5 px-3 rounded-2xl">
            <Timer className="w-4 h-4 text-violet-500" />
            <span className="text-xs font-mono font-bold text-slate-700">{formatTime(timerSeconds)}</span>
            <div className="flex items-center space-x-1">
              {!isTimerRunning ? (
                <button
                  type="button"
                  onClick={startTimer}
                  className="p-1 hover:bg-slate-200 rounded text-slate-600 transition cursor-pointer"
                  title="Start 2-min flow"
                >
                  <Play className="w-3 h-3 fill-slate-600" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={pauseTimer}
                  className="p-1 hover:bg-slate-200 rounded text-slate-600 transition cursor-pointer"
                  title="Pause timer"
                >
                  <Pause className="w-3 h-3 fill-slate-600" />
                </button>
              )}
              <button
                type="button"
                onClick={resetTimer}
                className="p-1 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-600 transition cursor-pointer"
                title="Reset timer"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>

        {/* Thought prompts carousel */}
        <div className="bg-gradient-to-r from-violet-50/50 to-indigo-50/30 border border-violet-100/50 rounded-2xl p-4 relative overflow-hidden">
          <div className="flex items-start space-x-2.5">
            <HelpCircle className="w-4 h-4 text-violet-500 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-xs font-semibold text-violet-600 tracking-wider uppercase">Relief Prompt</p>
              <p className="text-sm text-slate-700 font-medium italic">"{AWESOME_PROMPTS[currentPromptIndex]}"</p>
            </div>
          </div>
          <button
            type="button"
            onClick={changePrompt}
            className="text-xs font-semibold text-indigo-500 hover:text-indigo-600 transition mt-2 flex items-center space-x-1 cursor-pointer"
          >
            <span>Next writing prompt</span>
            <span>&rarr;</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Start venting here... Keep your fingers moving. Don't worry about spelling, typos, or sense. Just empty your worries onto the screen."
              rows={6}
              className="w-full px-5 py-4 rounded-2xl border border-slate-200 text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-100 focus:border-violet-400 text-sm transition-all leading-relaxed"
            />
            <div className="flex justify-between items-center text-xs text-slate-400 font-mono">
              <span className="flex items-center space-x-1">
                <Flame className="w-3.5 h-3.5 text-orange-400 animate-pulse" />
                <span>{getWordCount(text)} words written</span>
              </span>
              <span>Daily target: ~100-250 words</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={!text.trim()}
            className="w-full py-3 bg-gradient-to-r from-violet-500 to-indigo-500 hover:from-violet-600 hover:to-indigo-600 disabled:from-slate-100 disabled:to-slate-100 disabled:text-slate-400 text-white rounded-2xl font-medium shadow-sm transition-all text-sm cursor-pointer"
          >
            Store Daily Reflection
          </button>
        </form>
      </div>

      {/* Journals list */}
      {journals.length > 0 && (
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-4">
          <h3 className="font-display font-medium text-slate-700">Past Self-Reflections</h3>
          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            <AnimatePresence initial={false}>
              {[...journals].reverse().map((entry) => {
                const formattedDate = new Date(entry.timestamp).toLocaleDateString(undefined, {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                });
                return (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="p-4 rounded-2xl border border-slate-50 bg-slate-50/20 hover:bg-slate-50/50 transition-all space-y-2 relative"
                  >
                    <div className="flex justify-between items-center pr-8">
                      <span className="text-[10px] font-mono font-semibold text-violet-500 bg-violet-50 px-2 py-0.5 rounded-md flex items-center space-x-1">
                        <Calendar className="w-3 h-3" />
                        <span>{formattedDate}</span>
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">{entry.wordCount} words</span>
                    </div>
                    
                    <p className="text-sm text-slate-600 whitespace-pre-line leading-relaxed italic">
                      "{entry.text}"
                    </p>

                    <button
                      type="button"
                      onClick={() => onDeleteJournal(entry.id)}
                      className="absolute top-3 right-3 text-slate-300 hover:text-red-500 p-1 hover:bg-slate-100 rounded-lg transition cursor-pointer"
                      title="Delete journal entry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}
