import React, { useState } from 'react';
import { SleepLog } from '../types';
import { Moon, Sparkles, Trash2, Calendar, Star } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { motion, AnimatePresence } from 'motion/react';

interface SleepLoggerProps {
  sleepLogs: SleepLog[];
  onAddSleep: (date: string, sleepTime: string, wakeTime: string, quality: number) => void;
  onDeleteSleep: (id: string) => void;
}

export default function SleepLogger({ sleepLogs, onAddSleep, onDeleteSleep }: SleepLoggerProps) {
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [sleepTime, setSleepTime] = useState('23:00');
  const [wakeTime, setWakeTime] = useState('07:00');
  const [quality, setQuality] = useState<number>(4);

  // Auto-calculated preview duration
  const getPreviewDuration = (): number => {
    if (!sleepTime || !wakeTime) return 0;
    const [sHr, sMin] = sleepTime.split(':').map(Number);
    const [wHr, wMin] = wakeTime.split(':').map(Number);
    let sleepMin = sHr * 60 + sMin;
    let wakeMin = wHr * 60 + wMin;
    if (wakeMin <= sleepMin) {
      wakeMin += 24 * 60; // Overnight
    }
    return (wakeMin - sleepMin) / 60;
  };

  const durationStr = getPreviewDuration().toFixed(1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddSleep(date, sleepTime, wakeTime, quality);
    // Reset date to today
    setDate(new Date().toISOString().split('T')[0]);
  };

  // Convert logs to Recharts format
  const chartData = [...sleepLogs]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-7) // Last 7 nights
    .map((log) => {
      const [_, m, d] = log.date.split('-');
      return {
        label: `${m}/${d}`,
        hours: parseFloat(log.hoursSlept.toFixed(1)),
        quality: log.quality,
      };
    });

  return (
    <div className="space-y-6" id="sleep-logger-root">
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-6">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-500">
            <Moon className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-800">Sleep & Rest Tracking</h2>
            <p className="text-sm text-slate-500">Poor sleep deteriorates problem-solving and focus retention</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Log Date */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Sleep Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 bg-slate-50/50 hover:bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 focus:bg-white transition-all"
              />
            </div>
            
            {/* Sleep Time */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Time Slept</label>
              <input
                type="time"
                value={sleepTime}
                onChange={(e) => setSleepTime(e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 bg-slate-50/50 hover:bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 focus:bg-white transition-all font-mono"
              />
            </div>

            {/* Wake Time */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Time Woke Up</label>
              <input
                type="time"
                value={wakeTime}
                onChange={(e) => setWakeTime(e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 bg-slate-50/50 hover:bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 focus:bg-white transition-all font-mono"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 py-2">
            {/* Quality rating */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block">Subjective Rest Quality</label>
              <div className="flex items-center space-x-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setQuality(star)}
                    className="p-1 hover:scale-110 transition cursor-pointer"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        star <= quality ? 'text-amber-400 fill-amber-400' : 'text-slate-200'
                      }`}
                    />
                  </button>
                ))}
                <span className="text-xs font-medium text-slate-500 ml-2">
                  {quality === 1 && 'Refused sleep (1/5)'}
                  {quality === 2 && 'Restless (2/5)'}
                  {quality === 3 && 'Average (3/5)'}
                  {quality === 4 && 'Good / Peaceful (4/5)'}
                  {quality === 5 && 'Deep / Regenerative (5/5)'}
                </span>
              </div>
            </div>

            {/* Total display */}
            <div className="bg-indigo-50/70 border border-indigo-100/60 rounded-2xl p-4 flex items-center space-x-3 shrink-0">
              <div className="text-center">
                <span className="text-2xl font-mono font-black text-indigo-600 block leading-none">{durationStr}</span>
                <span className="text-[10px] text-indigo-400 font-bold uppercase mt-1">Calculated Hours</span>
              </div>
              <div className="border-l border-indigo-100 h-8"></div>
              <p className="text-xs text-indigo-600 font-medium leading-normal max-w-[140px]">
                {parseFloat(durationStr) >= 7 
                  ? 'Excellent. Supports high brain function!' 
                  : 'Slightly low. Prioritize sleeping early.'}
              </p>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-medium shadow-sm transition-all text-sm flex items-center justify-center space-x-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Store Rest Log</span>
          </button>
        </form>
      </div>

      {sleepLogs.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          {/* Chart Section */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-4 md:col-span-3">
            <h3 className="font-display font-medium text-slate-700">Sleep Schedule Audit (7 days)</h3>
            <div className="h-48 w-full" id="sleep-chart-container">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="label" stroke="#94a3b8" fontSize={10} tickLine={false} />
                    <YAxis domain={[0, 12]} stroke="#94a3b8" fontSize={10} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #f1f5f9', fontSize: '12px' }} 
                      formatter={(value: any, name: any) => [name === 'hours' ? `${value} hrs` : `${value}/5 quality`, name === 'hours' ? 'Duration' : 'Quality']}
                    />
                    <ReferenceLine y={7.5} stroke="#34d399" strokeDasharray="4 4" label={{ value: 'Target Rest', position: 'insideBottomRight', fill: '#10b981', fontSize: 9 }} />
                    <Line type="monotone" dataKey="hours" stroke="#6366f1" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-slate-400 text-xs">
                  Chart will render when more sleep dates are saved.
                </div>
              )}
            </div>
          </div>

          {/* List Section */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-4 md:col-span-2 flex flex-col">
            <h3 className="font-display font-medium text-slate-700">Sleep Log History</h3>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1 flex-1">
              <AnimatePresence initial={false}>
                {[...sleepLogs].reverse().slice(0, 10).map((log) => {
                  const logDate = new Date(log.date).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric'
                  });
                  return (
                    <motion.div
                      key={log.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center justify-between p-3 rounded-xl bg-slate-50/50 hover:bg-slate-50 border border-slate-50 transition-all font-sans"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-2.5 h-2.5 rounded-full bg-indigo-500"></div>
                        <div>
                          <div className="text-sm font-semibold text-slate-700">{logDate}</div>
                          <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                            {log.sleepTime} - {log.wakeTime} ({log.hoursSlept.toFixed(1)} hrs)
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <span className="text-xs bg-amber-50 text-amber-600 border border-amber-100 rounded-md px-1.5 py-0.5 font-bold flex items-center space-x-0.5 font-sans">
                          <span>{log.quality}</span>
                          <Star className="w-3 h-3 fill-amber-500 stroke-none" />
                        </span>
                        <button
                          type="button"
                          onClick={() => onDeleteSleep(log.id)}
                          className="text-slate-300 hover:text-red-500 p-1 hover:bg-white rounded-lg transition border border-transparent cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
