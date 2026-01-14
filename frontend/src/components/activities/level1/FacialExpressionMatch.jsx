import { useState } from "react";
import "../../../styles/Activities.css";

const SCENARIOS = [
    {
        id: 1,
        situation: "It is your birthday party! There are balloons, cake, and many friends. 🎂🎈",
        correctEmotion: "Happy",
        options: [
            { icon: "😊", label: "Happy", color: "#fdf5e6" },
            { icon: "😢", label: "Sad", color: "#fdf5e6" },
            { icon: "😠", label: "Angry", color: "#fdf5e6" }
        ]
    },
    {
        id: 2,
        situation: "You are playing and your favorite toy breaks. 🧸💔",
        correctEmotion: "Sad",
        options: [
            { icon: "😴", label: "Sleepy", color: "#fdf5e6" },
            { icon: "😊", label: "Happy", color: "#fdf5e6" },
            { icon: "😢", label: "Sad", color: "#fdf5e6" }
        ]
    },
    {
        id: 3,
        situation: "It is time for bed, but you still want to play a little more. 😴",
        correctEmotion: "Sleepy",
        options: [
            { icon: "😴", label: "Sleepy", color: "#fdf5e6" },
            { icon: "😠", label: "Angry", color: "#fdf5e6" },
            { icon: "😊", label: "Happy", color: "#fdf5e6" }
        ]
    }
];

export default function FacialExpressionMatch({ onComplete }) {
    const [step, setStep] = useState(0);
    const [showSuccess, setShowSuccess] = useState(false);

    const current = SCENARIOS[step];

    const handleOptionClick = (option) => {
        if (showSuccess) return;

        if (option.label === current.correctEmotion) {
            setShowSuccess(true);
            setTimeout(() => {
                if (step + 1 < SCENARIOS.length) {
                    setStep(step + 1);
                    setShowSuccess(false);
                } else {
                    onComplete?.();
                }
            }, 2000);
        } else {
            // Incorrect taps do nothing as per requirement
        }
    };

    return (
        <div className="activity-wrapper" style={{
            background: "#f5f5f0", // Soft beige
            padding: "40px",
            borderRadius: "30px",
            display: "flex",
            gap: "40px",
            height: "100%",
            minHeight: "550px",
            position: "relative"
        }}>
            {/* Left Side: Situation */}
            <div className="situation-side" style={{
                flex: 1.3,
                background: "white",
                padding: "45px",
                borderRadius: "30px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                textAlign: "center",
                boxShadow: "0 8px 25px rgba(93, 64, 55, 0.04)",
                border: "2px solid #efebe9"
            }}>
                <div style={{ fontSize: "0.9rem", color: "#8d6e63", fontWeight: "500", marginBottom: "10px" }}>Level 1</div>
                <div style={{ fontSize: "6rem", marginBottom: "35px" }}>🖼️</div>
                <h3 style={{ color: "#5d4037", lineHeight: "1.6", fontSize: "1.5rem", fontWeight: "600" }}>
                    {current.situation}
                </h3>
            </div>

            {/* Right Side: Expressions */}
            <div className="expressions-side" style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                gap: "20px",
                justifyContent: "center"
            }}>
                <p style={{ color: "#8d6e63", fontSize: "1.1rem", fontWeight: "600", textAlign: "center", marginBottom: "15px" }}>
                    How do they feel?
                </p>
                {current.options.map((opt, i) => (
                    <div
                        key={i}
                        className={`calm-card expression-card ${showSuccess && opt.label === current.correctEmotion ? "success-pulse" : ""}`}
                        style={{
                            padding: "25px",
                            background: "white",
                            borderRadius: "25px",
                            display: "flex",
                            alignItems: "center",
                            gap: "30px",
                            cursor: "pointer",
                            transition: "all 0.4s cubic-bezier(0.18, 0.89, 0.32, 1.28)",
                            border: showSuccess && opt.label === current.correctEmotion ? "4px solid #b8c5a4" : "2px solid transparent",
                            boxShadow: "0 4px 15px rgba(0,0,0,0.04)"
                        }}
                        onClick={() => handleOptionClick(opt)}
                    >
                        <span style={{ fontSize: "3rem" }}>{opt.icon}</span>
                        <span style={{ fontSize: "1.2rem", fontWeight: "600", color: "#6b4f3a" }}>{opt.label}</span>
                    </div>
                ))}
            </div>

            {showSuccess && (
                <div style={{
                    position: "absolute",
                    top: "20px",
                    right: "20px",
                    fontSize: "3rem",
                    animation: "bounce 1s infinite"
                }}>
                    ✨❤️✨
                </div>
            )}

            <style>{`
                .success-pulse {
                    animation: softPulse 1.5s infinite;
                    background: #fdf5e6 !important;
                }
                @keyframes softPulse {
                    0% { transform: scale(1); box-shadow: 0 0 10px rgba(212, 163, 115, 0.2); }
                    50% { transform: scale(1.03); box-shadow: 0 0 25px rgba(212, 163, 115, 0.4); }
                    100% { transform: scale(1); box-shadow: 0 0 10px rgba(212, 163, 115, 0.2); }
                }
                .expression-card:hover:not(.success-pulse) {
                    transform: translateX(10px);
                    background: #fffafa;
                }
            `}</style>
        </div>
    );
}
