import { describe, it, expect } from 'vitest';
import { 
  calculateSleepDuration, 
  formatTimer, 
  calculateWordCount, 
  getOfflineBuddyResponse 
} from '../utils/wellbeingUtils';

describe('Well-being Unit & Integration Test Suite', () => {

  describe('Sleep Duration Calculation Tests', () => {
    it('should correctly calculate normal daytime/evening sleep on the same day', () => {
      // 14:00 to 16:30 -> 2.5 hours
      const result = calculateSleepDuration('14:00', '16:30');
      expect(result).toBe(2.5);
    });

    it('should correctly calculate overnight sleep across the midnight boundary', () => {
      // 23:00 to 07:00 -> 8.0 hours
      const result = calculateSleepDuration('23:00', '07:00');
      expect(result).toBe(8.0);
    });

    it('should handle complex minute offsets correctly', () => {
      // 22:15 to 06:45 -> 8.5 hours
      const result = calculateSleepDuration('22:15', '06:45');
      expect(result).toBe(8.5);
    });

    it('should return 0 or safe fallback for invalid strings or empty values', () => {
      expect(calculateSleepDuration('', '07:00')).toBe(0);
      expect(calculateSleepDuration('abc', '07:00')).toBe(0);
      expect(calculateSleepDuration('12:00', '')).toBe(0);
    });
  });

  describe('Focus Timer Format Tests', () => {
    it('should format seconds into HH:MM:SS string', () => {
      expect(formatTimer(0)).toBe('00:00:00');
      expect(formatTimer(45)).toBe('00:00:45');
      expect(formatTimer(75)).toBe('00:01:15');
      expect(formatTimer(3675)).toBe('01:01:15'); // 1h 1m 15s
    });

    it('should handle large amounts of study hours correctly', () => {
      expect(formatTimer(18000)).toBe('05:00:00'); // Exactly 5 hours
    });

    it('should handle negative numbers or non-numeric arguments gracefully', () => {
      expect(formatTimer(-10)).toBe('00:00:00');
      expect(formatTimer(NaN)).toBe('00:00:00');
    });
  });

  describe('Daily Journal Word Count Analysis', () => {
    it('should calculate zero for empty or whitespace-only journal writing', () => {
      expect(calculateWordCount('')).toBe(0);
      expect(calculateWordCount('   ')).toBe(0);
    });

    it('should report correct count for simple lines and multi-spaced strings', () => {
      expect(calculateWordCount('Today I revised organic chemistry topics')).toBe(6);
      expect(calculateWordCount('  I   felt   extremely stressed but kept   going ')).toBe(7);
    });
  });

  describe('Offline Chat Buddy Intent Recognition', () => {
    it('should recognize sleep keywords and return resting guidelines', () => {
      const response = getOfflineBuddyResponse('I had a horrible sleep last night');
      expect(response).toContain('Sleep is crucial for memory consolidation');
      expect(response).toContain('avoid screens for 30 minutes before bed');
    });

    it('should recognize stress/anxiety keywords and return coping suggestions', () => {
      const response = getOfflineBuddyResponse('I am so anxious about my mock scorecards');
      expect(response).toContain('When stress peaks, try the 4-7-8 breathing');
      expect(response).toContain('Inhale for 4s, hold for 7s, exhale for 8s');
    });

    it('should recognize study/exam keywords and suggest Pomodoro advice', () => {
      const response = getOfflineBuddyResponse('how to stay focus while studying late at night');
      expect(response).toContain('take a 5-minute movement break every 25-30 minutes');
    });

    it('should return a compassionate explanation of setup steps for non-matching questions', () => {
      const response = getOfflineBuddyResponse('What is the capital of India');
      expect(response).toContain('missing or default in your Secrets');
      expect(response).toContain('Your worth is not defined by study hours');
    });
  });

});
