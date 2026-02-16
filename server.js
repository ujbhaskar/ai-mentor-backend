import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Root test route
app.get("/", (req, res) => {
  res.send("Server is running 🚀");
});

// Start mentor session
app.post("/api/mentor/start", async (req, res) => {
  const { language, level } = req.body;

  const prompt = `
You are a senior programming mentor.

Teach ${language} at ${level} level.

Give:
1. Short explanation
2. One coding problem

Respond ONLY with raw JSON.
Do NOT use markdown.
Do NOT wrap in code blocks.

Format:
{
  "explanation": "",
  "problem": ""
}
`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7
    });

    const content = response.choices[0].message.content;

    // Remove markdown fences if AI still adds them
    const cleaned = content
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch (parseError) {
      console.error("JSON parse failed:", cleaned);
      return res.status(500).json({ error: "Invalid JSON from AI" });
    }

    res.json(parsed);

  } catch (err) {
    console.error("AI request error:", err);
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/mentor/evaluate", async (req, res) => {
    const { language, level, problem, userCode } = req.body;
  
    const prompt = `
  You are a senior programming mentor.
  
  Language: ${language}
  Level: ${level}
  
  Problem:
  ${problem}
  
  User Solution:
  ${userCode}
  
  Evaluate the solution.
  
  Respond ONLY with raw JSON.
  Do NOT use markdown.
  Do NOT wrap in code blocks.
  
  Format:
  {
    "correctness": "",
    "mistakes": "",
    "improved_solution": "",
    "rating": "",
    "encouragement": "",
    "next_topic": ""
  }
  `;
  
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.5
      });
  
      const content = response.choices[0].message.content;
  
      const cleaned = content
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();
  
      let parsed;
      try {
        parsed = JSON.parse(cleaned);
      } catch (parseError) {
        console.error("JSON parse failed:", cleaned);
        return res.status(500).json({ error: "Invalid JSON from AI" });
      }
  
      res.json(parsed);
  
    } catch (err) {
      console.error("AI request error:", err);
      res.status(500).json({ error: err.message });
    }
  });
  

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
