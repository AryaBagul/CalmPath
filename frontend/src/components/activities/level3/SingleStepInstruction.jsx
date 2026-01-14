import { useState, useEffect } from "react";
import "../../../styles/Activities.css";

const INSTRUCTIONS = [
    { id: 1, text: "Tap the star", icon: "⭐" },
    { id: 2, text: "Tap the heart", icon: "❤️" },
    { id: 3, text: "Tap the bell", icon: "🔔" },
    { id: 4, text: "Tap the apple", icon: "🍎" }
];

export default function SingleStepInstruction({ onComplete }) {
    const [step, setStep] = useState(0);
    const [isAnimating, setIsAnimating] = useState(false);

    const current = INSTRUCTIONS[step];

    const speak = (text) => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 0.8;
            window.speechSynthesis.speak(utterance);
        }
    };

    useEffect(() => {
        speak(current.text);
    }, [step]);

    const handleObjectClick = () => {
        if (isAnimating) return;
        setIsAnimating(true);
        speak("Yes! Great job.");

        setTimeout(() => {
            setIsAnimating(false);
            if (step + 1 < INSTRUCTIONS.length) {
                setStep(prev => prev + 1);
            } else {
                onComplete?.();
            }
        }, 2000);
    };

    return (
        <div className="activity-wrapper" style={{
            background: "#f0f4f8", // Calm grey/blue
            padding: "40px",
            borderRadius: "30px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "550px",
            gap: "50px"
        }}>
            <h2 style={{ color: "#4a5568", fontSize: "2rem", textAlign: "center" }}>
                <span style={{ fontSize: "0.9rem", color: "#8d6e63", fontWeight: "500" }}>Level 3</span>
                <br />
                {current.text}
            </h2>

            <div
                className={`calm-card ${isAnimating ? "reward-glow" : "ready-pulse"}`}
                style={{
                    width: "220px",
                    height: "220px",
                    background: "white",
                    borderRadius: "40px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "8rem",
                    cursor: "pointer",
                    boxShadow: "0 20px 40px rgba(0,0,0,0.05)",
                    border: isAnimating ? "6px solid #63b3ed" : "4px solid white",
                    transition: "all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)"
                }}
                onClick={handleObjectClick}
            >
                {current.icon}
            </div>

            {isAnimating && (
                <div style={{ position: "absolute", bottom: "40px", fontSize: "3rem", animation: "bounce 0.5s infinite" }}>
                    ⭐✨⭐
                </div>
            )}

            <style>{`
                .ready-pulse { animation: gentlePulse 2s infinite ease-in-out; }
                @keyframes gentlePulse {
                    0% { transform: scale(1); }
                    50% { transform: scale(1.05); }
                    100% { transform: scale(1); }
                }
                .reward-glow { transform: scale(1.15); animation: blueSuccess 0.5s infinite alternate; }
                @keyframes blueSuccess {
                    from { box-shadow: 0 0 20px rgba(99, 179, 237, 0.4); }
                    to { box-shadow: 0 0 40px rgba(99, 179, 237, 0.8); }
                }
            `}</style>
        </div>
    );
}
