import { useState } from "react";
import "../../../styles/Activities.css";

const CHOICES = [
    { id: "water", text: "I need water", icon: "💧", color: "#e0f2fe", contrast: "#0369a1" },
    { id: "food", text: "I am hungry", icon: "🍎", color: "#fee2e2", contrast: "#b91c1c" },
    { id: "toilet", text: "Go to toilet", icon: "🚽", color: "#faf5ff", contrast: "#6b21a8" },
    { id: "help", text: "I need help", icon: "🆘", color: "#fef3c7", contrast: "#92400e" }
];

export default function VisualChoiceBoard({ onComplete }) {
    const [selected, setSelected] = useState(null);

    const speak = (text) => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 0.7;
            window.speechSynthesis.speak(utterance);
        }
    };

    const handleChoiceClick = (choice) => {
        setSelected(choice);
        speak(choice.text);
    };

    return (
        <div className="activity-wrapper" style={{
            background: "#f8fafc",
            padding: "40px",
            borderRadius: "30px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            minHeight: "550px",
            gap: "30px"
        }}>
            <h2 style={{ color: "#475569", fontWeight: "800", fontSize: "2rem" }}>
                <span style={{ fontSize: "0.9rem", color: "#8d6e63", fontWeight: "500" }}>Level 4</span>
                <br />
                Functional Choices
            </h2>

            <div className="choice-grid" style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, 1fr)",
                gap: "25px",
                width: "100%",
                maxWidth: "600px"
            }}>
                {CHOICES.map((choice) => (
                    <div
                        key={choice.id}
                        className={`calm-card choice-button ${selected === choice ? "selected-high" : ""}`}
                        style={{
                            height: "200px",
                            background: "white",
                            borderRadius: "30px",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: "pointer",
                            transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                            position: "relative",
                            border: selected === choice ? `6px solid ${choice.contrast}` : "4px solid white",
                            boxShadow: "0 10px 30px rgba(0,0,0,0.05)"
                        }}
                        onClick={() => handleChoiceClick(choice)}
                    >
                        <div style={{ fontSize: "6rem" }}>{choice.icon}</div>
                        <div style={{
                            fontSize: "1.2rem",
                            fontWeight: "800",
                            marginTop: "10px",
                            color: selected === choice ? choice.contrast : "#64748b"
                        }}>
                            {choice.text}
                        </div>

                        {/* High contrast overlay when selected */}
                        {selected === choice && (
                            <div style={{
                                position: "absolute",
                                inset: "-6px",
                                borderRadius: "30px",
                                background: choice.color,
                                opacity: 0.1,
                                zIndex: -1
                            }} />
                        )}
                    </div>
                ))}
            </div>

            <div style={{ marginTop: "auto", display: "flex", gap: "20px" }}>
                <button
                    className="calm-button"
                    style={{ background: "#94a3b8", color: "white" }}
                    onClick={() => onComplete?.()}
                >
                    Done Speaking
                </button>
            </div>

            <style>{`
                .choice-button:hover { transform: translateY(-8px); box-shadow: 0 20px 40px rgba(0,0,0,0.1); }
                .selected-high { transform: scale(1.05); }
            `}</style>
        </div>
    );
}
