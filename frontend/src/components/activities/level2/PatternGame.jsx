import { useState, useEffect } from "react";
import "../../../styles/Activities.css";

const SHAPES = [
    { id: "circle", icon: "🔴", label: "Circle", color: "#ffdce0" },
    { id: "square", icon: "🟦", label: "Square", color: "#dcefff" },
    { id: "star", icon: "⭐", label: "Star", color: "#fff9db" },
    { id: "triangle", icon: "🔺", label: "Triangle", color: "#e3f9e5" }
];

const PATTERNS = [
    ["circle", "square", "circle"],
    ["star", "triangle", "star"],
    ["circle", "star", "square", "circle"]
];

export default function PatternGame({ onComplete, difficulty = "medium" }) {
    const [patternIndex, setPatternIndex] = useState(0);
    const [userPattern, setUserPattern] = useState([]);
    const [showSuccess, setShowSuccess] = useState(false);

    const currentPattern = PATTERNS[patternIndex];

    const handleShapeClick = (shapeId) => {
        if (showSuccess) return;

        const nextExpected = currentPattern[userPattern.length];
        if (shapeId === nextExpected) {
            const newUserPattern = [...userPattern, shapeId];
            setUserPattern(newUserPattern);

            if (newUserPattern.length === currentPattern.length) {
                setShowSuccess(true);
                setTimeout(() => {
                    if (patternIndex + 1 < PATTERNS.length) {
                        setPatternIndex(prev => prev + 1);
                        setUserPattern([]);
                        setShowSuccess(false);
                    } else {
                        onComplete?.();
                    }
                }, 2000);
            }
        } else {
            // Incorrect ones reset silently as per requirement
            setUserPattern([]);
        }
    };

    return (
        <div className="activity-wrapper" style={{
            background: "#fdf8ee", // Soft warm beige
            padding: "40px",
            borderRadius: "30px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            minHeight: "500px",
            gap: "40px"
        }}>
            <h2 style={{ color: "#b08968", fontWeight: "700" }}>
                <span style={{ fontSize: "0.9rem", color: "#8d6e63", fontWeight: "500" }}>Level 2</span>
                <br />
                Copy the Pattern
            </h2>

            {/* Reference Pattern at TOP */}
            <div className="pattern-reference" style={{
                display: "flex",
                gap: "15px",
                background: "white",
                padding: "20px 40px",
                borderRadius: "20px",
                boxShadow: "0 4px 15px rgba(0,0,0,0.03)",
                border: "2px solid #fdf5e6"
            }}>
                {currentPattern.map((id, i) => {
                    const shape = SHAPES.find(s => s.id === id);
                    return (
                        <div key={i} style={{ fontSize: "3rem", animation: `popIn 0.3s ease-out ${i * 0.1}s` }}>
                            {shape.icon}
                        </div>
                    );
                })}
            </div>

            {/* Empty Slots BELOW */}
            <div className="pattern-slots" style={{ display: "flex", gap: "15px" }}>
                {currentPattern.map((_, i) => (
                    <div
                        key={i}
                        className={`calm-card ${userPattern[i] ? "success-glow" : ""}`}
                        style={{
                            width: "70px",
                            height: "70px",
                            borderRadius: "15px",
                            border: userPattern[i] ? "2px solid #d4a373" : "2px dashed #e2e8f0",
                            background: userPattern[i] ? "white" : "rgba(255,255,255,0.5)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "2.5rem",
                            transition: "all 0.3s"
                        }}
                    >
                        {userPattern[i] && SHAPES.find(s => s.id === userPattern[i]).icon}
                    </div>
                ))}
            </div>

            {/* Shape Choices at BOTTOM */}
            <div className="shape-options" style={{ display: "flex", gap: "20px", marginTop: "auto" }}>
                {SHAPES.map((shape) => (
                    <button
                        key={shape.id}
                        className="calm-button shape-btn"
                        style={{
                            width: "80px",
                            height: "80px",
                            background: "white",
                            border: "3px solid #edf2f7",
                            borderRadius: "20px",
                            fontSize: "2.5rem",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            padding: 0,
                            cursor: "pointer",
                            transition: "all 0.2s"
                        }}
                        onClick={() => handleShapeClick(shape.id)}
                    >
                        {shape.icon}
                    </button>
                ))}
            </div>

            {showSuccess && (
                <div style={{ position: "absolute", top: "20px", fontSize: "2rem", animation: "bounce 1s" }}>
                    🌟 Great Job! 🌟
                </div>
            )}

            <style>{`
                @keyframes popIn { from { transform: scale(0); } to { transform: scale(1); } }
                .shape-btn:hover { transform: translateY(-5px); border-color: #d4a373; }
                .success-glow { box-shadow: 0 0 15px rgba(212,163,115,0.3); }
            `}</style>
        </div>
    );
}
