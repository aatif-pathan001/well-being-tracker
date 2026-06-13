import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, WellBeingSummary, AIAnalysisReport } from '../types';
import { MessageSquare, Send, Sparkles, User, Brain, Heart, Loader2, AlertTriangle, ShieldCheck, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AIBuddyProps {
  chatHistory: ChatMessage[];
  onSendMessage: (message: string) => Promise<void>;
  context: WellBeingSummary;
  aiAnalysis: AIAnalysisReport | null;
  onRunAnalysis: () => Promise<void>;
  isAnalyzing: boolean;
  isChatting: boolean;
}

const CHIP_SUGGESTIONS = [
  "I'm feeling burnt out from organic chemistry.",
  "How can I stay calm before tomorrow's mock test?",
  "Analyze my sleep and mood correlation.",
  "I spent 6 hours studying math but feel like I forgot everything."
];

export default function AIBuddy({
  chatHistory,
  onSendMessage,
  context,
  aiAnalysis,
  onRunAnalysis,
  isAnalyzing,
  isChatting,
}: AIBuddyProps) {
  const [inputText, setInputText] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isChatting]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSendMessage(inputText.trim());
    setInputText('');
  };

  const selectSuggestion = (text: string) => {
    onSendMessage(text);
  };

  return (
    <div className="space-y-6" id="ai-buddy-root">
      {/* Visual Diagnostic analysis Trigger */}
      <div className="bg-[#EAF0E7] rounded-3xl p-6 border border-sage-200/60 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-sage-500 rounded-2xl text-white shadow-sm">
              <Brain className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-stone-900">Uncover Stress & Burnout Patterns</h2>
              <p className="text-xs text-sage-800 font-medium">GenAI will scan your journals, sleep patterns, and study hours for stressors</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onRunAnalysis}
            disabled={isAnalyzing}
            className="px-5 py-2.5 bg-stone-900 hover:bg-stone-800 disabled:opacity-50 text-white font-semibold text-sm rounded-2xl shadow-sm transition flex items-center space-x-2 cursor-pointer"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Scanning Patterns...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Run Burnout Audit</span>
              </>
            )}
          </button>
        </div>

        {/* Display Audit Results */}
        <AnimatePresence mode="wait">
          {aiAnalysis && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="bg-white border border-stone-150 rounded-2xl p-5 space-y-5"
            >
              {/* Speedometer indices */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Burnout Risk level card */}
                <div className="p-4 rounded-xl border border-stone-100 bg-stone-50/10 text-center space-y-1">
                  <span className="text-[10px] font-bold text-stone-400 uppercase">Burnout Risk Zone</span>
                  <div className={`text-xl font-black font-display uppercase tracking-wide ${
                    aiAnalysis.burnoutRisk === 'High' ? 'text-rose-600' :
                    aiAnalysis.burnoutRisk === 'Medium' ? 'text-[#C2A183]' : 'text-[#6A8263]'
                  }`}>
                    {aiAnalysis.burnoutRisk}
                  </div>
                </div>

                {/* Stress Index level card */}
                <div className="p-4 rounded-xl border border-stone-100 bg-stone-50/10 text-center space-y-1">
                  <span className="text-[10px] font-bold text-stone-400 uppercase">Stress Score</span>
                  <div className="text-2xl font-mono font-black text-[#6A8263] flex items-center justify-center space-x-1">
                    <span>{aiAnalysis.stressScore}</span>
                    <span className="text-xs text-stone-300 font-normal">/10</span>
                  </div>
                </div>

                {/* Motivational tagline */}
                <div className="p-4 rounded-xl border border-sage-200/50 bg-[#EAF0E7]/20 text-center flex flex-col justify-center">
                  <p className="text-[10px] font-bold text-[#6A8263] uppercase">Analysis Scope</p>
                  <p className="text-xs text-stone-600 mt-1 font-semibold">Multiple tracking logs integrated</p>
                </div>
              </div>

              {/* Stress triggers and correlation findings */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-stone-100">
                {/* Findings & correlations */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-stone-500 uppercase tracking-wider flex items-center space-x-1.5">
                    <Brain className="w-3.5 h-3.5 text-sage-600" />
                    <span>Uncovered Log Correlations</span>
                  </h4>
                  <ul className="space-y-1.5">
                    {aiAnalysis.findings.map((f, idx) => (
                      <li key={idx} className="text-xs text-[#5c5443] leading-relaxed font-semibold bg-[#FDFBF7] p-2.5 rounded-lg border border-[#F4EFE6]/70">
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Prescribed Coping responses */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-stone-500 uppercase tracking-wider flex items-center space-x-1.5">
                    <Heart className="w-3.5 h-3.5 text-sand-500" />
                    <span>Real-time Coping Prescription</span>
                  </h4>
                  <ul className="space-y-1.5">
                    {aiAnalysis.recommendedCopingStrategies.map((rec, idx) => (
                      <li key={idx} className="text-xs text-stone-850 leading-relaxed font-semibold bg-sand-50 p-2.5 rounded-lg border border-sand-100/40 text-stone-800">
                        &bull; {rec}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Triggers */}
              {aiAnalysis.hiddenTriggers && aiAnalysis.hiddenTriggers.length > 0 && (
                <div className="space-y-2 pt-3 border-t border-stone-100">
                  <h4 className="text-xs font-bold text-sand-600 uppercase tracking-wider flex items-center space-x-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 animate-pulse" />
                    <span>Secret Stress Triggers Spotted</span>
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {aiAnalysis.hiddenTriggers.map((t, idx) => (
                      <span key={idx} className="text-[10px] font-bold bg-sand-100/60 text-[#C2A183] border border-sand-200/50 rounded-md px-2.5 py-1">
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Personal Motivational reassuring card */}
              <div className="bg-[#FDFBF7] border border-[#F4EFE6] rounded-xl p-4">
                <p className="text-xs text-stone-700 leading-relaxed whitespace-pre-line italic font-medium">
                  "{aiAnalysis.motivationalMessage}"
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main Conversational Box */}
      <div className="bg-white rounded-[32px] p-6 shadow-sm border border-stone-100 space-y-4 flex flex-col h-[520px]">
        {/* Companion Header */}
        <div className="flex items-center justify-between pb-3 border-b border-stone-100">
          <div className="flex items-center space-x-2.5">
            <div className="w-3.5 h-3.5 rounded-full bg-sage-500 animate-pulse"></div>
            <div>
              <h3 className="font-display font-bold text-stone-900 text-sm">Your Empathetic AI Companion</h3>
              <p className="text-[10px] text-stone-400">Available 24/7 for support, affirmations, and coping steps</p>
            </div>
          </div>
          <Heart className="w-5 h-5 text-sand-400 fill-sand-100" />
        </div>

        {/* Chat message space */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-3 scrollbar-thin">
          {chatHistory.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 p-6">
              <div className="p-4 bg-sage-100 rounded-full text-sage-600 animate-spin-slow">
                <Brain className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <p className="font-display font-semibold text-stone-800">No conversations started yet</p>
                <p className="text-xs text-stone-500 max-w-xs mx-auto leading-normal">
                  Ask me anything about exam stress, staying motivated, planning study intervals, or dealing with doubts!
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3.5">
              {chatHistory.map((msg) => {
                const isAssistant = msg.role === 'assistant';
                return (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-2.5 ${isAssistant ? '' : 'flex-row-reverse'}`}
                  >
                    {/* Icon banner */}
                    <div className={`p-2 rounded-xl shrink-0 text-xs ${
                      isAssistant ? 'bg-sage-100 text-[#6A8263]' : 'bg-[#FAF7F2] text-stone-550 border border-[#FAF7F2]'
                    }`}>
                      {isAssistant ? <Brain className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                    </div>

                    {/* Speech bubble */}
                    <div className={`max-w-[80%] rounded-2xl p-3.5 text-xs inline-block leading-relaxed whitespace-pre-wrap ${
                      isAssistant 
                        ? 'bg-[#FDFBF7] border border-[#F4EFE6]/85 text-stone-800 font-medium' 
                        : 'bg-sage-500 text-white font-medium shadow-xs'
                    }`}>
                      {msg.content}
                    </div>
                  </div>
                );
              })}
              
              {/* Typing indicator */}
              {isChatting && (
                <div className="flex items-center space-x-2 text-stone-400 text-xs p-2">
                  <Loader2 className="w-3 h-3 animate-spin text-sage-500" />
                  <span>AI Study Buddy is formulating helpful insights...</span>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
          )}
        </div>

        {/* Smart suggestion chips */}
        {chatHistory.length === 0 && (
          <div className="space-y-1.5 pt-2">
            <p className="text-[10px] font-bold text-stone-400 uppercase tracking-wide">Suggested concerns</p>
            <div className="flex flex-wrap gap-1.5">
              {CHIP_SUGGESTIONS.map((text, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => selectSuggestion(text)}
                  className="text-[11px] font-medium px-2.5 py-1 bg-[#FAF7F2] hover:bg-sage-100 hover:text-sage-700 hover:border-sage-300 border border-stone-200/60 text-stone-600 rounded-full transition cursor-pointer"
                >
                  {text}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input area */}
        <form onSubmit={handleSend} className="flex gap-2 pt-2 border-t border-stone-100">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={isChatting}
            placeholder="Type your study worries here (e.g., I'm losing confidence)..."
            className="flex-1 px-4 py-2.5 rounded-2xl border border-stone-200 text-xs text-stone-700 placeholder-stone-400 bg-stone-50/50 hover:bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-200 focus:border-sage-400 transition"
          />
          <button
            type="submit"
            disabled={isChatting || !inputText.trim()}
            className="p-2.5 bg-stone-900 hover:bg-stone-850 disabled:bg-stone-100 disabled:text-stone-400 text-white rounded-2xl transition cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
