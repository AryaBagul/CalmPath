import { useState } from "react";
import "../../../styles/Activities.css";

const SCENARIOS = [
    {
        id: 1,
        object: { icon: "🪥", label: "Toothbrush" },
        actions: [
            { id: "brush", icon: "🦷", label: "Brushing", correct: true, animation: "brushing" },
            { id: "eat", icon: "🍎", label: "Eating", correct: false },
            { id: "sleep", icon: "🛌", label: "Sleeping", correct: false }
        ]
    },
    {
        id: 2,
        object: { icon: "🧼", label: "Soap" },
        actions: [
            { id: "eat", icon: "🥣", label: "Eating", correct: false },
            { id: "wash", icon: "🤲", label: "Washing", correct: true, animation: "washing" },
            { id: "play", icon: "🧩", label: "Playing", correct: false }
        ]
    },
    {
        id: 3,
        object: { icon: "📖", label: "Book" },
        actions: [
            { id: "read", icon: "👀", label: "Reading", correct: true, animation: "reading" },
            { id: "wash", icon: "🚿", label: "Washing", correct: false },
            { id: "eat", icon: "🥦", label: "Eating", correct: false }
        ]
    }
];

export default function ObjectActionMatch({ onComplete }) {
    const [step, setStep] = useState(0);
    const [selectedAction, setSelectedAction] = useState(null);
    const [showCelebration, setShowCelebration] = useState(false);

    const current = SCENARIOS[step];

    const handleActionClick = (action) => {
        if (showCelebration || selectedAction) return;

        if (action.correct) {
            setSelectedAction(action);
            setShowCelebration(true);

            setTimeout(() => {
                setShowCelebration(false);
                setSelectedAction(null);
                if (step + 1 < SCENARIOS.length) {
                    setStep(prev => prev + 1);
                } else {
                    onComplete?.();
                }
            }, 2500);
        } else {
            // Wrong choices do nothing
        }
    };

    return (
        <div className="activity-wrapper" style={{
            background: "#fff9f0", // Warm neutral
            padding: "40px",
            borderRadius: "30px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            minHeight: "550px",
            gap: "40px",
            position: "relative"
        }}>
            <h2 style={{ color: "#b08968", fontWeight: "700" }}>
                <span style={{ fontSize: "0.9rem", color: "#8d6e63", fontWeight: "500" }}>Level 3</span>
                <br />
                What do we do with this?
            </h2>

            {/* Central Object */}
            <div className="main-object-container" style={{
                width: "200px",
                height: "200px",
                background: "white",
                borderRadius: "30px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 15px 35px rgba(212, 163, 115, 0.1)",
                border: "4px solid #fdf5e6",
                zIndex: 5
            }}>
                <div style={{ fontSize: "6rem", animation: showCelebration ? `action-${selectedAction.animation} 1s infinite` : "none" }}>
                    {current.object.icon}
                </div>
                <p style={{ color: "#6b4f3a", fontWeight: "bold", marginTop: "10px" }}>{current.object.label}</p>
            </div>

            {/* Actions Around It */}
            <div className="actions-ring" style={{
                display: "flex",
                gap: "30px",
                marginTop: "20px"
            }}>
                {current.actions.map((action) => (
                    <div
                        key={action.id}
                        className={`calm-card action-tile ${selectedAction === action ? "active-glow" : ""}`}
                        style={{
                            width: "120px",
                            height: "140px",
                            background: "white",
                            borderRadius: "20px",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: "pointer",
                            transition: "all 0.3s",
                            border: selectedAction === action ? "3px solid #d4a373" : "2px solid #fdf5e6",
                            opacity: selectedAction && selectedAction !== action ? 0.3 : 1
                        }}
                        onClick={() => handleActionClick(action)}
                    >
                        <span style={{ fontSize: "3rem" }}>{action.icon}</span>
                        <span style={{ fontSize: "0.9rem", color: "#b08968", fontWeight: "600", marginTop: "10px" }}>{action.label}</span>
                    </div>
                ))}
            </div>

            {showCelebration && (
                <div style={{ position: "absolute", bottom: "30px", fontSize: "2rem", animation: "bounce 0.5s infinite" }}>
                    🌟 Yes! 🌟
                </div>
            )}

            <style>{`
                @keyframes action-brushing { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px) rotate(10deg); } }
                @keyframes action-washing { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.1) rotate(-5deg); } }
                @keyframes action-reading { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.05); } }
                
                .active-glow { box-shadow: 0 0 20px rgba(212, 163, 115, 0.4); background: #fdf5e6 !important; }
                .action-tile:hover:not(.active-glow) { transform: translateY(-5px); }
            `}</style>
        </div>
    );
}
