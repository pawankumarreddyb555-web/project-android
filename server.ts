import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Lazy initialization of Gemini client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      throw new Error("GEMINI_API_KEY environment variable is not configured.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API endpoints FIRST

  // AI Hint Generation Endpoint
  app.post("/api/gemini/hint", async (req, res) => {
    try {
      const { question, options, subject, chapter } = req.body;
      if (!question || !options || !Array.isArray(options) || !subject || !chapter) {
        return res.status(400).json({ error: "Missing required parameters: question, options, subject, chapter" });
      }

      const ai = getGeminiClient();
      const prompt = `You are Akshara-Deepa, an encouraging and clever AI tutor for a 10th-grade (SSLC) student in rural India.
Provide a concise, highly readable 1-2 sentence hint or explanation for this question in ${subject} (${chapter}).
Rules:
1. Do NOT give away the exact correct answer or specify the correct option letter.
2. Explain the fundamental physical, mathematical, or historical concept.
3. Keep the language simple, warm, and easy to understand for a student.

Question: ${question}
Options: ${options.map((opt: string, i: number) => `${i + 1}. ${opt}`).join(", ")}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });

      const hintText = response.text || "No hint found. Read carefully and try again!";
      return res.json({ hint: hintText.trim() });
    } catch (error: any) {
      console.error("Gemini API error in /api/gemini/hint:", error);
      return res.status(500).json({ 
        error: "Failed to generate AI hint. Please make sure GEMINI_API_KEY is configured in Settings > Secrets.",
        details: error.message 
      });
    }
  });

  // Syllabus tracker details (static questions database can be loaded here too, or served directly from frontend)
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // Vite integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    // Use express v4 method
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Akshara-Deepa Tutor backend running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
