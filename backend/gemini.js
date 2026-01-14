import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import axios from "axios";

// Get correct folder path
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from backend folder
dotenv.config({ path: path.join(__dirname, ".env") });

const API_KEY = process.env.GEMINI_API_KEY;

if (!API_KEY) {
    throw new Error("❌ GEMINI_API_KEY missing in backend/.env");
} else {
    console.log(`🔑 API_KEY loaded: ${API_KEY.substring(0, 5)}...${API_KEY.substring(API_KEY.length - 4)}`);
}

export async function callGemini(prompt) {
    try {
        const response = await axios.post(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`,
            {
                contents: [
                    {
                        parts: [{ text: prompt }]
                    }
                ]
            },
            {
                headers: {
                    "Content-Type": "application/json"
                }
            }
        );

        return response.data.candidates[0].content.parts[0].text;
    } catch (err) {
        if (err.response) {
            console.error("❌ Gemini API Error Status:", err.response.status);
            console.error("❌ Gemini API Error Data:", JSON.stringify(err.response.data, null, 2));
        } else {
            console.error("❌ Gemini API Error Message:", err.message);
        }
        throw err;
    }
}
