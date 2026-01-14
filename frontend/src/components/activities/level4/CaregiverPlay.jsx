import { useState, useEffect } from "react";
import "../../../styles/Activities.css";

export default function CaregiverPlay({ onComplete }) {
    const [jointProgress, setJointProgress] = useState(0);
    const [showSuccess, setShowSuccess] = useState(false);
    const [activePrompt, setActivePrompt] = useState("tap"); // tap, swipe, hold

    const handleAction = (type) => {
        if (showSuccess) return;

        // In a real multi-touch app, we'd detect two fingers.
        // Here, we simulate joint progress through repeated shared engagement.
        setJointProgress(prev => Math.min(prev + 10, 100));

        if (jointProgress + 10 >= 100) {
            setShowSuccess(true);
            setTimeout(() => onComplete?.(), 4000);
        }
    };

    return (
        <div className="activity-wrapper" style={{
            background: "#fffaf0", // Warm neutral beige
            padding: "40px",
            borderRadius: "30px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "550px",
            gap: "40px",
            position: "relative"
        }}>
            <h2 style={{ color: "#b08968", fontWeight: "800", textAlign: "center" }}>
                <span style={{ fontSize: "0.9rem", color: "#8d6e63", fontWeight: "500" }}>Level 4</span>
                <br />
                Play Together
            </h2>

            <div className="joint-area" style={{
                display: "flex",
                width: "100%",
                maxWidth: "600px",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "40px"
            }}>
                {/* Child Side */}
                <div className="play-side" style={{ flex: 1, textAlign: "center" }}>
                    <div style={{ color: "#94a3b8", marginBottom: "15px", fontWeight: "600" }}>Child</div>
                    <div
                        className={`calm-card ${jointProgress < 100 ? "glow-pulse" : ""}`}
                        style={{
                            height: "180px",
                            background: "white",
                            borderRadius: "30px",
                            fontSize: "5rem",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            border: "4px solid #fed7d7",
                            cursor: "pointer",
                            boxShadow: "0 10px 25px rgba(0,0,0,0.03)"
                        }}
                        onClick={() => handleAction("tap")}
                    >
                        ✋
                    </div>
                </div>

                <div style={{ fontSize: "3rem", color: "#fed7d7", animation: "bounce 2s infinite" }}>✨</div>

                {/* Caregiver Side */}
                <div className="play-side" style={{ flex: 1, textAlign: "center" }}>
                    <div style={{ color: "#94a3b8", marginBottom: "15px", fontWeight: "600" }}>Caregiver</div>
                    <div
                        className={`calm-card ${jointProgress < 100 ? "glow-pulse" : ""}`}
                        style={{
                            height: "180px",
                            background: "white",
                            borderRadius: "30px",
                            fontSize: "5rem",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            border: "4px solid #c6f6d5",
                            cursor: "pointer",
                            boxShadow: "0 10px 25px rgba(0,0,0,0.03)"
                        }}
                        onClick={() => handleAction("tap")}
                    >
                        🤝
                    </div>
                </div>
            </div>

            {/* Shared Instruction */}
            <div style={{
                background: "white",
                padding: "15px 40px",
                borderRadius: "50px",
                border: "2px solid #fdf5e6",
                boxShadow: "0 4px 10px rgba(0,0,0,0.02)",
                display: "flex",
                alignItems: "center",
                gap: "15px"
            }}>
                <span style={{ fontSize: "1.5rem" }}>👉</span>
                <span style={{ fontWeight: "700", color: "#6b4f3a" }}>TAP TOGETHER</span>
            </div>

            {/* Joint Progress Bar */}
            <div className="shared-progress" style={{
                width: "100%",
                maxWidth: "400px",
                height: "25px",
                background: "#f1f5f9",
                borderRadius: "15px",
                overflow: "hidden",
                border: "4px solid white"
            }}>
                <div style={{
                    width: `${jointProgress}%`,
                    height: "100%",
                    background: "linear-gradient(90deg, #fbb6ce 0%, #9ae6b4 100%)",
                    transition: "width 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)"
                }} />
            </div>

            {showSuccess && (
                <div className="celebration-overlay" style={{
                    position: "absolute",
                    inset: 0,
                    background: "rgba(255,255,255,0.9)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: "30px",
                    zIndex: 20,
                    animation: "fadeIn 1s"
                }}>
                    <div style={{ fontSize: "6rem", animation: "bounce 1s infinite" }}>😊</div>
                    <h2 style={{ color: "#38a169", marginTop: "20px" }}>Wonderful Teamwork!</h2>
                    <div className="sparkles" style={{ fontSize: "2rem" }}>✨💖✨</div>
                </div>
            )}

            <style>{`
                @keyframes bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-15px); } }
                @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
                .glow-pulse { animation: softJointGlow 3s infinite; }
                @keyframes softJointGlow {
                    0% { box-shadow: 0 0 10px rgba(212,163,115,0.1); }
                    50% { box-shadow: 0 0 25px rgba(212,163,115,0.3); }
                    100% { box-shadow: 0 0 10px rgba(212,163,115,0.1); }
                }
            `}</style>
        </div>
    );
}
