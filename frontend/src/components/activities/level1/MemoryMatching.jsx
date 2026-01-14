import { useState, useEffect } from "react";
import "../../../styles/Activities.css";

const COLORS = {
    peach: "#ead8c6", // Muted peach
    sage: "#bfd8bd",  // Sage green
    blue: "#bfdce5",  // Light blue
    beige: "#eaddcf", // Warm beige
    cream: "#fffbf2", // Light cream (Card back)
    text: "#5d4037",
    cardBackIcon: "#d7ccc8"
};

const ICONS = ["🐶", "🐱", "🐰", "🦊", "🐻", "🐼", "🐘", "🦁", "🍎", "🌈", "🍦", "🎨"];

export default function MemoryMatching({ onComplete }) {
    const [cards, setCards] = useState([]);
    const [flipped, setFlipped] = useState([]);
    const [solved, setSolved] = useState([]);
    const [disabled, setDisabled] = useState(false);
    const [pairs, setPairs] = useState(3); // Start with 3 pairs (6 cards)

    useEffect(() => {
        initializeGame(pairs);
    }, [pairs]);

    const initializeGame = (pairCount) => {
        const gameIcons = ICONS.slice(0, pairCount);
        const deck = [...gameIcons, ...gameIcons]
            .sort(() => Math.random() - 0.5)
            .map((icon, index) => ({ id: index, icon }));

        setCards(deck);
        setSolved([]);
        setFlipped([]);
        setDisabled(false);
    };

    const handleCardClick = (id) => {
        if (disabled || flipped.includes(id) || solved.includes(id)) return;

        const newFlipped = [...flipped, id];
        setFlipped(newFlipped);

        if (newFlipped.length === 2) {
            setDisabled(true);
            const [first, second] = newFlipped;
            // Find card objects
            const card1 = cards.find(c => c.id === first);
            const card2 = cards.find(c => c.id === second);

            if (card1.icon === card2.icon) {
                setSolved(prev => [...prev, first, second]);
                setFlipped([]);
                setDisabled(false);
            } else {
                // Return cards after short delay (silent, no vibration)
                setTimeout(() => {
                    setFlipped([]);
                    setDisabled(false);
                }, 1200);
            }
        }
    };

    const handleNextLevel = () => {
        if (pairs < 6) {
            setPairs(prev => prev + 1); // Increase difficult gradually
        } else {
            onComplete?.(); // Max level reached
        }
    };

    const isGameComplete = solved.length === cards.length && cards.length > 0;

    return (
        <div className="activity-wrapper" style={{
            background: COLORS.beige,
            padding: "40px",
            borderRadius: "30px",
            minHeight: "500px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center"
        }}>
            <h2 style={{ color: COLORS.text, marginBottom: "10px", fontWeight: "700" }}>
                Memory Matching
            </h2>
            <p style={{ color: "#8d6e63", marginBottom: "30px" }}>Find the matching pairs</p>

            <div className="card-grid" style={{
                display: "grid",
                gridTemplateColumns: `repeat(${cards.length <= 6 ? 3 : 4}, 1fr)`,
                gap: "20px",
                maxWidth: "600px",
                margin: "0 auto",
                transition: "all 0.5s ease"
            }}>
                {cards.map((card) => {
                    const isFlipped = flipped.includes(card.id) || solved.includes(card.id);
                    const isSolved = solved.includes(card.id);

                    return (
                        <div
                            key={card.id}
                            className={`calm-card ${isSolved ? "solved-glow" : ""}`}
                            style={{
                                width: "90px",
                                height: "120px",
                                fontSize: "3rem",
                                background: isFlipped ? "white" : COLORS.cream,
                                borderRadius: "16px",
                                cursor: "pointer",
                                transition: "all 0.6s cubic-bezier(0.4, 0, 0.2, 1)",
                                transform: isFlipped ? "rotateY(180deg)" : "none",
                                border: isSolved ? `3px solid ${COLORS.sage}` : "none",
                                boxShadow: "0 6px 12px rgba(93, 64, 55, 0.1)",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                userSelect: "none"
                            }}
                            onClick={() => handleCardClick(card.id)}
                        >
                            <div style={{
                                transform: isFlipped ? "rotateY(-180deg)" : "none",
                                width: "100%", height: "100%",
                                display: "flex", alignItems: "center", justifyContent: "center"
                            }}>
                                {isFlipped ? (
                                    <span>{card.icon}</span>
                                ) : (
                                    <span style={{ fontSize: "1.5rem", color: COLORS.cardBackIcon, opacity: 0.6 }}>✨</span>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {isGameComplete && (
                <div style={{
                    marginTop: "40px",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "15px",
                    animation: "fade-in 0.8s"
                }}>
                    <div style={{
                        fontSize: "1.5rem",
                        color: COLORS.text,
                        fontWeight: "600",
                        display: "flex",
                        alignItems: "center",
                        gap: "10px"
                    }}>
                        <span>🌟 Wonderful!</span>
                    </div>

                    {pairs < 6 ? (
                        <button
                            onClick={handleNextLevel}
                            className="calm-button"
                            style={{
                                background: COLORS.sage,
                                color: "white",
                                border: "none",
                                padding: "12px 24px",
                                borderRadius: "20px",
                                fontSize: "1rem",
                                cursor: "pointer",
                                marginTop: "10px"
                            }}
                        >
                            Play Next Level ➡️
                        </button>
                    ) : (
                        <span style={{ color: "#8d6e63" }}>You completed all levels!</span>
                    )}
                </div>
            )}

            <style>{`
                .solved-glow {
                    animation: softPulse 2s infinite ease-in-out;
                }
                @keyframes softPulse {
                    0% { box-shadow: 0 0 10px rgba(184, 197, 164, 0.3); }
                    50% { box-shadow: 0 0 20px rgba(184, 197, 164, 0.5); border-color: ${COLORS.sage}; }
                    100% { box-shadow: 0 0 10px rgba(184, 197, 164, 0.3); }
                }
                @keyframes fade-in {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
}
