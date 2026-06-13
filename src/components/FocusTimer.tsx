import React, { useState, useEffect, useRef } from 'react';
import { FocusSession } from '../types';
import { Play, Pause, Square, Sparkles, Sliders, Maximize2, Minimize2, Wind, BookOpen, Clock, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface FocusTimerProps {
  onAddSession: (durationSeconds: number, subject: string, notes?: string) => void;
  sessions: FocusSession[];
}

type BreathPhase = 'Inhale' | 'Hold' | 'Exhale' | 'Rest';

export default function FocusTimer({ onAddSession, sessions }: FocusTimerProps) {
  // Timer states
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [subject, setSubject] = useState('');
  const [notes, setNotes] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Breathing tool states
  const [showBreather, setShowBreather] = useState(false);
  const [breathType, setBreathType] = useState<'478' | 'box'>('478');
  const [breathPhase, setBreathPhase] = useState<BreathPhase>('Inhale');
  const [breathTimer, setBreathTimer] = useState(4); // seconds left in current phase

  const timerRef = useRef<any>(null);
  const breathIntervalRef = useRef<any>(null);

  // Main study timer logic
  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isActive]);

  // Breathing exercise loop
  useEffect(() => {
    if (showBreather) {
      setBreathPhase('Inhale');
      setBreathTimer(breathType === '478' ? 4 : 4);
      
      breathIntervalRef.current = setInterval(() => {
        setBreathTimer((prev) => {
          if (prev <= 1) {
            // Transition to next phase
            setBreathPhase((currentPhase) => {
              if (breathType === '478') {
                if (currentPhase === 'Inhale') {
                  setBreathTimer(7);
                  return 'Hold';
                } else if (currentPhase === 'Hold') {
                  setBreathTimer(8);
                  return 'Exhale';
                } else {
                  setBreathTimer(4);
                  return 'Inhale';
                }
              } else {
                // Box Breathing: 4 inhale, 4 hold, 4 exhale, 4 hold
                if (currentPhase === 'Inhale') {
                  setBreathTimer(4);
                  return 'Hold';
                } else if (currentPhase === 'Hold') {
                  setBreathTimer(4);
                  return 'Exhale';
                } else if (currentPhase === 'Exhale') {
                  setBreathTimer(4);
                  return 'Rest'; // second hold
                } else {
                  setBreathTimer(4);
                  return 'Inhale';
                }
              }
            });
            return 0; // Temp placeholder, overridden by setState in transition
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (breathIntervalRef.current) clearInterval(breathIntervalRef.current);
    }

    return () => clearInterval(breathIntervalRef.current);
  }, [showBreather, breathType]);

  const handleStart = () => {
    setIsActive(true);
  };

  const handlePause = () => {
    setIsActive(false);
  };

  const handleResetAndSave = () => {
    setIsActive(false);
    if (seconds > 0) {
      const activeSubject = subject.trim() || 'General Study';
      onAddSession(seconds, activeSubject, notes.trim());
      setSeconds(0);
      setSubject('');
      setNotes('');
    }
  };

  const formatTimer = (totalSec: number) => {
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Breathing visual helpers
  const getPhaseText = () => {
    if (breathPhase === 'Inhale') return 'Inhale deep into your core...';
    if (breathPhase === 'Hold') return 'Gently hold this breath...';
    if (breathPhase === 'Exhale') return 'Slowly sigh out the tension...';
    if (breathPhase === 'Rest') return 'Refocus your mind...';
    return '';
  };

  const getCircleScale = () => {
    if (breathPhase === 'Inhale') return 'scale-135 bg-sage-200/80 text-sage-900';
    if (breathPhase === 'Hold') return 'scale-135 bg-sand-200/70 text-stone-800';
    if (breathPhase === 'Exhale') return 'scale-100 bg-sage-100/60 text-sage-800';
    return 'scale-100 bg-sage-50/40 text-stone-500';
  };

  return (
    <div className="space-y-6" id="focus-timer-root">
      {/* Normal View Card */}
      <div className="bg-white rounded-[32px] p-6 shadow-sm border border-stone-100 space-y-6">
        <div className="flex justify-between items-start gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-sage-100 rounded-2xl text-sage-700">
              <Clock className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-stone-900">Study Focus Timer</h2>
              <p className="text-sm text-stone-500">Deep structured work intervals trigger neuroplastic growth</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsFullscreen(true)}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-stone-50 hover:bg-stone-100 border border-stone-200 text-stone-700 text-xs font-semibold rounded-xl transition cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Fullscreen mode</span>
          </button>
        </div>

        {/* Core Quick Input fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-stone-500 uppercase block mb-1">Subject / Focus Topic</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="E.g., Math Integration, Physics Revision"
              className="w-full px-4 py-2.5 rounded-xl border border-stone-200/80 bg-stone-50/40 hover:bg-stone-50 focus:bg-white text-sm focus:outline-none focus:ring-2 focus:ring-sage-200 transition-all text-stone-800 placeholder-stone-400"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-stone-500 uppercase block mb-1">Quick Session Notes (optional)</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Notes, targets, chapters explored..."
              className="w-full px-4 py-2.5 rounded-xl border border-stone-200/80 bg-stone-50/40 hover:bg-stone-50 focus:bg-white text-sm focus:outline-none focus:ring-2 focus:ring-sage-200 transition-all text-stone-800 placeholder-stone-400"
            />
          </div>
        </div>

        {/* Large timer display */}
        <div className="bg-stone-900 text-stone-100 rounded-[32px] p-8 text-center space-y-5 border border-stone-850 relative overflow-hidden">
          <div className="absolute top-3 left-3 flex items-center space-x-1.5 text-[10px] text-stone-400 font-mono font-bold tracking-wider uppercase">
            <Activity className="w-3.5 h-3.5 text-sage-500 animate-pulse" />
            <span>Deep study Focus</span>
          </div>

          <div className="font-mono text-5xl font-light text-white tracking-wider">
            {formatTimer(seconds)}
          </div>

          <div className="flex justify-center space-x-3">
            {!isActive ? (
              <button
                type="button"
                onClick={handleStart}
                className="px-5 py-2.5 bg-sage-500 hover:bg-sage-600 text-stone-900 rounded-xl font-bold text-sm flex items-center space-x-2 shadow-xs transition-all cursor-pointer"
              >
                <Play className="w-4 h-4 fill-stone-900" />
                <span>Start Session</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handlePause}
                className="px-5 py-2.5 bg-sand-200 hover:bg-sand-300 text-stone-900 rounded-xl font-bold text-sm flex items-center space-x-2 shadow-xs transition-all cursor-pointer"
              >
                <Pause className="w-4 h-4 fill-stone-900" />
                <span>Pause Session</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleResetAndSave}
              disabled={seconds === 0}
              className="px-5 py-2.5 bg-stone-800 hover:bg-stone-700 disabled:bg-stone-850/40 disabled:text-stone-600 text-stone-100 rounded-xl font-semibold text-sm flex items-center space-x-2 transition cursor-pointer"
            >
              <Square className="w-4 h-4" />
              <span>Reset & Save</span>
            </button>
          </div>
        </div>

        {/* Micro breath break tool toggle */}
        <div className="pt-2 border-t border-stone-100 flex justify-between items-center">
          <div className="flex items-center space-x-2 text-xs text-stone-550">
            <Wind className="w-4 h-4 text-sage-500" />
            <span>Felt study anxiety? Take a 1-min visual breathing break</span>
          </div>
          <button
            type="button"
            onClick={() => setShowBreather(!showBreather)}
            className="text-xs font-bold text-[#6A8263] hover:text-[#53684D] transition cursor-pointer"
          >
            {showBreather ? 'Close Breather' : 'Start Calming Breather'}
          </button>
        </div>

        {/* Inline Breathing Exercise */}
        <AnimatePresence>
          {showBreather && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="bg-sage-50 border border-sage-100 rounded-2xl p-5 space-y-4">
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold text-[#6A8263] bg-sage-100 px-2.5 py-0.5 rounded-md uppercase">Stress Relief</span>
                    <h4 className="text-sm font-bold text-stone-800">Calming Respiratory Guide</h4>
                  </div>
                  
                  {/* Breath type slider controls */}
                  <div className="flex bg-white/70 border border-sage-200/40 p-0.5 rounded-lg text-[10px] font-bold">
                    <button
                      type="button"
                      onClick={() => setBreathType('478')}
                      className={`px-2 py-1 rounded-md transition ${breathType === '478' ? 'bg-sage-500 text-stone-900' : 'text-stone-500'}`}
                    >
                      4-7-8 Deep Calm
                    </button>
                    <button
                      type="button"
                      onClick={() => setBreathType('box')}
                      className={`px-2 py-1 rounded-md transition-all ${breathType === 'box' ? 'bg-sage-500 text-stone-900' : 'text-stone-500'}`}
                    >
                      Box Breathing
                    </button>
                  </div>
                </div>

                <div className="flex flex-col items-center py-4 space-y-3">
                  {/* Calming expanding circles */}
                  <div className={`w-20 h-20 rounded-full flex flex-col items-center justify-center text-stone-900 font-mono text-xl font-bold transition-all duration-1000 ease-in-out ${getCircleScale()}`}>
                    {breathTimer}s
                  </div>
                  
                  <div className="text-center">
                    <p className="text-sm font-bold text-stone-850 font-display">{breathPhase.toUpperCase()}</p>
                    <p className="text-xs text-stone-550">{getPhaseText()}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* App-Level Fully distraction-free overlay Focus View */}
      <AnimatePresence>
        {isFullscreen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#161a15] flex flex-col items-center justify-center p-6 text-white"
            style={{ margin: 0 }}
          >
            <div className="max-w-xl w-full text-center space-y-8">
              {/* Header and Exit */}
              <div className="flex justify-between items-center w-full">
                <div className="flex items-center space-x-2 text-sage-400 text-xs font-mono">
                  <span className="w-2.5 h-2.5 rounded-full bg-sage-400 animate-ping"></span>
                  <span>IMMERSIVE EXAM PRACTICE MODE</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsFullscreen(false)}
                  className="p-2.5 bg-white/10 hover:bg-white hover:text-[#161a15] text-stone-100 rounded-full transition shadow-xs cursor-pointer"
                  title="Exit Fullscreen"
                >
                  <Minimize2 className="w-5 h-5" />
                </button>
              </div>

              {/* Subject heading */}
              <div className="space-y-2">
                <span className="px-3 py-1 bg-sage-500/20 border border-sage-500/30 text-sage-200 rounded-full text-xs font-bold font-display uppercase tracking-wider">
                  {subject.trim() || 'General study slot'}
                </span>
                <h1 className="text-5xl font-black font-display tracking-tight text-white">
                  Stay Rested. Stay Focused.
                </h1>
                {notes && (
                  <p className="text-sm font-medium text-stone-300 italic max-w-md mx-auto">
                    "{notes}"
                  </p>
                )}
              </div>

              {/* Giant Clock timer */}
              <div className="p-12 bg-white/10 backdrop-blur-md rounded-full shadow-lg border border-white/5 w-72 h-72 mx-auto flex flex-col items-center justify-center space-y-3">
                <span className="text-stone-400 text-xs font-mono uppercase tracking-widest flex items-center space-x-1">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Hrs : Min : Sec</span>
                </span>
                <div className="font-mono text-5xl font-light text-white tracking-wider">
                  {formatTimer(seconds)}
                </div>
              </div>

              {/* Control bar */}
              <div className="flex justify-center space-x-4">
                {!isActive ? (
                  <button
                    type="button"
                    onClick={handleStart}
                    className="px-6 py-3 bg-sage-500 hover:bg-sage-600 text-stone-900 rounded-2xl font-bold shadow-md transition hover:scale-105 flex items-center space-x-2 cursor-pointer text-base"
                  >
                    <Play className="w-5 h-5 fill-stone-900" />
                    <span>Resume Practice</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handlePause}
                    className="px-6 py-3 bg-sand-200 hover:bg-sand-300 text-stone-900 rounded-2xl font-bold shadow-md transition hover:scale-105 flex items-center space-x-2 cursor-pointer text-base"
                  >
                    <Pause className="w-5 h-5 fill-stone-900" />
                    <span>Pause Timer</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleResetAndSave}
                  disabled={seconds === 0}
                  className="px-6 py-3 bg-[#FAF7F2] hover:bg-white text-stone-900 rounded-2xl font-bold shadow-xs transition hover:scale-105 flex items-center space-x-2 cursor-pointer text-base"
                >
                  <Square className="w-5 h-5" />
                  <span>Finish & Record</span>
                </button>
              </div>

              {/* Calm breathe quote context inside fullscreen */}
              <p className="text-xs text-sage-300 font-medium max-w-sm mx-auto leading-relaxed">
                Take periodic deep breaths. If you hit a stressful mock test question, close your eyes for 10 seconds. You are prepared for this!
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Focus history list */}
      {sessions.length > 0 && (
        <div className="bg-white rounded-[32px] p-6 shadow-sm border border-stone-100 space-y-4">
          <h3 className="font-display font-medium text-stone-850">Focus & Study Logs</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[...sessions].reverse().slice(0, 6).map((session) => {
              const formattedDate = new Date(session.timestamp).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              });
              const minsValue = (session.durationSeconds / 60).toFixed(1);
              return (
                <div
                  key={session.id}
                  className="p-4 rounded-2xl bg-[#FDFBF7] border border-[#F4EFE6] hover:bg-sand-50 transition-all space-y-2 text-xs"
                >
                  <div className="flex justify-between items-center font-mono">
                    <span className="text-stone-500 bg-white border border-stone-100 px-2 py-0.5 rounded">
                      {formattedDate}
                    </span>
                    <span className="font-bold text-[#6A8263] font-mono bg-sage-100 px-2 py-0.5 rounded-full">
                      {minsValue} min
                    </span>
                  </div>
                  <h4 className="font-bold text-stone-800 truncate capitalize text-sm">{session.subject}</h4>
                  {session.notes && (
                    <p className="text-stone-500 italic line-clamp-1">"{session.notes}"</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
