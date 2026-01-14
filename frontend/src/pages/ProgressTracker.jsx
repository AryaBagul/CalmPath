import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Calendar from "react-calendar";
import { format } from "date-fns";
import { auth, db } from "../firebase";
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { getRecommendedActivities } from "../utils/activityLogic";
import "react-calendar/dist/Calendar.css";
import "../styles/ProgressTracker.css";

export default function ProgressTracker() {
    const navigate = useNavigate();
    const [date, setDate] = useState(new Date());
    const [achievements, setAchievements] = useState([]);
    const [newAchievement, setNewAchievement] = useState("");
    const [activities, setActivities] = useState([]);
    const [userProfile, setUserProfile] = useState(null);

    const [loading, setLoading] = useState(false);

    // Format date as key for Firestore (e.g., "2023-10-27")
    const dateStr = format(date, "yyyy-MM-dd");
    const dateKey = `progress_${dateStr}`;

    // Load user profile and then data for selected date
    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged((user) => {
            if (user) {
                const fetchAllData = async () => {
                    setLoading(true);
                    try {
                        // 1. Fetch User Profile (Age/Level)
                        let profile = userProfile;
                        if (!profile) {
                            const userRef = doc(db, "users", user.uid);
                            const userSnap = await getDoc(userRef);
                            if (userSnap.exists()) {
                                profile = userSnap.data();
                                setUserProfile(profile);
                            }
                        }

                        // 2. Fetch Progress for specific date
                        const progressRef = doc(db, "users", user.uid, "progress", dateStr);
                        const progressSnap = await getDoc(progressRef);

                        let firestoreActivities = [];
                        let firestoreAchievements = [];

                        if (progressSnap.exists()) {
                            const data = progressSnap.data();
                            firestoreActivities = data.activities || [];
                            firestoreAchievements = data.achievements || [];
                        } else {
                            // Fallback to localStorage migration
                            const savedData = localStorage.getItem(dateKey);
                            if (savedData) {
                                const parsedData = JSON.parse(savedData);
                                firestoreActivities = parsedData.activities || [];
                                firestoreAchievements = parsedData.achievements || [];
                            }
                        }

                        // 3. Reconstruct full activities list to ensure we have names/ids even if only partial data in Firestore
                        if (profile) {
                            const recommended = getRecommendedActivities(profile.age || 5, profile.autismLevel || "Level 1");
                            const mergedActivities = recommended.map(act => {
                                const saved = firestoreActivities.find(s => s.id === act.id);
                                return {
                                    ...act,
                                    completed: saved ? saved.completed : false
                                };
                            });
                            setActivities(mergedActivities);
                        } else {
                            setActivities(firestoreActivities);
                        }

                        setAchievements(firestoreAchievements);

                    } catch (error) {
                        console.error("Error fetching progress from Firestore:", error);
                    } finally {
                        setLoading(false);
                    }
                };
                fetchAllData();
            } else {
                setLoading(false);
            }
        });

        return () => unsubscribe();
    }, [dateStr, dateKey]);

    // Save data whenever achievements change
    const saveToFirestore = async (updatedAchievements) => {
        const user = auth.currentUser;
        if (user) {
            const progressRef = doc(db, "users", user.uid, "progress", dateStr);
            try {
                // Prepare minimal form for Firestore
                const minimalActivities = activities.map(act => ({
                    id: act.id,
                    text: act.text,
                    completed: act.completed || false
                }));

                const progressSnap = await getDoc(progressRef);
                if (progressSnap.exists()) {
                    await updateDoc(progressRef, {
                        achievements: updatedAchievements,
                        activities: minimalActivities,
                        lastUpdated: serverTimestamp()
                    });
                } else {
                    await setDoc(progressRef, {
                        activities: minimalActivities,
                        achievements: updatedAchievements,
                        lastUpdated: serverTimestamp()
                    });
                }
            } catch (error) {
                console.error("Error saving achievements to Firestore:", error);
            }
        }

        // Local storage remains as cache
        const data = {
            achievements: updatedAchievements,
            activities: activities
        };
        localStorage.setItem(dateKey, JSON.stringify(data));
    };

    const handleAddAchievement = () => {
        if (!newAchievement.trim()) return;
        const updatedAchievements = [...achievements, newAchievement];
        setAchievements(updatedAchievements);
        saveToFirestore(updatedAchievements);
        setNewAchievement("");
    };

    const handleRemoveAchievement = (index) => {
        const updatedAchievements = achievements.filter((_, i) => i !== index);
        setAchievements(updatedAchievements);
        saveToFirestore(updatedAchievements);
    };

    // Filter to only completed activities for the list
    const completedActivities = activities.filter(act => act.completed);

    // Calculate focus time: 10 minutes per completed activity
    const focusTime = completedActivities.length * 10;

    // Dynamic Tips Logic
    const getDynamicTips = () => {
        const tips = [];
        const completedCount = completedActivities.length;
        const totalCount = activities.length;

        // General progress tips
        if (completedCount === 0 && totalCount > 0) {
            tips.push({
                title: "Slow Start",
                text: "Don't worry! Every child has their own pace. Try starting with a simple sensory activity.",
                type: "orange"
            });
        } else if (completedCount > 0 && completedCount < totalCount / 2) {
            tips.push({
                title: "Great Start!",
                text: "Your child is making progress. Keep encouraging them with small rewards.",
                type: "coral"
            });
        } else if (completedCount >= totalCount / 2 && completedCount < totalCount) {
            tips.push({
                title: "Building Momentum",
                text: "Halfway there! Your child is showing great focus today.",
                type: "red"
            });
        }

        // Activity specific tips
        const hasDigital = activities.some(a => a.text.toLowerCase().includes("game") || a.text.toLowerCase().includes("memory"));
        const hasSensory = activities.some(a => a.text.toLowerCase().includes("sensory") || a.text.toLowerCase().includes("sand") || a.text.toLowerCase().includes("bubbles"));

        if (hasDigital) {
            tips.push({
                title: "Digital Balance",
                text: "Remember to take short eye-breaks after digital games to prevent fatigue.",
                type: "orange"
            });
        }

        if (hasSensory) {
            tips.push({
                title: "Sensory Success",
                text: "Sensory play helps with regulation. Notice which textures your child enjoys most!",
                type: "coral"
            });
        }

        // Ensure at least 3 tips
        const defaultTips = [
            {
                title: "Consistent Routine",
                text: "Try to maintain the same start time for daily activities to reduce anxiety.",
                type: "red"
            },
            {
                title: "Celebrate Wins",
                text: "Even small achievements deserve a high-five or a happy dance! 🌟",
                type: "coral"
            },
            {
                title: "Visual Aids",
                text: "Using visual timers or schedules can help your child transition between activities.",
                type: "orange"
            }
        ];

        let defaultIdx = 0;
        while (tips.length < 3 && defaultIdx < defaultTips.length) {
            if (!tips.find(t => t.title === defaultTips[defaultIdx].title)) {
                tips.push(defaultTips[defaultIdx]);
            }
            defaultIdx++;
        }

        return tips.slice(0, 3);
    };

    const dynamicTips = getDynamicTips();

    return (
        <div className="progress-page" style={{ height: "100vh", background: "linear-gradient(180deg, #f6e3cf, #f1dcc5)", overflow: "hidden" }}>
            {/* Header */}
            <header className="dashboard-header" style={{ padding: "15px 0 15px 0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div className="header-left" style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                    <div>
                        <h1 className="brand-title" style={{ margin: 0, fontSize: "24px" }}>CalmPath</h1>
                        <p className="dashboard-tagline" style={{ margin: 0, fontSize: "12px" }}>Where puzzle finds calm</p>
                    </div>
                    <button
                        className="back-btn header-back-btn"
                        onClick={() => navigate("/dashboard")}
                        style={{
                            background: "#ead3b8",
                            border: "none",
                            color: "#6b4f3a",
                            fontSize: "12px",
                            cursor: "pointer",
                            fontWeight: "600",
                            padding: "6px 14px",
                            borderRadius: "15px",
                            marginTop: "5px",
                            width: "fit-content"
                        }}
                    >
                        ← Back to Dashboard
                    </button>
                </div>

                <div className="page-title" style={{ fontSize: "28px", fontWeight: "700", color: "#6b4f3a" }}>
                    Progress Tracker
                </div>

                <div className="header-right" style={{ display: "flex", alignItems: "center", gap: "15px" }}>
                    <div className="profile-circle">{userProfile?.username?.charAt(0) || "U"}</div>
                    <button className="routine-logout" onClick={() => {
                        localStorage.removeItem("autismLevel");
                        navigate("/");
                    }}>Logout</button>
                </div>
            </header>

            <div className="main-container" style={{ padding: "0 10px 20px", height: "calc(100vh - 100px)" }}>
                <div className="progress-content" style={{ height: "100%" }}>
                    <div className="left-panel">
                        <div className="calendar-section">
                            <h3 style={{ fontSize: "1.1rem", marginBottom: "10px" }}>Select Date</h3>
                            <Calendar onChange={setDate} value={date} className="custom-calendar" />
                        </div>

                        <div className="stats-container">
                            <div className="stats-grid">
                                <div className="stat-card mood">
                                    <span className="stat-label">WEEKLY MOOD</span>
                                    <div className="stat-value">
                                        <span className="emoji">😅</span> Happy
                                    </div>
                                </div>
                                <div className="stat-card focus">
                                    <span className="stat-label">FOCUS TIME</span>
                                    <div className="stat-value">{focusTime}m Today</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="details-section">
                        <h2>
                            {format(date, "MMMM do, yyyy")}
                            {loading && <span style={{ fontSize: "14px", marginLeft: "10px", fontWeight: "normal", color: "#8a6b52" }}> (Loading...)</span>}
                        </h2>

                        <div className="section-block">
                            <h3>🏆 Achievements</h3>
                            <div className="add-achievement">
                                <input
                                    type="text"
                                    placeholder="What did your child achieve today?"
                                    value={newAchievement}
                                    onChange={(e) => setNewAchievement(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleAddAchievement()}
                                />
                                <button onClick={handleAddAchievement}>Add</button>
                            </div>
                            {achievements.length === 0 ? (
                                <p className="empty-text">No achievements recorded yet.</p>
                            ) : (
                                <ul className="achievement-list">
                                    {achievements.map((item, index) => (
                                        <li key={index}>
                                            <span>{item}</span>
                                            <button onClick={() => handleRemoveAchievement(index)} className="delete-btn">×</button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        <div className="section-block">
                            <h3>🎯 Completed Activities</h3>
                            {activities.length === 0 ? (
                                <p className="empty-text">No activities assigned for this day.</p>
                            ) : (
                                <ul className="activity-history-list">
                                    {activities.map((act, index) => (
                                        <li key={index} className={`activity-item ${act.completed ? "status-completed" : "status-pending"}`}>
                                            <span className="activity-name">{act.text}</span>
                                            {act.completed && <span className="check-icon">✅</span>}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        <div className="section-block tips-section">
                            <h3>💡 Parenting Tips</h3>
                            <div className="tips-list">
                                {dynamicTips.map((tip, index) => (
                                    <div key={index} className={`tip-card ${tip.type}`}>
                                        <h4>{tip.title}</h4>
                                        <p>{tip.text}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div >
    );
}
