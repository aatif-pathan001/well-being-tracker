/**
 * Core well-being utilities for student tracking and cognitive calculations
 */

/**
 * Calculates duration in hours between sleep time and wake time (HH:MM formats).
 * Handles overnight wraps (e.g. slept at 23:00, woke at 07:00).
 */
export function calculateSleepDuration(sleepTime: string, wakeTime: string): number {
  if (!sleepTime || !wakeTime) return 0;
  
  const [sHr, sMin] = sleepTime.split(':').map(Number);
  const [wHr, wMin] = wakeTime.split(':').map(Number);
  
  if (isNaN(sHr) || isNaN(sMin) || isNaN(wHr) || isNaN(wMin)) {
    return 0;
  }
  
  let sleepMin = sHr * 60 + sMin;
  let wakeMin = wHr * 60 + wMin;
  
  if (wakeMin <= sleepMin) {
    wakeMin += 24 * 60; // Slept overnight across midnight boundary
  }
  
  return parseFloat(((wakeMin - sleepMin) / 60).toFixed(1));
}

/**
 * Formats total seconds to HH:MM:SS layout
 */
export function formatTimer(totalSec: number): string {
  if (totalSec < 0 || isNaN(totalSec)) return "00:00:00";
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Calculates genuine word count of text, filtering out extra whitespaces
 */
export function calculateWordCount(text: string): number {
  if (!text || !text.trim()) return 0;
  return text.trim().split(/\s+/).length;
}

/**
 * Returns a compassionate offline response from the AI Study Buddy when no Gemini API key is configured
 */
export function getOfflineBuddyResponse(message: string): string {
  const lastMsg = (message || "").toLowerCase();
  
  if (lastMsg.includes("sleep")) {
    return "Sleep is crucial for memory consolidation, especially during competitive exams! Standard advice is aiming for 7-8 hours. Make sure you avoid screens for 30 minutes before bed. Set up your Gemini API key in Secrets for custom, model-driven schedules!";
  }
  
  if (lastMsg.includes("stress") || lastMsg.includes("anxious") || lastMsg.includes("sad") || lastMsg.includes("panic")) {
    return "I'm sending you virtual support! When stress peaks, try the 4-7-8 breathing technique: Inhale for 4s, hold for 7s, exhale for 8s. Repeat this 4 times. Try setting your Gemini API key to activate full cozy AI support!";
  }
  
  if (lastMsg.includes("study") || lastMsg.includes("focus") || lastMsg.includes("exam")) {
    return "Studying with focus is all about intensity, not just long hours. Make sure you take a 5-minute movement break every 25-30 minutes (Pomodoro technique) to avoid muscle tension and visual fatigue!";
  }
  
  return "I would love to help, but it looks like the **GEMINI_API_KEY** is missing or default in your Secrets! You can configure this key via the Secrets panel in Google AI Studio to turn on full GenAI capabilities. \n\nTill then, take a deep, slow breath! Remember: *Your worth is not defined by study hours or competitive ranks.* You are doing great. Keep going!";
}
