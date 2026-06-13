export interface MoodLog {
  id: string;
  timestamp: string; // ISO string
  emoji: string;
  label: string;
  color: string;
  energyLevel: number; // 1 to 5
  notes?: string;
  tags?: string[];
}

export interface JournalEntry {
  id: string;
  timestamp: string;
  text: string;
  wordCount: number;
}

export interface SleepLog {
  id: string;
  date: string; // YYYY-MM-DD
  sleepTime: string; // HH:MM
  wakeTime: string; // HH:MM
  hoursSlept: number;
  quality: number; // 1 to 5
}

export interface FocusSession {
  id: string;
  timestamp: string; // ISO string
  durationSeconds: number;
  subject: string;
  notes?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string; // ISO string
}

export interface WellBeingSummary {
  moodLogs: MoodLog[];
  journals: JournalEntry[];
  sleepLogs: SleepLog[];
  focusSessions: FocusSession[];
}

export interface AIAnalysisReport {
  timestamp: string;
  burnoutRisk: 'Low' | 'Medium' | 'High';
  stressScore: number; // 1 to 10
  hiddenTriggers: string[];
  findings: string[];
  recommendedCopingStrategies: string[];
  motivationalMessage: string;
}
