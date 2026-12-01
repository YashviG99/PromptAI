import express from "express";
import helmet from "helmet";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = Number(process.env.PORT) || 3000;
const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "100kb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    apiKeyConfigured: Boolean(process.env.GEMINI_API_KEY),
    model: MODEL
  });
});

app.post("/api/ask", async (req, res) => {
  try {
    const { prompt, history = [] } = req.body ?? {};

    if (typeof prompt !== "string" || !prompt.trim()) {
      return res.status(400).json({ error: "Please enter a question first." });
    }
    if (prompt.length > 8000) {
      return res.status(400).json({ error: "Please keep your prompt under 8,000 characters." });
    }
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({ error: "Gemini API key is missing. Add it to your .env file and restart PromptAI." });
    }

    const safeHistory = Array.isArray(history)
      ? history.slice(-12).filter(item =>
          item &&
          ["user", "model"].includes(item.role) &&
          typeof item.text === "string" &&
          item.text.length <= 8000
        )
      : [];

    const contents = [
      ...safeHistory.map(item => ({
        role: item.role,
        parts: [{ text: item.text }]
      })),
      { role: "user", parts: [{ text: prompt.trim() }] }
    ];

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    console.log(`Gemini request using ${MODEL}`);

    const result = await Promise.race([
      ai.models.generateContent({ model: MODEL, contents }),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("PROMPTAI_TIMEOUT")), 15000)
      )
    ]);

    const answer = result.text?.trim();
    if (!answer) {
      return res.status(502).json({ error: "The AI service returned an empty answer. Please try again." });
    }

    return res.json({ answer });
  } catch (error) {
    const message = String(error?.message || "");
    const status = Number(error?.status || error?.code || 0);
    console.error("Gemini request failed:", message);

    if (message.includes("PROMPTAI_TIMEOUT")) {
      return res.status(504).json({ error: "The AI is taking longer than expected. Please try again." });
    }
    if (status === 503 || /UNAVAILABLE|high demand/i.test(message)) {
      return res.status(503).json({ error: "Gemini is temporarily busy. Please wait a little and try again." });
    }
    if (status === 429 || /quota|rate.?limit/i.test(message)) {
      return res.status(429).json({ error: "Gemini API usage limit reached. Please try again later." });
    }
    if (status === 401 || status === 403 || /API key|unauthorized|permission/i.test(message)) {
      return res.status(502).json({ error: "Gemini rejected the API key. Check that it is correct and active." });
    }
    return res.status(502).json({ error: "Could not generate an answer. Check your internet connection and Gemini API access." });
  }
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`\nPromptAI is running at http://localhost:${PORT}`);
  console.log(`Gemini API key: ${process.env.GEMINI_API_KEY ? "configured" : "NOT configured"}`);
  console.log(`Gemini model: ${MODEL}\n`);
});
