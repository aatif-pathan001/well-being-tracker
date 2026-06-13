import React, { useState } from 'react';
import { ShieldCheck, MessageSquareWarning, RefreshCw, Sparkles, HelpCircle, Eye, Hand, Volume2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const REFRAMING_CARDS = [
  {
    stressfulThought: "If I do not clear this competitive entrance test, my entire life and career are ruined.",
    empoweringAlternative: "This exam is only *one* of a hundred pathways to success. Many highly accomplished leaders, programmers, and creators failed their initial entrance exams but triumphed by building skills over time. Your value is deep and multi-faceted.",
    label: "All-or-Nothing thinking"
  },
  {
    stressfulThought: "Everyone else seems to be scoring 95%+ in mock papers while I'm still struggling with basics.",
    empoweringAlternative: "Social media and peer chatter are highly curated; people hide their struggles and doubts. Focus entirely on *your own daily progression clock*. Moving from 60% to 65% is an authentic victory.",
    label: "Comparison trap"
  },
  {
    stressfulThought: "I forgot a simple mechanical formula during my last practice test. I'm losing my memory under pressure.",
    empoweringAlternative: "Brief memory lapses are a natural biological response to high cortisol (stress). By doing calming exercises, lowering my heart rate, and studying in focused intervals, my cognitive recall will fully stabilize.",
    label: "Mental filtering"
  },
  {
    stressfulThought: "My parents have invested so much in my coaching classes. If I fail, I'll be a massive disappointment.",
    empoweringAlternative: "Your parents love you and want you to be secure. What they truly care about is your dedication, health, and courage. Talk to them about your struggles — sharing workload details dissolves the burden of expectations.",
    label: "Catastrophizing"
  }
];

const GROUNDING_STEPS = [
  { label: "5 things you can SEE", content: "Look around you. Scan for small details: the texture of your study desk, a pattern on the wall, a leaf outside the window, a pen clip, or shadows." },
  { label: "4 things you can TOUCH", content: "Feel physical contacts: the weight of your feet solid on the floor, the texture of your keyboard keys, your clothes against your skin, or cold water in your bottle." },
  { label: "3 things you can HEAR", content: "Close your eyes and listen: the hum of your computer fan, birds outside, wind rustling sheets, distant street traffic, or your own breathing." },
  { label: "2 things you can SMELL", content: "Inhale slowly: the smell of books, your room air, a cup of coffee, or the paper scent." },
  { label: "1 thing you can TASTE", content: "A sip of fresh water, refreshing your mouth, bringing you back to the physical present." }
];

export default function CopingStrategies() {
  const [reframerIndex, setReframerIndex] = useState(0);
  const [showReframingAnswer, setShowReframingAnswer] = useState(false);
  const [groundingStep, setGroundingStep] = useState(0);

  const nextReframer = () => {
    setReframerIndex((prev) => (prev + 1) % REFRAMING_CARDS.length);
    setShowReframingAnswer(false);
  };

  return (
    <div className="space-y-6" id="coping-strategies-root">
      {/* Visual Cognitive Reframing deck */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-6">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-rose-50 rounded-2xl text-rose-500">
            <RefreshCw className="w-6 h-6 animate-spin-slow" />
          </div>
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-800">Cognitive Reframing Deck</h2>
            <p className="text-sm text-slate-500">Break free from negative mental habits and exam anxiety spirals</p>
          </div>
        </div>

        <div className="bg-slate-50 hover:bg-slate-50/80 transition-all rounded-2xl p-5 border border-slate-100 relative overflow-hidden space-y-4">
          <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 font-bold">
            <span className="uppercase text-rose-500 bg-rose-50 px-2 py-0.5 rounded-md">{REFRAMING_CARDS[reframerIndex].label}</span>
            <span>CARD {reframerIndex + 1} OF {REFRAMING_CARDS.length}</span>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-400 flex items-center space-x-1 uppercase">
              <MessageSquareWarning className="w-3.5 h-3.5 text-amber-500" />
              <span>Automatic Stressful Thought</span>
            </p>
            <p className="text-sm font-semibold text-slate-700 leading-relaxed">
              "{REFRAMING_CARDS[reframerIndex].stressfulThought}"
            </p>
          </div>

          <AnimatePresence mode="wait">
            {!showReframingAnswer ? (
              <motion.button
                key="btn"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                type="button"
                onClick={() => setShowReframingAnswer(true)}
                className="w-full py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-medium text-xs rounded-xl transition cursor-pointer"
              >
                Reveal Healthier Cognitive Reframing
              </motion.button>
            ) : (
              <motion.div
                key="content"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="p-4 bg-white rounded-xl border border-indigo-100 space-y-2"
              >
                <p className="text-xs font-semibold text-emerald-600 flex items-center space-x-1 uppercase">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Empathetic / Balanced Reality Check</span>
                </p>
                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                  {REFRAMING_CARDS[reframerIndex].empoweringAlternative}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            type="button"
            onClick={nextReframer}
            className="text-xs font-semibold text-slate-400 hover:text-indigo-600 flex items-center space-x-1.5 transition mt-2 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Next reframer card</span>
          </button>
        </div>
      </div>

      {/* 5-4-3-2-1 Sensory Grounding Exercise */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-6">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-teal-50 rounded-2xl text-teal-500">
            <Hand className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-800">5-4-3-2-1 Grounding Tool</h2>
            <p className="text-sm text-slate-500">Quickly halt rising math-panic or blackouts by engaging local senses</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex bg-slate-50/80 p-1 rounded-2xl border border-slate-100">
            {GROUNDING_STEPS.map((step, idx) => (
              <button
                key={step.label}
                type="button"
                onClick={() => setGroundingStep(idx)}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition font-mono ${
                  groundingStep === idx
                    ? 'bg-teal-500 text-white shadow-xs'
                    : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100/50'
                }`}
              >
                {5 - idx}
              </button>
            ))}
          </div>

          <div className="bg-teal-50/20 rounded-2xl p-5 border border-teal-100/30 text-center space-y-3">
            <div className="flex justify-center space-x-2 text-teal-600">
              {groundingStep === 0 && <Eye className="w-6 h-6 animate-pulse" />}
              {groundingStep === 1 && <Hand className="w-6 h-6 animate-pulse" />}
              {groundingStep === 2 && <Volume2 className="w-6 h-6 animate-pulse" />}
              {groundingStep === 3 && <Sparkles className="w-6 h-6 animate-pulse" />}
              {groundingStep === 4 && <HelpCircle className="w-6 h-6 animate-pulse" />}
            </div>
            
            <p className="font-bold text-slate-800 font-display text-base">
              {GROUNDING_STEPS[groundingStep].label}
            </p>
            <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
              {GROUNDING_STEPS[groundingStep].content}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
