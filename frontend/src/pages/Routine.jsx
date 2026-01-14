import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getGeminiResponse } from "../services/gemini";
import { format } from "date-fns";
import "../styles/Activities.css";
import { auth, db } from "../firebase";
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { getRecommendedActivities } from "../utils/activityLogic";
import ChatBuddy from "../components/ChatBuddy";

export default function Routine() {
    const navigate = useNavigate();
    const [routineText, setRoutineText] = useState("Loading routine...");
    const [activities, setActivities] = useState([]);
    const [activeActivity, setActiveActivity] = useState(null);
    const [childName, setChildName] = useState("User");
    const [user, setUser] = useState(null);
    const [selectedLevel, setSelectedLevel] = useState(localStorage.getItem("autismLevel") || "Level 1");
    const [childAge, setChildAge] = useState(5);

    const dateStr = format(new Date(), "yyyy-MM-dd");
    const todayKey = `progress_${dateStr}`;

    // 1. Initial Auth & User Profile Fetch
    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged(async (currentUser) => {
            setUser(currentUser);
            if (currentUser) {
                try {
                    const docRef = doc(db, "users", currentUser.uid);
                    const snap = await getDoc(docRef);
                    if (snap.exists()) {
                        const data = snap.data();
                        setChildAge(data.age || 5);
                        setChildName(data.username || "User");
                        // Only set level if we haven't touched it yet (or just take priority from DB)
                        const dbLevel = data.autismLevel || "Level 1";
                        setSelectedLevel(dbLevel);
                        localStorage.setItem("autismLevel", dbLevel);
                    }
                } catch (error) {
                    console.error("Error fetching user profile:", error);
                }
            } else {
                // Formatting fallback
                const storedLevel = localStorage.getItem("autismLevel") || "Level 1";
                setSelectedLevel(storedLevel);
            }
        });
        return () => unsubscribe();
    }, []);

    // 2. Fetch Routine & Activities whenever Level or Age changes
    useEffect(() => {
        const fetchData = async () => {
            console.log(`🟡 Fetching data for Age: ${childAge}, Level: ${selectedLevel}`);
            setRoutineText(`Loading a specialized routine for Age ${childAge} (${selectedLevel})...`);

            // A. Get Gemini Routine
            try {
                const aiResponse = await getGeminiResponse(childAge, selectedLevel);
                setRoutineText(aiResponse);
            } catch (err) {
                setRoutineText("AI is resting or server is disconnected. Please refresh soon!");
            }

            // B. Get Recommended Activities
            const recommended = getRecommendedActivities(childAge, selectedLevel);

            // C. Merge with completion status
            let initialActivities = recommended.map(act => ({ ...act, completed: false }));

            try {
                if (user) {
                    const progressRef = doc(db, "users", user.uid, "progress", dateStr);
                    const progressSnap = await getDoc(progressRef);

                    if (progressSnap.exists()) {
                        const progressData = progressSnap.data();
                        initialActivities = recommended.map(act => ({
                            ...act,
                            completed: progressData.activities?.find(s => s.id === act.id)?.completed || false
                        }));
                    }
                } else {
                    const savedData = JSON.parse(localStorage.getItem(todayKey) || "{}");
                    if (savedData.activities) {
                        initialActivities = recommended.map(act => ({
                            ...act,
                            completed: savedData.activities?.find(s => s.id === act.id)?.completed || false
                        }));
                    }
                }
            } catch (e) {
                console.error("Error merging progress:", e);
            }

            setActivities(initialActivities);
        };

        fetchData();
    }, [selectedLevel, childAge, user, todayKey, dateStr]);

    const handleLevelChange = async (newLevel) => {
        setSelectedLevel(newLevel);
        localStorage.setItem("autismLevel", newLevel);

        // If logged in, update profile too so it persists
        if (user) {
            try {
                const userRef = doc(db, "users", user.uid);
                await updateDoc(userRef, { autismLevel: newLevel });
            } catch (error) {
                console.error("Failed to update level in Firestore:", error);
            }
        }
    };

    const toggleActivity = (id) => {
        const activity = activities.find(a => a.id === id);
        if (activity) {
            setActiveActivity(activity);
        }
    };

    const handleActivityComplete = async () => {
        if (!activeActivity) return;

        const updatedActivities = activities.map(act =>
            act.id === activeActivity.id ? { ...act, completed: true } : act
        );
        setActivities(updatedActivities);

        // Save to Firestore (Only save necessary data, avoid functions/components)
        if (user) {
            const progressRef = doc(db, "users", user.uid, "progress", dateStr);
            const minimalActivities = updatedActivities.map(act => ({
                id: act.id,
                text: act.text,
                completed: act.completed
            }));

            try {
                const progressSnap = await getDoc(progressRef);
                if (progressSnap.exists()) {
                    await updateDoc(progressRef, {
                        activities: minimalActivities,
                        lastUpdated: serverTimestamp()
                    });
                } else {
                    await setDoc(progressRef, {
                        activities: minimalActivities,
                        achievements: [],
                        lastUpdated: serverTimestamp()
                    });
                }
            } catch (error) {
                console.error("Error saving progress to Firestore:", error);
            }
        }

        // Keep localStorage as fallback/cache
        const savedData = JSON.parse(localStorage.getItem(todayKey) || "{}");
        savedData.activities = updatedActivities;
        localStorage.setItem(todayKey, JSON.stringify(savedData));

        setTimeout(() => setActiveActivity(null), 500);
    };

    const parseRoutine = (text) => {
        if (!text || text.includes("Loading")) return null;

        const sections = [
            { title: "MORNING FUN", emoji: "🌅" },
            { title: "AFTERNOON ADVENTURES", emoji: "☀️" },
            { title: "EVENING CALM", emoji: "🌆" },
            { title: "NIGHTY NIGHT", emoji: "🌙" }
        ];

        const parsed = sections.map((s, idx) => {
            const nextSection = sections[idx + 1];
            let regex;

            if (nextSection) {
                regex = new RegExp(`[${s.emoji}]\\s*\\*?\\*?${s.title}\\*?\\*?\\s*([\\s\\S]*?)(?=[${nextSection.emoji}]\\s*\\*?\\*?${nextSection.title}|$)`, "i");
            } else {
                regex = new RegExp(`[${s.emoji}]\\s*\\*?\\*?${s.title}\\*?\\*?\\s*([\\s\\S]*)`, "i");
            }

            const match = text.match(regex);
            let content = match ? match[1].trim() : "";
            content = content.replace(/^[:\-*]*\s*/, "").trim();

            return {
                ...s,
                content: content || "Relaxing time... ✨",
                color: "#ead3b8" // Dark Beige
            };
        });

        if (parsed.every(p => p.content === "Relaxing time... ✨")) return null;

        return parsed;
    };

    const parsedRoutine = parseRoutine(routineText);

    return (
        <div className="routine-page" style={{ overflowY: "auto", height: "100vh" }}>
            {/* Header */}
            <header className="dashboard-header" style={{ padding: "20px 40px" }}>
                <div className="header-left" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div>
                        <h1 className="brand-title" style={{ margin: 0, fontSize: "28px" }}>CalmPath</h1>
                        <p className="dashboard-tagline" style={{ margin: 0, fontSize: "14px" }}>Where puzzle finds calm</p>
                    </div>

                    <button
                        className="back-btn"
                        onClick={() => navigate("/dashboard")}
                        style={{
                            background: "#ead3b8",
                            border: "none",
                            color: "#6b4f3a",
                            fontSize: "14px",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            gap: "5px",
                            fontWeight: "600",
                            padding: "10px 18px",
                            borderRadius: "20px",
                            width: "fit-content"
                        }}
                    >
                        ← Back to Dashboard
                    </button>
                </div>

                <div className="routine-title" style={{ flex: 1, textAlign: "center", fontSize: "32px", fontWeight: "700", color: "#6b4f3a" }}>
                    Routine for {childName}
                </div>

                <div className="header-right" style={{ display: "flex", alignItems: "center", gap: "15px" }}>
                    <select
                        value={selectedLevel}
                        onChange={(e) => handleLevelChange(e.target.value)}
                        style={{
                            padding: "8px 12px",
                            borderRadius: "15px",
                            border: "2px solid #ead3b8",
                            background: "#fff6eb",
                            color: "#6b4f3a",
                            fontWeight: "600",
                            cursor: "pointer"
                        }}
                    >
                        <option value="Level 1">Level 1</option>
                        <option value="Level 2">Level 2</option>
                        <option value="Level 3">Level 3</option>
                        <option value="Level 4">Level 4</option>
                    </select>
                    <div className="profile-circle">{childName.charAt(0).toUpperCase()}</div>
                    <button className="routine-logout" onClick={() => {
                        localStorage.removeItem("autismLevel");
                        navigate("/");
                    }}>Logout</button>
                </div>
            </header>

            <div style={{ padding: "0 60px 40px" }}>

                {/* Routine Card */}
                <div className="routine-card" style={{ maxWidth: "1200px" }}>
                    <h3 style={{ color: "#6b4f3a", marginBottom: "20px" }}>🧠 Today’s Routine</h3>

                    {!parsedRoutine ? (
                        <div style={{
                            whiteSpace: "pre-wrap",
                            textAlign: "left",
                            lineHeight: "1.6",
                            padding: "10px",
                            color: "#6b4f3a",
                            maxHeight: "400px",
                            overflowY: "auto"
                        }}>
                            {routineText}
                        </div>
                    ) : (
                        <div className="routine-grid-container">
                            {parsedRoutine.map((section, idx) => (
                                <div key={idx} className="routine-section-card" style={{ backgroundColor: section.color }}>
                                    <div className="section-header">
                                        <span className="section-emoji">{section.emoji}</span>
                                        <h4>{section.title}</h4>
                                    </div>
                                    <div className="section-content">
                                        {section.content.split('\n').filter(line => line.trim()).map((line, lIdx) => (
                                            <div key={lIdx} className="routine-line">
                                                {line.trim().startsWith('-') ? line.trim().substring(1).trim() : line.trim()}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Activities List */}
                <div className="routine-card">
                    <h3 style={{ color: "#6b4f3a" }}>🎯 Interactive Activities</h3>
                    <p style={{ fontSize: "0.9rem", color: "#8b7765", marginBottom: "15px" }}>Choose an activity to play</p>
                    <div className="activities-grid">
                        {activities.map((act) => (
                            <div key={act.id} style={{
                                padding: "20px",
                                background: act.completed ? "#d8c3ae" : "#fff6eb",
                                borderRadius: "20px",
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                cursor: "pointer",
                                transition: "all 0.3s",
                                border: act.completed ? "2px solid #b08968" : "2px solid #ead3b8",
                                boxShadow: "0 8px 20px rgba(107, 79, 58, 0.05)"
                            }}
                                className="calm-card"
                                onClick={() => toggleActivity(act.id)}
                            >
                                <div style={{
                                    width: "60px",
                                    height: "60px",
                                    background: act.completed ? "#b08968" : "#ead3b8",
                                    borderRadius: "15px",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontSize: "2rem",
                                    marginBottom: "12px",
                                    color: "white"
                                }}>
                                    {act.completed ? "✅" : "🎮"}
                                </div>
                                <span style={{
                                    color: "#6b4f3a",
                                    fontWeight: "600",
                                    textAlign: "center",
                                    fontSize: "0.95rem"
                                }}>
                                    {act.text}
                                </span>
                            </div>
                        ))}
                    </div>
                    <div style={{ marginTop: "30px" }}>
                        <ChatBuddy age={5} level={localStorage.getItem("autismLevel") || "Level 1"} />
                    </div>
                </div>
            </div>

            {/* Activity Modal */}
            {activeActivity && (
                <div className="activity-overlay">
                    <div className="activity-container" style={{ border: "4px solid var(--beige-medium)" }}>
                        <div className="activity-header" style={{ background: "var(--beige-light)" }}>
                            <h3 style={{ margin: 0, color: "var(--brown-dark)" }}>{activeActivity.text}</h3>
                            <button className="activity-close" style={{ background: "var(--beige-medium)" }} onClick={() => setActiveActivity(null)}>×</button>
                        </div>
                        <div className="activity-body">
                            <activeActivity.Component {...activeActivity.config} onComplete={handleActivityComplete} />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
