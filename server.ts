import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Helper function to lazily initialize GoogleGenAI client
let cachedAiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  if (!cachedAiClient) {
    cachedAiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return cachedAiClient;
}

// Extract human-readable string from user tracking history to provide context for conversational Q&A
function getContextText(context: any): string {
  if (!context) return "No student wellness tracker logs recorded yet.";
  
  const { moodLogs = [], journals = [], sleepLogs = [], focusSessions = [] } = context;
  
  let text = "\n=== CURRENT STUDENT WORKSPACE & WELL-BEING LOGS ===\n";
  
  // Mood summaries
  text += "\n[Mood Logs - Last 5 entries]:\n";
  if (moodLogs.length === 0) {
    text += "- No mood logs entered yet.\n";
  } else {
    moodLogs.slice(-5).forEach((m: any) => {
      text += `- [${new Date(m.timestamp).toLocaleDateString()}]: Mood: ${m.emoji} ${m.label} (Energy Level: ${m.energyLevel}/5). Daily notes: "${m.notes || 'No added notes'}"\n`;
    });
  }

  // Sleep summaries
  text += "\n[Sleep Logs - Last 5 nights]:\n";
  if (sleepLogs.length === 0) {
    text += "- No sleep logs recorded yet.\n";
  } else {
    sleepLogs.slice(-5).forEach((s: any) => {
      text += `- Date: ${s.date}, Slept from ${s.sleepTime} to ${s.wakeTime} (${s.hoursSlept.toFixed(1)} hours). Rating: ${s.quality}/5\n`;
    });
  }

  // Focus times
  text += "\n[Study & Focus Sessions - Last 5 sessions]:\n";
  if (focusSessions.length === 0) {
    text += "- No focus sessions logged yet.\n";
  } else {
    focusSessions.slice(-5).forEach((f: any) => {
      const minutes = (f.durationSeconds / 60).toFixed(0);
      text += `- [${new Date(f.timestamp).toLocaleDateString()}]: Studied "${f.subject}" for ${minutes} min. Sessions details: "${f.notes || 'None'}"\n`;
    });
  }

  // Journals text
  text += "\n[Daily Journal Writing - Last 3 sessions]:\n";
  if (journals.length === 0) {
    text += "- No daily journals written yet.\n";
  } else {
    journals.slice(-3).forEach((j: any) => {
      text += `- [${new Date(j.timestamp).toLocaleDateString()}]: "${j.text}"\n`;
    });
  }

  return text;
}

// API Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// POST Chat with virtual Study Buddy
app.post("/api/buddy/chat", async (req, res) => {
  try {
    const { messages = [], context } = req.body;
    
    const ai = getAiClient();
    if (!ai) {
      // offline support mode
      const lastMsgObj = messages[messages.length - 1];
      const lastMsg = lastMsgObj ? lastMsgObj.content.toLowerCase() : "";
      
      let reply = "I would love to help, but it looks like the **GEMINI_API_KEY** is missing or default in your Secrets! You can configure this key via the Secrets panel in Google AI Studio to turn on full GenAI capabilities. \n\nTill then, take a deep, slow breath! Remember: *Your worth is not defined by study hours or competitive ranks.* You are doing great. Keep going!";
      
      if (lastMsg.includes("sleep")) {
        reply = "Sleep is crucial for memory consolidation, especially during competitive exams! Standard advice is aiming for 7-8 hours. Make sure you avoid screens for 30 minutes before bed. Set up your Gemini API key in Secrets for custom, model-driven schedules!";
      } else if (lastMsg.includes("stress") || lastMsg.includes("anxious") || lastMsg.includes("sad")) {
        reply = "I'm sending you virtual support! When stress peaks, try the 4-7-8 breathing technique: Inhale for 4s, hold for 7s, exhale for 8s. Repeat this 4 times. Try setting your Gemini API key to activate full cozy AI support!";
      } else if (lastMsg.includes("study") || lastMsg.includes("focus")) {
        reply = "Studying with focus is all about intensity, not just long hours. Make sure you take a 5-minute movement break every 25-30 minutes (Pomodoro technique) to avoid muscle tension and visual fatigue!";
      }
      
      return res.status(200).json({ text: reply });
    }

    const contextText = getContextText(context);
    
    // Construct chat prompt including the latest history and context
    const formattedMessages = messages.map((m: any) => ({
      role: m.role,
      parts: [{ text: m.content }]
    }));

    // Inject system guidelines in the request config
    const systemInstruction = `You are a caring, deeply empathetic, and encouraging AI Study Buddy. Your purpose is to support students preparing for high-pressure competitive exams and entrance tests.
These students face intense study demands, fear of failure, self-doubt, and burnout. Always speak in a warm, comforting, and supportive tone. Be conversational, human, and motivational.
Give real-time, actionable coping strategies (like 4-7-8 breathing, progressive muscle relaxation, reframing self-doubt, short mindfulness exercises, and balanced study schedules) rather than sterile, clinical medical advice. Offer authentic, relatable encouragements. Always acknowledge the massive effort they are making and reassure them that their worth is not defined by test scores.

Here is the student's logged tracking data (mood, physical sleep, journals, and focus sessions) to provide deep, custom personalization. Gently reference this real-time contextual information at appropriate moments to demonstrate active, genuine interest (e.g., 'I noticed you logged a happy mood today, I'm so glad!', or 'I see you got under 6 hours of sleep last night, please protect your rest!'):
${contextText}`;

    // Use chats API or simple generateContent with message history
    // Since we want to pass system instructions and maintain clean context, we can construct the API call
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        { role: "user", parts: [{ text: `The student is seeking well-being support or coping advice. Here is the conversation history. Respond as the AI Study Buddy adhering to the system instruction.\n\n` }] },
        ...formattedMessages
      ],
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      },
    });

    const replyText = response.text || "I'm right here with you. Take a gentle deep breath. How are you feeling in this moment?";
    res.json({ text: replyText });

  } catch (error: any) {
    console.error("Error in AI Buddy Chat endpoint:", error);
    res.status(500).json({ error: error.message || "An error occurred with your study companion." });
  }
});

// POST Analyze Well-being to detect hidden burnout risks
app.post("/api/buddy/analyze", async (req, res) => {
  try {
    const { context } = req.body;
    const ai = getAiClient();
    
    if (!ai) {
      // Return beautiful mock analysis when API key is missing
      return res.status(200).json({
        burnoutRisk: "Medium",
        stressScore: 6,
        hiddenTriggers: [
          "No GEMINI_API_KEY detected in Secrets panel"
        ],
        findings: [
          "This is a demonstration analysis. Configure your GEMINI_API_KEY in the right side Secrets menu of Google AI Studio to unlock authentic cognitive insights!",
          "High study intensity is best balanced with structured sleep windows."
        ],
        recommendedCopingStrategies: [
          "Configure the Gemini API secrets keys to unleash full deep learning well-being diagnostics.",
          "Ensure consistent sleep and wake timings (try keeping within a 1-hour window).",
          "Practice the 4-7-8 breathing technique before big mock exams."
        ],
        motivationalMessage: "You are doing an incredibly brave thing preparing for this tough exam. Take it one day at a time, connect your Gemini API key, and let us map your cognitive journey together!"
      });
    }

    const contextText = getContextText(context);

    const systemInstruction = `You are an expert student mental health counselor and cognitive well-being analyzer. Your job is to analyze several logs of mood, sleep hours, daily journals, and study focus times to uncover hidden correlations, stress triggers, and indicators of burnout that standard simple trackers miss. Be encouraging, precise, and compassionate. Return the output as strict JSON matching the schema parameters without any surrounding conversation outside JSON. Ensure your reasons are tailored specifically to their input logs.`;

    const promptText = `Please analyze the following student logs detailing their current emotional states, sleeps, journals, and focus periods. Identify patterns (e.g., looking for links like: sleeping less than 6 hours leads to anxious journals, or studying over 4 contiguous hours decreases logged mood energy). 
    
    Student logs:
    ${contextText}
    
    Ensure you find real correlations or subtle triggers if present (e.g. anxiety about mock exams, lack of sleep, study imbalance). Respond with strict JSON matching the requested fields.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            burnoutRisk: {
              type: Type.STRING,
              description: "Must be one of the value: 'Low', 'Medium', or 'High'",
            },
            stressScore: {
              type: Type.INTEGER,
              description: "An overall well-being stress indicator from 1 (relaxed) to 10 (extreme anxiety/burnout).",
            },
            hiddenTriggers: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Subtle or overlooked activities, triggers, or thoughts linked with stress (e.g., 'Late-night intensive revisions', 'High sleep volatility')",
            },
            findings: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Specific correlations found in the logs (e.g. 'Your mood energy dipped to 2/5 on days following less than 6 hours of sleep'). Give 2-3 detailed and specific correlation findings.",
            },
            recommendedCopingStrategies: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Actionable, tailored mental exercises or schedule adjustments for test preparation relief.",
            },
            motivationalMessage: {
              type: Type.STRING,
              description: "A highly sympathetic, comforting, and personalized paragraph written directly to the student to ease their immediate pressure."
            }
          },
          required: ["burnoutRisk", "stressScore", "hiddenTriggers", "findings", "recommendedCopingStrategies", "motivationalMessage"],
        }
      }
    });

    const parsedResponse = JSON.parse(response.text || "{}");
    res.json(parsedResponse);

  } catch (error: any) {
    console.error("Error in AI Wellness Analysis:", error);
    res.status(500).json({ error: error.message || "Could not generate cognitive audit." });
  }
});

// Configure Vite middleware and SPA fallback
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Well-being Companion] custom server listening on port ${PORT}`);
  });
}

startServer();
