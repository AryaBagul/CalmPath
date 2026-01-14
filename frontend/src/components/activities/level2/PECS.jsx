import { useState } from "react";
import "../../../styles/Activities.css";

const STARTERS = [
    { id: "i-want", text: "I want", icon: "✋", color: "#f0f4f8" }
];

const NEEDS = [
    { id: "apple", text: "apple", icon: "🍎", color: "#fbe9e7" },
    { id: "water", text: "water", icon: "💧", color: "#e1f5fe" },
    { id: "play", text: "play", icon: "🧸", color: "#fff9c4" },
    { id: "toilet", text: "toilet", icon: "🚽", color: "#f5f5f5" },
    { id: "sleep", text: "sleep", icon: "😴", color: "#f3e5f5" },
    { id: "help", text: "help", icon: "➕", color: "#e8f5e9" }
];

export default function PECS({ onComplete }) {
    const [sentence, setSentence] = useState([]);

    const speak = (text) => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel(); // Stop current speech
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 0.8;
            window.speechSynthesis.speak(utterance);
        }
    };

    const handleCardTap = (card) => {
        // Only allow one starter and one object for simple digital phrase building
        if (sentence.length >= 2) return;

        const newSentence = [...sentence, card];
        setSentence(newSentence);
        speak(card.text);

        if (newSentence.length === 2) {
            setTimeout(() => {
                const fullText = newSentence.map(c => c.text).join(" ");
                speak(fullText);
                setTimeout(() => onComplete?.(), 2500);
            }, 1000);
        }
    };

    const clearSentence = () => setSentence([]);

    return (
        <div className="activity-wrapper" style={{
            background: "#fdfaf0", // Warm neutral beige
            padding: "30px",
            borderRadius: "30px",
            display: "flex",
            flexDirection: "column",
            gap: "40px",
            minHeight: "550px"
        }}>
            <h2 style={{ color: "#5d4037", marginBottom: "10px", textAlign: "center", fontWeight: "700" }}>
                <span style={{ fontSize: "0.9rem", color: "#8d6e63", fontWeight: "500" }}>Level 2</span>
                <br />
                Communication Board
            </h2>
            {/* Top: Sentence Strip */}
            <div className="sentence-strip-container" style={{
                background: "white",
                padding: "25px",
                borderRadius: "25px",
                minHeight: "140px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "20px",
                boxShadow: "inset 0 2px 12px rgba(93, 64, 55, 0.05)",
                border: "3px solid #efebe9"
            }}>
                {sentence.map((card, idx) => (
                    <div
                        key={idx}
                        className="strip-card pulse-animation"
                        style={{
                            background: "white",
                            border: "3px solid #b8c5a4",
                            borderRadius: "20px",
                            padding: "15px",
                            width: "120px",
                            textAlign: "center",
                            boxShadow: "0 6px 12px rgba(0,0,0,0.05)",
                            animation: "popIn 0.4s cubic-bezier(0.18, 0.89, 0.32, 1.28)"
                        }}
                    >
                        <div style={{ fontSize: "2rem" }}>{card.icon}</div>
                        <div style={{ fontSize: "0.8rem", fontWeight: "600", color: "#4a5568" }}>{card.text}</div>
                    </div>
                ))}
                {sentence.length === 0 && (
                    <span style={{ color: "#a0aec0", fontStyle: "italic" }}>Tap cards below to communicace...</span>
                )}
            </div>

            {/* Bottom: Card Grid */}
            <div className="pecs-cards" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                {/* Starters */}
                <div style={{ display: "flex", justifyContent: "center", gap: "10px" }}>
                    {STARTERS.map(card => (
                        <div
                            key={card.id}
                            className="calm-card"
                            style={{
                                width: "120px",
                                height: "80px",
                                background: "white",
                                border: sentence.includes(card) ? "3px solid #63b3ed" : "2px solid #edf2f7",
                                borderRadius: "15px",
                                cursor: "pointer",
                                opacity: sentence.includes(card) ? 0.5 : 1
                            }}
                            onClick={() => handleCardTap(card)}
                        >
                            <span style={{ fontWeight: "700", color: "#2c5282" }}>{card.text}</span>
                        </div>
                    ))}
                </div>

                {/* Objects/Needs */}
                <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: "15px",
                    maxWidth: "500px",
                    margin: "0 auto"
                }}>
                    {NEEDS.map(card => (
                        <div
                            key={card.id}
                            className="calm-card tile-card"
                            style={{
                                width: "100%",
                                height: "120px",
                                background: "white",
                                border: sentence.includes(card) ? "4px solid #b8c5a4" : "2px solid #efebe9",
                                borderRadius: "20px",
                                cursor: "pointer",
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "center",
                                padding: "15px",
                                transition: "all 0.3s cubic-bezier(0.18, 0.89, 0.32, 1.28)",
                                opacity: sentence.includes(card) ? 0.6 : 1,
                                boxShadow: "0 4px 12px rgba(0,0,0,0.03)"
                            }}
                            onClick={() => handleCardTap(card)}
                        >
                            <span style={{ fontSize: "3rem", background: card.color, padding: "10px", borderRadius: "15px" }}>{card.icon}</span>
                            <span style={{ fontSize: "1rem", marginTop: "8px", fontWeight: "700", color: "#5d4037" }}>{card.text}</span>
                        </div>
                    ))}
                </div>
            </div>

            <button
                className="calm-button"
                style={{ alignSelf: "center", background: "#edf2f7", color: "#4a5568" }}
                onClick={clearSentence}
            >
                Clear Strip
            </button>

            <style>{`
                .tile-card:hover { transform: translateY(-5px); box-shadow: 0 10px 15px rgba(0,0,0,0.05); }
                .tile-card:active { transform: translateY(0); }
            `}</style>
        </div>
    );
}
