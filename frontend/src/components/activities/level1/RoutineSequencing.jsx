import { useState, useEffect } from "react";
import "../../../styles/Activities.css";

const STEPS = [
    { id: "wake", text: "Wake Up", icon: "🌅", order: 0 },
    { id: "teeth", text: "Brush Teeth", icon: "🪥", order: 1 },
    { id: "eat", text: "Eat Breakfast", icon: "🥣", order: 2 },
    { id: "school", text: "Get Dressed", icon: "👕", order: 3 }
];

export default function RoutineSequencing({ onComplete }) {
    const [available, setAvailable] = useState([]);
    const [placed, setPlaced] = useState([]);
    const [isComplete, setIsComplete] = useState(false);

    useEffect(() => {
        setAvailable([...STEPS].sort(() => Math.random() - 0.5));
        setPlaced(new Array(STEPS.length).fill(null));
    }, []);

    const handlePlace = (item) => {
        if (isComplete) return;
        const emptyIndex = placed.indexOf(null);
        if (emptyIndex === -1) return;

        const newPlaced = [...placed];
        newPlaced[emptyIndex] = item;
        setPlaced(newPlaced);
        setAvailable(available.filter(i => i.id !== item.id));

        // Check if correct order
        if (newPlaced.every((val, idx) => val !== null && val.order === idx)) {
            setIsComplete(true);
            setTimeout(() => onComplete?.(), 2000);
        } else if (newPlaced.every(v => v !== null)) {
            // All placed but incorrect - allow them to tap back to shuffle
        }
    };

    const handleRemove = (index) => {
        if (isComplete || placed[index] === null) return;

        const item = placed[index];
        const newPlaced = [...placed];
        newPlaced[index] = null;

        // Shift items left to keep sequence clean? 
        // User said "horizontal sequence bar", usually implies fixed slots.
        setPlaced(newPlaced);
        setAvailable([...available, item]);
    };

    return (
        <div className="activity-wrapper" style={{
            background: "#fcfaf5", // Soft beige
            padding: "40px",
            borderRadius: "30px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "30px",
            minHeight: "550px"
        }}>
            <h2 style={{ color: "#5d4037", margin: 0, fontWeight: "700" }}>
                <span style={{ fontSize: "0.9rem", color: "#8d6e63", fontWeight: "500" }}>Level 1</span>
                <br />
                Morning Order
            </h2>
            <p style={{ color: "#8d6e63", margin: 0 }}>Arrange the activities in order</p>

            {/* Sequence Bar */}
            <div className="sequence-bar" style={{
                display: "flex",
                background: "white",
                padding: "25px",
                borderRadius: "30px",
                width: "100%",
                maxWidth: "750px",
                justifyContent: "center",
                gap: "20px",
                boxShadow: "inset 0 2px 15px rgba(93, 64, 55, 0.05)",
                border: "2px solid #efebe9",
                minHeight: "160px"
            }}>
                {placed.map((item, idx) => (
                    <div
                        key={idx}
                        className="slot"
                        style={{
                            width: "130px",
                            height: "130px",
                            borderRadius: "20px",
                            border: item ? "3px solid #b8c5a4" : "3px dashed #d7ccc8",
                            background: item ? "white" : "transparent",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: item ? "pointer" : "default",
                            transition: "all 0.4s cubic-bezier(0.18, 0.89, 0.32, 1.28)",
                            boxShadow: item ? "0 4px 12px rgba(0,0,0,0.05)" : "none"
                        }}
                        onClick={() => handleRemove(idx)}
                    >
                        {item ? (
                            <>
                                <span style={{ fontSize: "3rem" }}>{item.icon}</span>
                                <span style={{ fontSize: "0.85rem", color: "#6d4c41", fontWeight: "600", marginTop: "5px" }}>{item.text}</span>
                            </>
                        ) : (
                            <span style={{ color: "#bac8ff", fontSize: "1.5rem" }}>{idx + 1}</span>
                        )}
                    </div>
                ))}
            </div>

            {/* Available Items */}
            <div className="available-pool" style={{
                display: "flex",
                gap: "20px",
                flexWrap: "wrap",
                justifyContent: "center",
                padding: "20px"
            }}>
                {available.map((item) => (
                    <div
                        key={item.id}
                        className="calm-card item-card"
                        style={{
                            width: "100px",
                            height: "100px",
                            fontSize: "2.5rem",
                            background: "white",
                            borderRadius: "20px",
                            boxShadow: "0 8px 15px rgba(0,0,0,0.05)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: "pointer",
                            border: "none"
                        }}
                        onClick={() => handlePlace(item)}
                    >
                        {item.icon}
                    </div>
                ))}
            </div>

            {isComplete && (
                <div style={{ fontSize: "3rem", animation: "celebrate 1s infinite alternate", color: "#b8c5a4" }}>✨😊✨</div>
            )}

            <style>{`
                @keyframes celebrate {
                    from { transform: scale(1); }
                    to { transform: scale(1.1); }
                }
                .item-card:hover { transform: translateY(-5px); }
            `}</style>
        </div>
    );
}
