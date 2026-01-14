import { useState, useEffect } from "react";
import "../../../styles/Activities.css";

const CATEGORIES = [
    {
        id: "color", label: "Colors", icon: "🎨", zones: [
            { id: "red", label: "Red", color: "#ffdce0", icon: "🔴" },
            { id: "blue", label: "Blue", color: "#dcefff", icon: "🔵" },
            { id: "yellow", label: "Yellow", color: "#fff9db", icon: "🟡" }
        ]
    },
    {
        id: "nature", label: "Nature", icon: "🌿", zones: [
            { id: "plant", label: "Plants", color: "#e3f9e5", icon: "🌿" },
            { id: "water", label: "Water", color: "#e0f2fe", icon: "💧" },
            { id: "sun", label: "Sun", color: "#fff4e6", icon: "☀️" }
        ]
    }
];

const ITEMS = [
    { id: 1, icon: "🍎", zoneId: "red", label: "Apple" },
    { id: 2, icon: "🫐", zoneId: "blue", label: "Berry" },
    { id: 3, icon: "🍌", zoneId: "yellow", label: "Banana" },
    { id: 4, icon: "🌲", zoneId: "plant", label: "Tree" },
    { id: 5, icon: "🌊", zoneId: "water", label: "Wave" },
    { id: 6, icon: "🔥", zoneId: "sun", label: "Fire" }
];

export default function VisualSorting({ onComplete }) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [solvedItems, setSolvedItems] = useState([]);
    const [errorItem, setErrorItem] = useState(null);
    const [gameItems, setGameItems] = useState([]);

    useEffect(() => {
        setGameItems([...ITEMS].sort(() => Math.random() - 0.5));
    }, []);

    const activeItem = gameItems[currentIndex];

    const handleZoneClick = (zoneId) => {
        if (!activeItem || errorItem) return;

        if (zoneId === activeItem.zoneId) {
            // Correct - move to basket (lock in place)
            const newSolved = [...solvedItems, { ...activeItem, zoneId }];
            setSolvedItems(newSolved);

            if (currentIndex + 1 < gameItems.length) {
                setCurrentIndex(currentIndex + 1);
            } else {
                setTimeout(() => onComplete?.(), 2000);
            }
        } else {
            // Incorrect - smooth return (visual shake and stay)
            setErrorItem(activeItem.id);
            setTimeout(() => setErrorItem(null), 1000);
        }
    };

    // Determine which set of zones to show (simplified for Level 2)
    const currentZones = activeItem?.zoneId === "red" || activeItem?.zoneId === "blue" || activeItem?.zoneId === "yellow"
        ? CATEGORIES[0].zones
        : CATEGORIES[1].zones;

    return (
        <div className="activity-wrapper" style={{
            background: "#f0fdf4", // Pastel green
            padding: "40px",
            borderRadius: "30px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            minHeight: "550px",
            gap: "30px"
        }}>
            <h2 style={{ color: "#2d6a4f", fontWeight: "700" }}>
                <span style={{ fontSize: "0.9rem", color: "#8d6e63", fontWeight: "500" }}>Level 2</span>
                <br />
                Sort by Category
            </h2>

            {/* Top: Item to sort */}
            <div className="active-item-container" style={{ height: "150px", display: "flex", alignItems: "center" }}>
                {activeItem ? (
                    <div
                        className={`calm-card ${errorItem === activeItem.id ? "incorrect-shake" : "float-animation"}`}
                        style={{
                            width: "120px",
                            height: "120px",
                            fontSize: "4rem",
                            background: "white",
                            borderRadius: "20px",
                            boxShadow: "0 10px 25px rgba(0,0,0,0.05)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            border: errorItem === activeItem.id ? "3px solid #ff8787" : "none"
                        }}
                    >
                        {activeItem.icon}
                    </div>
                ) : (
                    <div style={{ fontSize: "3rem" }}>✨</div>
                )}
            </div>

            {/* Bottom: Baskets/Zones */}
            <div className="zones-row" style={{
                display: "flex",
                gap: "20px",
                width: "100%",
                justifyContent: "center",
                marginTop: "auto"
            }}>
                {currentZones.map((zone) => (
                    <div
                        key={zone.id}
                        className="sort-zone"
                        style={{
                            flex: 1,
                            maxWidth: "180px",
                            height: "200px",
                            background: zone.color,
                            borderRadius: "20px 20px 10px 10px",
                            border: "3px solid white",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            padding: "15px",
                            cursor: "pointer",
                            transition: "all 0.3s",
                            position: "relative",
                            overflow: "hidden"
                        }}
                        onClick={() => handleZoneClick(zone.id)}
                    >
                        <span style={{ fontSize: "1rem", fontWeight: "700", color: "#495057", marginBottom: "10px" }}>{zone.label}</span>
                        <div style={{ fontSize: "2rem", opacity: 0.3 }}>{zone.icon}</div>

                        {/* Solved items in this zone */}
                        <div style={{
                            marginTop: "auto",
                            display: "flex",
                            flexWrap: "wrap",
                            gap: "5px",
                            justifyContent: "center"
                        }}>
                            {solvedItems.filter(s => s.zoneId === zone.id).map((s, i) => (
                                <span key={i} style={{ fontSize: "1.5rem", animation: "popIn 0.3s ease-out" }}>{s.icon}</span>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            <style>{`
                @keyframes popIn { from { scale: 0; } to { scale: 1; } }
                .float-animation { animation: gentleFloat 3s infinite ease-in-out; }
                @keyframes gentleFloat { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
                .sort-zone:hover { transform: scale(1.02); box-shadow: 0 10px 20px rgba(0,0,0,0.05); }
            `}</style>
        </div>
    );
}
