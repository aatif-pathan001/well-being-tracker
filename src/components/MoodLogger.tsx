import React, { useState } from 'react';
import { MoodLog } from '../types';
import { Smile, Brain, Sparkles, Check, Trash2, Calendar, TrendingUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface MoodLoggerProps {
  moodLogs: MoodLog[];
  onAddLog: (log: Omit<MoodLog, 'id' | 'timestamp'>) => void;
  onDeleteLog: (id: string) => void;
}

const MOODS_DATA = [
  { emoji: '😊', label: 'Satisfied / Calm', color: 'bg-sage-100 hover:bg-sage-200/60 text-sage-700 border-sage-200' },
  { emoji: '😌', label: 'Relaxed / Confident', color: 'bg-sage-50/70 hover:bg-sage-100 text-sage-600 border-sage-150' },
  { emoji: '🌿', label: 'Balanced / Engaged', color: 'bg-sage-200/50 hover:bg-sage-200 text-sage-800 border-sage-300/40' },
  { emoji: '😐', label: 'Okay / Focused', color: 'bg-sand-100 hover:bg-sand-200 text-stone-700 border-sand-200' },
  { emoji: '😰', label: 'Anxious / Stressed', color: 'bg-sand-200/60 hover:bg-sand-250 text-stone-600 border-sand-300' },
  { emoji: '😫', label: 'Exhausted / Burnt out', color: 'bg-stone-200/50 hover:bg-stone-300 text-stone-700 border-stone-300' },
  { emoji: '😡', label: 'Frustrated / Pressed', color: 'bg-[#F0D5C4]/70 hover:bg-sand-200 text-[#C2A183] border-[#E8D5C4]' },
];

const PRESET_TAGS = [
  'Exam revision',
  'Mock Test pressure',
  'Concepts clicked!',
  'Late night study',
  'Imposter syn',
  'Slept well',
  'Procrastinated',
  'Family expectation',
  'Back-to-back classes'
];

export default function MoodLogger({ moodLogs, onAddLog, onDeleteLog }: MoodLoggerProps) {
  const [selectedEmoji, setSelectedEmoji] = useState(MOODS_DATA[0].emoji);
  const [selectedLabel, setSelectedLabel] = useState(MOODS_DATA[0].label);
  const [energyLevel, setEnergyLevel] = useState<number>(3);
  const [notes, setNotes] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const handleMoodSelect = (emoji: string, label: string) => {
    setSelectedEmoji(emoji);
    setSelectedLabel(label);
  };

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddLog({
      emoji: selectedEmoji,
      label: selectedLabel,
      color: MOODS_DATA.find(m => m.emoji === selectedEmoji)?.color || 'bg-slate-50 text-slate-700',
      energyLevel,
      notes: notes.trim(),
      tags: selectedTags,
    });
    // Reset transient fields
    setNotes('');
    setSelectedTags([]);
  };

  return (
    <div className="space-y-6" id="mood-logger-root">
      <div className="bg-white rounded-[32px] p-6 shadow-sm border border-stone-100 space-y-6">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-sage-100 rounded-2xl text-sage-700">
            <Smile className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-stone-900">How is your mind feeling?</h2>
            <p className="text-sm text-stone-500">Daily mood tracking deciphers hidden test anxiety peaks</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Mood emoji matrix */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-stone-50 block">Select your primary energy state</label>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
              {MOODS_DATA.map((mood) => {
                const isSelected = selectedEmoji === mood.emoji;
                return (
                  <button
                    key={mood.label}
                    type="button"
                    onClick={() => handleMoodSelect(mood.emoji, mood.label)}
                    className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? `${mood.color} ring-2 ring-sage-400 scale-105 shadow-sm border-transparent`
                        : 'border-stone-100 bg-[#FAF7F2] hover:bg-stone-100/50 text-stone-550'
                    }`}
                    id={`mood-btn-${mood.emoji}`}
                  >
                    <span className="text-2xl mb-1">{mood.emoji}</span>
                    <span className="text-[10px] text-center font-bold line-clamp-1 leading-none">{mood.label.split(' / ')[0]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Energy Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-bold text-stone-600">Cognitive Energy Level</label>
                <span className="text-xs font-mono px-2 py-0.5 bg-stone-100 text-stone-700 rounded-full font-bold font-mono">
                  Level {energyLevel}/5
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                value={energyLevel}
                onChange={(e) => setEnergyLevel(parseInt(e.target.value))}
                className="w-full h-2 bg-stone-100 rounded-lg appearance-none cursor-pointer accent-sage-500 focus:outline-none"
              />
              <div className="flex justify-between text-[10px] text-stone-400 font-bold font-mono px-1">
                <span>01. DRAGGED</span>
                <span>03. BALANCED</span>
                <span>05. CHARGED</span>
              </div>
            </div>

            {/* Quick descriptive tags */}
            <div className="space-y-2">
              <label className="text-sm font-bold text-stone-600 block">What contributed to this?</label>
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
                {PRESET_TAGS.map((tag) => {
                  const isSelected = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className={`text-xs px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-sage-100 border-sage-200 text-sage-800 font-bold'
                          : 'bg-white border-stone-200 text-stone-550 hover:bg-stone-50'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Core Daily notes */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-stone-600 block">Short feelings check-in (optional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="E.g., Felt nervous about the mock chemistry paper today. Need to study kinetics again."
              rows={2}
              className="w-full px-4 py-3 rounded-2xl border border-stone-200 text-stone-700 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-sage-100 focus:border-sage-400 text-sm transition-all resize-none"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-stone-900 hover:bg-stone-850 text-white rounded-2xl font-bold transition-all text-sm flex items-center justify-center space-x-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-sage-300" />
            <span>Save Energy Check-in</span>
          </button>
        </form>
      </div>

      {/* Historical trends and list */}
      {moodLogs.length > 0 && (
        <div className="bg-white rounded-[32px] p-6 shadow-sm border border-stone-100 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-display font-bold text-stone-850 flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-[#6A8263]" />
              <span>Your Recent Mind Logs</span>
            </h3>
            <span className="text-xs font-mono text-stone-400">{moodLogs.length} entries recorded</span>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            <AnimatePresence initial={false}>
              {[...moodLogs].reverse().map((log) => {
                const formattedDate = new Date(log.timestamp).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                });
                return (
                  <motion.div
                    key={log.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="flex items-start justify-between p-4 rounded-2xl border border-[#F4EFE6]/30 bg-[#FDFBF7] hover:bg-sand-50 transition-all gap-4"
                  >
                    <div className="flex items-start space-x-3 flex-1">
                      <div className="text-3xl p-2 bg-white rounded-xl shadow-xs border border-stone-150 select-none">
                        {log.emoji}
                      </div>
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex items-center space-x-2 flex-wrap">
                          <span className="font-bold text-sm text-stone-800">{log.label}</span>
                          <span className="text-[10px] bg-sage-100 text-sage-800 rounded-full px-2 py-0.5 font-bold font-mono">
                            Energy {log.energyLevel}/5
                          </span>
                        </div>
                        <p className="text-xs text-stone-400 flex items-center space-x-1 font-mono">
                          <Calendar className="w-3 h-3 text-[#6A8263]" />
                          <span>{formattedDate}</span>
                        </p>
                        {log.notes && (
                          <p className="text-xs text-stone-600 bg-white/70 p-2 rounded-xl border border-stone-150/50 italic mt-1 line-clamp-2">
                            "{log.notes}"
                          </p>
                        )}
                        {log.tags && log.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {log.tags.map((t) => (
                              <span key={t} className="text-[9px] font-bold bg-sage-50 text-sage-800 border border-sage-100/30 rounded-md px-1.5 py-0.5">
                                #{t}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <button
                      type="button"
                      onClick={() => onDeleteLog(log.id)}
                      className="text-slate-300 hover:text-red-500 p-1.5 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                      title="Delete log"
                    >
                      <Trash2 className="w-4 h-4" />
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
