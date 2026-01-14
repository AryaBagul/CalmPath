import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { callGemini } from "./gemini.js";

dotenv.config();

const app = express();
const PORT = 5000;

// ---------- MIDDLEWARES ----------
app.use(cors());
app.use(express.json());

// ---------- HEALTH CHECK ----------
app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
});

// ---------- ROUTINE GENERATION ----------
app.post("/api/routine", async (req, res) => {
    try {
        // ✅ Receive data from frontend (Firestore-based)
        const { age, autismLevel } = req.body;

        if (!age || !autismLevel) {
            return res.status(400).json({
                error: "Child age and autism level are required",
            });
        }

        console.log(`📩 Incoming routine request for: Age ${age}, Level ${autismLevel}`);

        // ✅ Personalized Gemini prompt
        const prompt = `
You are a fun, friendly, and supportive assistant for autistic children. 
Child Profile:
- Age: ${age} years old
- Autism Support Level: ${autismLevel}

TASK:
Create a highly structured and EXTREMELY VISUAL daily routine for this child. 
The routine MUST be divided into these exactly 4 sections:
1. 🌅 MORNING FUN
2. ☀️ AFTERNOON ADVENTURES
3. 🌆 EVENING CALM
4. 🌙 NIGHTY NIGHT

GUIDELINES:
- **EMOJI EXPLOSION**: Use LOTS of emojis to make the routine colorful and engaging for a child. Every activity should have at least 2 relevant emojis! 🚀🌈🍎
- **FUN NAMES**: Use exciting names for routines (e.g., "Yummy Tummy Breakfast Time" 🍳, "Super Hero Stretching" 🦸‍♂️).
- **BREAKDOWN THE DAY**: Ensure the routine covers the entire day from waking up to sleeping.
- **SPECIFIC TIME SLOTS**: Use specific, clear time slots for EVERY activity (e.g., "08:00 AM - 08:15 AM").
- **MIXED ACTIVITIES**: For each section, include:
    - At least ONE Digital Activity from our app (e.g., Memory Matching 🧠, Facial Expression Match 🎭, Sound Association 🔔, Puzzle games 🧩, Routine Sequencing 🔢, Visual Sorting 🎨, PECS 📋, Conversation Practice 💬).
    - At least TWO Non-Digital Activities (e.g., Bubbles 🫧, Kinetic Sand 🏖️, Plushie Hugs 🧸, Nature Walk 🍃, Drawing 🖍️, Helping mommy/daddy 🏠).
- **TAILOR TO PROFILE**: Keep it simple and encouraging. 
    - For Level 3/4, use very short sentences and focus on sensory "wow" moments.
    - For Level 1/2, add a bit more "challenge" but keep it fun.

Example format:
🌅 **MORNING FUN**
- **08:00 AM - 08:15 AM**: 🚀 **Super Hero Wake Up!** Stretch like a star! ⭐🌟
- **08:15 AM - 08:30 AM**: 👕 **Magic Dressing Time!** Pick your favorite shirt! 👕🌈
- **08:30 AM - 09:00 AM**: 🥣 **Yummy Tummy Breakfast** and "Animal Sounds" game! 🐶🐱🥣
...and so on for all 4 parts.
`;

        const routine = await callGemini(prompt);

        res.json({ routine });

    } catch (error) {
        console.error("🔥 Gemini Error:", error.message);
        res.status(500).json({
            error: "Gemini failed",
            details: error.message,
        });
    }
});

// ---------- CHAT BUDDY API ----------
app.post("/api/chat", async (req, res) => {
    try {
        const { message, age, autismLevel } = req.body;

        if (!message) {
            return res.status(400).json({ error: "Message is required" });
        }

        const prompt = `
You are a friendly, supportive, and safe chat buddy for an autistic child.
Child Profile:
- Age: ${age || 5}
- Autism Level: ${autismLevel || "Level 1"}

Your Instructions:
1. Reply in a short, simple, and encouraging sentence.
2. Keep the answer under 20 words.
3. Be patient and kind.
4. If the child is upset, offer a calming thought.
5. Do NOT give long lectures. Just chat like a friend.

Child says: "${message}"
Response:
`;
        const reply = await callGemini(prompt);
        res.json({ reply });

    } catch (error) {
        console.error("🔥 Chat Error:", error.message);
        // Send the actual error message to the frontend
        res.status(500).json({ error: error.message || "Chat failed" });
    }
});

// ---------- START SERVER ----------
app.listen(PORT, () => {
    console.log(`✅ Backend running on http://localhost:${PORT}`);
});
