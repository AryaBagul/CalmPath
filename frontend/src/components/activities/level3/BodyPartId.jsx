import { useState, useEffect } from "react";
import "../../../styles/Activities.css";

const PARTS = [
    { id: "nose", label: "nose", prompt: "Tap the nose", icon: "👃", pos: { top: "45%", left: "50%" }, animation: "wiggle" },
    { id: "eyes", label: "eyes", prompt: "Tap the eyes", icon: "👀", pos: { top: "35%", left: "50%" }, animation: "blink" },
    { id: "hands", label: "hands", prompt: "Tap the hands", icon: "👐", pos: { top: "65%", left: "50%" }, animation: "wave" },
    { id: "feet", label: "feet", prompt: "Tap the feet", icon: "🦶", pos: { top: "85%", left: "50%" }, animation: "bounce" }
];

export default function BodyPartId({ onComplete }) {
    const [step, setStep] = useState(0);
    const [activePart, setActivePart] = useState(null);
    const [isCelebrating, setIsCelebrating] = useState(false);

    const current = PARTS[step];

    const speak = (text) => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 0.8;
            window.speechSynthesis.speak(utterance);
        }
    };

    useEffect(() => {
        speak(current.prompt);
    }, [step]);

    const handlePartTap = (partId) => {
        if (isCelebrating || activePart) return;

        if (partId === current.id) {
            setActivePart(partId);
            setIsCelebrating(true);
            speak("Wonderful! You found the " + current.label);

            setTimeout(() => {
                setIsCelebrating(false);
                setActivePart(null);
                if (step + 1 < PARTS.length) {
                    setStep(prev => prev + 1);
                } else {
                    onComplete?.();
                }
            }, 2000);
        }
    };

    return (
        <div className="activity-wrapper" style={{
            background: "#fff5f5", // Soft warm pink/white
            padding: "30px",
            borderRadius: "30px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            minHeight: "550px",
            gap: "30px"
        }}>
            <h2 style={{ color: "#d53f8c", fontSize: "1.8rem" }}>
                <span style={{ fontSize: "0.9rem", color: "#8d6e63", fontWeight: "500" }}>Level 3</span>
                <br />
                {current.prompt}
            </h2>

            {/* Simple Animated Character */}
            <div className="character-body" style={{
                position: "relative",
                width: "300px",
                height: "400px",
                background: "#fdf2f2",
                borderRadius: "150px 150px 50px 50px",
                border: "6px solid #fed7d7",
                display: "flex",
                justifyContent: "center"
            }}>
                {PARTS.map((part) => (
                    <div
                        key={part.id}
                        className={`body-part ${activePart === part.id ? "part-animate-" + part.animation : ""}`}
                        style={{
                            position: "absolute",
                            top: part.pos.top,
                            left: part.pos.left,
                            transform: "translate(-50%, -50%)",
                            width: "80px",
                            height: "80px",
                            background: "white",
                            borderRadius: "50%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "3rem",
                            cursor: "pointer",
                            boxShadow: activePart === part.id ? "0 0 20px #fbb6ce" : "0 4px 10px rgba(0,0,0,0.03)",
                            transition: "all 0.3s",
                            zIndex: part.id === current.id ? 2 : 1
                        }}
                        onClick={() => handlePartTap(part.id)}
                    >
                        {part.icon}
                    </div>
                ))}

                {/* Decorative Smile */}
                <div style={{
                    position: "absolute",
                    top: "53%",
                    width: "40px",
                    height: "20px",
                    borderBottom: "4px solid #fed7d7",
                    borderRadius: "0 0 20px 20px"
                }} />
            </div>

            <p style={{ color: "#d53f8c", fontWeight: "600" }}>
                {isCelebrating ? "Great Job! ✨" : "Can you find it?"}
            </p>

            <style>{`
                @keyframes wiggle { 0%, 100% { transform: translate(-50%, -50%) rotate(0); } 25% { transform: translate(-50%, -50%) rotate(10deg); } 75% { transform: translate(-50%, -50%) rotate(-10deg); } }
                @keyframes blink { 0%, 100% { transform: translate(-50%, -50%) scaleY(1); } 50% { transform: translate(-50%, -50%) scaleY(0.1); } }
                @keyframes wave { 0%, 100% { transform: translate(-50%, -50%) rotate(0); } 50% { transform: translate(-50%, -10px) rotate(20deg); } }
                @keyframes bounce { 0%, 100% { transform: translate(-50%, -50%); } 50% { transform: translate(-50%, -70%); } }
                
                .part-animate-wiggle { animation: wiggle 0.5s infinite; }
                .part-animate-blink { animation: blink 0.3s 2; }
                .part-animate-wave { animation: wave 0.5s infinite; }
                .part-animate-bounce { animation: bounce 0.5s infinite; }
            `}</style>
        </div>
    );
}
