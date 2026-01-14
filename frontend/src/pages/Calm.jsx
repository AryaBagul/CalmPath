import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";

export default function Calm() {
    const navigate = useNavigate();

    const [emotion, setEmotion] = useState("");
    const [isCalming, setIsCalming] = useState(false);

    // 🔊 Create audio ONCE
    const audioRef = useRef(new Audio("/sounds/calm-sound.mp3"));

    const calmMessages = {
        Anxious:
            "You are safe right now. Let us slow things down together. Breathe in gently. Hold. And slowly breathe out.",
        Overwhelmed:
            "It is okay to feel overwhelmed. You are doing your best. Take one slow breath at a time.",
        Angry:
            "Pause for a moment. Let the tension soften. Breathe in calm and breathe out stress.",
        Tired:
            "You have done enough for now. Allow your body to rest. Slow breathing will help you relax.",
    };

    // 🗣 Speak calmly
    const speakResponse = (text) => {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.85;
        utterance.pitch = 1;
        utterance.volume = 1;
        window.speechSynthesis.speak(utterance);
    };

    // 🌿 Start Calm Session
    const startCalm = () => {
        if (!emotion) {
            alert("Please select how you are feeling");
            return;
        }

        setIsCalming(true);

        // Play Music
        audioRef.current.loop = true;
        audioRef.current.volume = 0.4;
        audioRef.current.play().catch(e => console.log("Audio play failed:", e));

        // Speak Message
        speakResponse(calmMessages[emotion]);
    };

    // ⏹ Stop Session
    const stopCalm = () => {
        setIsCalming(false);
        setEmotion(""); // Optional: reset emotion or keep it

        audioRef.current.pause();
        audioRef.current.currentTime = 0;

        window.speechSynthesis.cancel();
    };

    return (
        <div style={{ minHeight: "100vh", background: "linear-gradient(180deg, #f6e3cf, #f1dcc5)", display: "flex", flexDirection: "column" }}>
            {/* HEADER */}
            <header style={{
                padding: "20px 40px",
                background: "transparent",
                display: "grid",
                gridTemplateColumns: "1fr auto 1fr",
                alignItems: "center"
            }}>
                {/* LEFT: Logo + Tagline + Back Button */}
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div>
                        <h1 style={{ margin: 0, fontSize: "28px", color: "#6b4f3a" }}>CalmPath</h1>
                        <span style={{ fontSize: "14px", color: "#8b7765" }}>Where puzzle finds calm</span>
                    </div>

                    <button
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
                            marginTop: "5px",
                            width: "fit-content"
                        }}
                        onMouseOver={(e) => e.target.style.background = "#e0c2a3"}
                        onMouseOut={(e) => e.target.style.background = "#ead3b8"}
                    >
                        ← Back to Dashboard
                    </button>
                </div>

                {/* CENTER: Page Title */}
                <h2 style={{ fontSize: "32px", fontWeight: "700", color: "#6b4f3a", margin: "0" }}>Calm Zone</h2>

                {/* RIGHT: Profile + Logout */}
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "10px", justifySelf: "end" }}>
                    <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: "#b08968", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: "bold" }}>U</div>
                    <button
                        onClick={() => {
                            stopCalm();
                            navigate("/");
                        }}
                        style={{
                            background: "#fff4e6",
                            border: "none",
                            color: "#6b4f3a",
                            fontSize: "14px",
                            cursor: "pointer",
                            fontWeight: "600",
                            padding: "8px 16px",
                            borderRadius: "18px"
                        }}
                        onMouseOver={(e) => e.target.style.background = "#edd8bf"}
                        onMouseOut={(e) => e.target.style.background = "#fff4e6"}
                    >
                        Logout
                    </button>
                </div>
            </header>

            {/* PAGE CONTENT */}
            <main style={{
                flex: 1,
                padding: "20px 40px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center"
            }}>
                <div style={{
                    background: "#fff4e6",
                    padding: "30px", // Reduced from 50px
                    borderRadius: "26px",
                    boxShadow: "0 20px 40px rgba(0, 0, 0, 0.08)",
                    textAlign: "center",
                    maxWidth: "550px", // Reduced from 600px
                    width: "100%",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center"
                }}>
                    <h2 style={{ fontSize: "2.5rem", color: "#6b4f3a", marginBottom: "10px" }}>Calm Now</h2>
                    <p style={{ fontSize: "1.1rem", color: "#8b7765", marginBottom: "20px" }}> {/* Reduced from 40px */}
                        Choose how you are feeling. I will help you calm down.
                    </p>

                    {/* Emotion Selector */}
                    <div style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: "20px",
                        marginBottom: "25px", // Reduced from 40px
                        width: "100%"
                    }}>
                        {["Anxious", "Overwhelmed", "Angry", "Tired"].map((e) => (
                            <button
                                key={e}
                                onClick={() => setEmotion(e)}
                                style={{
                                    padding: "15px 25px", // Reduced from 20px 30px
                                    fontSize: "1.1rem",
                                    borderRadius: "15px",
                                    border: emotion === e ? "2px solid #8d6e63" : "2px solid #eaddcf",
                                    background: emotion === e ? "#8d6e63" : "#fff",
                                    color: emotion === e ? "white" : "#6b4f3a",
                                    fontWeight: "600",
                                    cursor: "pointer",
                                    transition: "all 0.2s"
                                }}
                                onMouseOver={(event) => {
                                    if (emotion !== e) event.target.style.background = "#f7f1e3";
                                }}
                                onMouseOut={(event) => {
                                    if (emotion !== e) event.target.style.background = "#fff";
                                }}
                            >
                                {e}
                            </button>
                        ))}
                    </div>

                    {/* Breathing Visual */}
                    {isCalming && (
                        <div style={{ marginBottom: "30px" }}>
                            <div style={{
                                width: "100px",
                                height: "100px",
                                background: "#d7ccc8",
                                borderRadius: "50%",
                                margin: "0 auto 20px",
                                animation: "breathe 4s infinite ease-in-out",
                                border: "4px solid #bcaaa4"
                            }}></div>
                            <p style={{ fontSize: "1.2rem", color: "#6b4f3a" }}>
                                Breathe in slowly… breathe out gently
                            </p>
                        </div>
                    )}

                    {/* Calm Buttons */}
                    {!isCalming ? (
                        <button
                            onClick={startCalm}
                            style={{
                                background: "#6b4f3a",
                                color: "white",
                                padding: "18px 40px",
                                borderRadius: "30px",
                                fontSize: "1.2rem",
                                fontWeight: "bold",
                                border: "none",
                                cursor: "pointer",
                                boxShadow: "0 5px 15px rgba(107, 79, 58, 0.3)",
                                transition: "all 0.2s"
                            }}
                            onMouseOver={(e) => e.target.style.transform = "scale(1.05)"}
                            onMouseOut={(e) => e.target.style.transform = "scale(1)"}
                        >
                            🌿 Calm Me Now
                        </button>
                    ) : (
                        <button
                            onClick={stopCalm}
                            style={{
                                background: "#bcaaa4",
                                color: "white",
                                padding: "15px 30px",
                                borderRadius: "30px",
                                fontSize: "1.1rem",
                                fontWeight: "bold",
                                border: "none",
                                cursor: "pointer",
                                boxShadow: "0 5px 15px rgba(107, 79, 58, 0.2)"
                            }}
                            onMouseOver={(e) => e.target.style.background = "#a1887f"}
                            onMouseOut={(e) => e.target.style.background = "#bcaaa4"}
                        >
                            ⏹ Stop Calm Session
                        </button>
                    )}
                </div>
            </main>
            <style>{`
                @keyframes breathe {
                    0% { transform: scale(1); opacity: 0.8; }
                    50% { transform: scale(1.5); opacity: 0.5; }
                    100% { transform: scale(1); opacity: 0.8; }
                }
            `}</style>
        </div>
    );
}
