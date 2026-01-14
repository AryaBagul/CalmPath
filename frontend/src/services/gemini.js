import { auth, db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";

export async function getGeminiResponse(ageParam, levelParam) {
    try {
        let age = ageParam;
        let autismLevel = levelParam;

        // If not provided, fetch from Firestore
        if (!age || !autismLevel) {
            const user = auth.currentUser;
            if (!user) throw new Error("No user data provided and no user logged in");

            const docRef = doc(db, "users", user.uid);
            const snap = await getDoc(docRef);
            if (!snap.exists()) throw new Error("User data not found");

            const data = snap.data();
            age = data.age;
            autismLevel = data.autismLevel;
        }

        // 3️⃣ Send age + autismLevel to backend
        const response = await fetch("http://localhost:5000/api/routine", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                age,
                autismLevel,
            }),
        });

        if (!response.ok) {
            console.error("Failed to fetch routine, using fallback.");
            return getRoutineFallback(age, autismLevel);
        }

        const data = await response.json();
        return data.routine;

    } catch (error) {
        console.error("Gemini fetch error, using fallback:", error);
        return getRoutineFallback(ageParam || 5, levelParam || "Level 1");
    }
}

const getRoutineFallback = (age, level) => {
    const ageNum = Number(age);
    const isLevel34 = level.includes("3") || level.includes("4");

    const sections = {
        morning: `🌅 **MORNING FUN**
- **08:00 AM - 08:30 AM**: 🚀 **Super Hero Wake Up!** Stretch like a star! ⭐🌟
- **08:30 AM - 09:00 AM**: 🥣 **Yummy Tummy Breakfast** with some happy music! 🍳🎶
- **09:00 AM - 09:30 AM**: ${isLevel34 ? '🐶 **Animal Sounds** digital game and messy sensory play! 🎨🐾' : '🧠 **Memory Matching** digital game and a sunny morning stroll! ☀️🏃‍♂️'}
- **09:30 AM - 10:00 AM**: 🧱 **Building Towers** with blocks or drawing a colorful rainbow! 🌈🖍️`,

        afternoon: `☀️ **AFTERNOON ADVENTURES**
- **12:00 PM - 12:45 PM**: 🍱 **Super Power Lunch** and some "Quiet Me" time. 🤫🍱
- **12:45 PM - 01:30 PM**: ${isLevel34 ? '🌊 **Water Magic** exploration or playing with soft sand! 🏖️🫧' : '🔢 **Routine Builder** activity and playing in the magic backyard! 🌳🏰'}
- **01:30 PM - 03:00 PM**: 💤 **Dreamland Nap** or relaxing with a cozy weighted blanket. 🛋️🧸
- **03:00 PM - 03:30 PM**: ${isLevel34 ? '📋 **PECS Card** fun and a crunchy-munchy snack! 🍎🍪' : '🧩 **Pattern Game** digital activity and yummy snack time! 🥨🍉'}`,

        evening: `🌆 **EVENING CALM**
- **06:00 PM - 06:45 PM**: 🏠 **Family Feast!** Sharing our favorite color of the day! 🌈🍽️
- **06:45 PM - 07:30 PM**: ${isLevel34 ? '🧘 **Zen Yoga** or playing in a soft, dim light glow! 🕯️✨' : '💬 **Chat Practice** and being a "Super Helper" at home! 🧹🧤'}
- **07:30 PM - 08:00 PM**: 🎭 **Emotion Matcher** game! Let\'s make happy faces! 😄✨`,

        night: `🌙 **NIGHTY NIGHT**
- **08:00 PM - 08:30 PM**: 🛁 **Bubble Party!** Warm bath with lots of tickly bubbles! 🫧🛀
- **08:30 PM - 09:00 PM**: 📖 **Story Time!** PJ time and reading a magic book! 📚🧸
- **09:00 PM**: ${ageNum <= 5 ? '🧸 **Tuck-in Time** with white noise and sweet dreams! 😴🌙' : '🎵 **Cloud Music** listening and cozy lights out. ✨💤'}`
    };

    return `${sections.morning}\n\n${sections.afternoon}\n\n${sections.evening}\n\n${sections.night}\n\n*(Note: AI is taking a short nap! 😴 This is your specialized **Level ${level} Fun Schedule**!)*`;
};

const getInteractiveFallback = (message) => {
    const msg = message.toLowerCase();

    if (msg.includes("hi") || msg.includes("hello") || msg.includes("hey")) {
        return "Hello there! I'm so happy to talk to you today!";
    }
    if (msg.includes("how are you")) {
        return "I'm doing wonderful, especially now that we're chatting! How are you?";
    }
    if (msg.includes("sad") || msg.includes("upset") || msg.includes("cry") || msg.includes("bad")) {
        return "I'm sorry you're feeling this way. Remember, I'm here for you. Want to take a deep breath together?";
    }
    if (msg.includes("happy") || msg.includes("good") || msg.includes("great") || msg.includes("fun")) {
        return "That's amazing! Your smile makes me happy too!";
    }
    if (msg.includes("name")) {
        return "I'm your CalmPath Buddy! I'm here to be your friend.";
    }
    if (msg.includes("bye") || msg.includes("goodbye")) {
        return "Goodbye! I'll be here whenever you want to talk again. Have a calm day!";
    }
    if (msg.includes("thank")) {
        return "You're very welcome! Friends always help each other.";
    }

    const genericFallbacks = [
        "That sounds interesting! Tell me more about that.",
        "I'm listening! You're doing a great job sharing.",
        "That's a nice thought. What else are you thinking about?",
        "I love hearing what you have to say!",
        "You are a very kind person. I like chatting with you.",
        "Let's keep chatting! I'm all ears."
    ];
    return genericFallbacks[Math.floor(Math.random() * genericFallbacks.length)];
};

export async function sendChatToGemini(message, age, autismLevel) {
    try {
        const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

        // If key is missing or placeholder, use interactive fallback
        if (!API_KEY || API_KEY === "your_api_key_here") {
            console.warn("Gemini API key missing. Using interactive fallback.");
            return getInteractiveFallback(message);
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

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }]
            }),
        });

        const data = await response.json();

        if (!response.ok) {
            console.error("Gemini API Error:", data.error?.message);
            return getInteractiveFallback(message);
        }

        return data.candidates[0].content.parts[0].text;
    } catch (error) {
        console.error("Chat API error:", error);
        return getInteractiveFallback(message);
    }
}
