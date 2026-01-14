import { useState } from "react";
import "../../../styles/Activities.css";

const ROUTINES = [
    {
        id: "washing-hands",
        title: "Washing Hands",
        steps: [
            { text: "1. Turn on the water", icon: "🚰", color: "#e3f2fd" },
            { text: "2. Get some soap", icon: "🧼", color: "#f3e5f5" },
            { text: "3. Scrub your hands", icon: "🤲", color: "#e8f5e9" },
            { text: "4. Rinse the soap", icon: "💦", color: "#e1f5fe" },
            { text: "5. Dry with a towel", icon: "🧤", color: "#fff3e0" }
        ]
    }
];

export default function DailyLifeSimulation({ onComplete }) {
    const [stepIndex, setStepIndex] = useState(0);
    const routine = ROUTINES[0];
    const currentStep = routine.steps[stepIndex];

    const nextStep = () => {
        if (stepIndex + 1 < routine.steps.length) {
            setStepIndex(prev => prev + 1);
        } else {
            onComplete?.();
        }
    };

    const prevStep = () => {
        if (stepIndex > 0) setStepIndex(prev => prev - 1);
    };

    return (
        <div className="activity-wrapper" style={{
            background: "white",
            padding: "0",
            borderRadius: "30px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            minHeight: "550px",
            overflow: "hidden"
        }}>
            {/* Top Title Bar */}
            <div style={{
                width: "100%",
                padding: "20px",
                background: "#f8fafc",
                textAlign: "center",
                borderBottom: "2px solid #f1f5f9"
            }}>
                <div style={{ fontSize: "0.9rem", color: "#8d6e63", fontWeight: "500", marginBottom: "5px" }}>Level 4</div>
                <h2 style={{ color: "#475569", margin: 0 }}>{routine.title}</h2>
            </div>

            {/* Step Display Area */}
            <div className="step-content" style={{
                flex: 1,
                width: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                background: currentStep.color,
                transition: "background 0.5s ease",
                padding: "30px",
                textAlign: "center"
            }}>
                <div style={{
                    fontSize: "10rem",
                    marginBottom: "30px",
                    animation: "gentlePulse 2s infinite ease-in-out"
                }}>
                    {currentStep.icon}
                </div>
                <h3 style={{
                    fontSize: "2rem",
                    color: "#334155",
                    fontWeight: "800",
                    maxWidth: "80%"
                }}>
                    {currentStep.text}
                </h3>
            </div>

            {/* Caregiver Controls Bottom Bar */}
            <div className="step-controls" style={{
                width: "100%",
                padding: "20px 40px",
                background: "white",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderTop: "2px solid #f1f5f9"
            }}>
                <button
                    className="calm-button"
                    style={{ background: "#f1f5f9", color: "#64748b", opacity: stepIndex === 0 ? 0.3 : 1 }}
                    onClick={prevStep}
                    disabled={stepIndex === 0}
                >
                    ⇠ Back
                </button>

                <div style={{ color: "#94a3b8", fontWeight: "600" }}>
                    Step {stepIndex + 1} of {routine.steps.length}
                </div>

                <button
                    className="calm-button"
                    style={{ background: "#475569", color: "white", padding: "12px 30px" }}
                    onClick={nextStep}
                >
                    {stepIndex + 1 === routine.steps.length ? "Finish ✨" : "Next Step ➔"}
                </button>
            </div>

            <style>{`
                @keyframes gentlePulse {
                    0%, 100% { transform: scale(1); }
                    50% { transform: scale(1.05); }
                }
            `}</style>
        </div>
    );
}
