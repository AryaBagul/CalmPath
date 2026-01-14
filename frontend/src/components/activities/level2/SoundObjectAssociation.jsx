import { useState, useRef } from "react";
import "../../../styles/Activities.css";

const SOUNDS = [
    { id: 1, label: "Dog Bark", sound: "Woof! Woof!", icon: "🐕", audioCue: "a dog barking" },
    { id: 2, label: "Cat Meow", sound: "Meow", icon: "🐱", audioCue: "a cat meowing" },
    { id: 3, label: "Car Horn", sound: "Beep beep!", icon: "🚗", audioCue: "a car horn" },
    { id: 4, label: "Bird Chirp", sound: "Tweet tweet", icon: "🐦", audioCue: "a bird chirping" }
];

export default function SoundObjectAssociation({ onComplete }) {
    const [step, setStep] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [showOptions, setShowOptions] = useState(false);
    const [selected, setSelected] = useState(null);
    const [options, setOptions] = useState([]);
    const speechRef = useRef(null);

    const current = SOUNDS[step];

    const playSound = () => {
        if (isPlaying) return;

        setIsPlaying(true);
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(current.sound);
            utterance.rate = 0.7;
            utterance.onend = () => {
                setIsPlaying(false);
                if (!showOptions) {
                    // Randomize 3 options
                    const others = SOUNDS.filter(s => s.id !== current.id);
                    const randomOthers = others.sort(() => Math.random() - 0.5).slice(0, 2);
                    setOptions([current, ...randomOthers].sort(() => Math.random() - 0.5));
                    setShowOptions(true);
                }
            };
            window.speechSynthesis.speak(utterance);
        }
    };

    const handleOptionClick = (opt) => {
        if (selected || isPlaying) return;
        setSelected(opt);

        if (opt.id === current.id) {
            // Correct - gentle pulse
            setTimeout(() => {
                if (step + 1 < SOUNDS.length) {
                    setStep(prev => prev + 1);
                    setShowOptions(false);
                    setSelected(null);
                    setOptions([]);
                } else {
                    onComplete?.();
                }
            }, 2000);
        } else {
            // Incorrect - return to idle state without penalty
            setTimeout(() => setSelected(null), 1000);
        }
    };

    return (
        <div className="activity-wrapper" style={{
            background: "#fdfaf0", // Soft cream/beige
            padding: "40px",
            borderRadius: "30px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "550px",
            gap: "35px"
        }}>
            <h2 style={{ color: "#5d4037", marginBottom: "10px", fontWeight: "700" }}>
                <span style={{ fontSize: "0.9rem", color: "#8d6e63", fontWeight: "500" }}>Level 2</span>
                <br />
                Listen and Match
            </h2>

            {/* Centered Trigger Button */}
            <div className="trigger-container" style={{ position: "relative", marginBottom: showOptions ? "0" : "40px" }}>
                <button
                    className={`calm-button ${isPlaying ? "playing" : "pulse-animation"}`}
                    style={{
                        width: "180px",
                        height: "180px",
                        borderRadius: "50%",
                        background: "white",
                        border: "6px solid #b8c5a4",
                        fontSize: "6rem",
                        boxShadow: "0 15px 35px rgba(184, 197, 164, 0.15)",
                        cursor: isPlaying ? "default" : "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        transition: "all 0.4s cubic-bezier(0.18, 0.89, 0.32, 1.28)"
                    }}
                    onClick={playSound}
                >
                    {isPlaying ? "👂" : "🔊"}
                </button>
            </div>

            {/* Choice Tiles (Appear after sound) */}
            {showOptions && (
                <div className="options-grid" style={{
                    display: "flex",
                    gap: "20px",
                    marginTop: "20px",
                    animation: "fadeIn 0.5s ease"
                }}>
                    {options.map((opt) => (
                        <div
                            key={opt.id}
                            className={`calm-card ${selected === opt && opt.id === current.id ? "success-glow" : ""}`}
                            style={{
                                width: "140px",
                                height: "170px",
                                background: "white",
                                borderRadius: "25px",
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "center",
                                cursor: "pointer",
                                border: selected === opt && opt.id === current.id ? "4px solid #b8c5a4" : "2px solid #efebe9",
                                opacity: selected && selected !== opt ? 0.6 : 1,
                                transition: "all 0.4s cubic-bezier(0.18, 0.89, 0.32, 1.28)",
                                boxShadow: "0 8px 20px rgba(0,0,0,0.04)"
                            }}
                            onClick={() => handleOptionClick(opt)}
                        >
                            <span style={{ fontSize: "4rem" }}>{opt.icon}</span>
                            <span style={{ fontSize: "1rem", marginTop: "12px", fontWeight: "700", color: "#5d4037" }}>{opt.label}</span>
                        </div>
                    ))}
                </div>
            )}

            <p style={{ color: "#b08968", marginTop: "20px", fontSize: "0.9rem" }}>
                {!showOptions ? "Tap the button to hear a sound" : "Which one makes that sound?"}
            </p>

            <style>{`
                @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
                .success-glow { animation: softGlow 1.5s infinite; background: #fdf5e6 !important; }
                @keyframes softGlow { 0% { box-shadow: 0 0 10px rgba(212,163,115,0.2); } 50% { box-shadow: 0 0 30px rgba(212,163,115,0.4); } 100% { box-shadow: 0 0 10px rgba(212,163,115,0.2); } }
                .playing { transform: scale(0.95); opacity: 0.8; }
            `}</style>
        </div>
    );
}
