import { useState, useEffect } from "react";
import "../../../styles/Activities.css";

export default function SensoryComfort({ onComplete }) {
    const [ripples, setRipples] = useState([]);
    const [ambientOn, setAmbientOn] = useState(false);
    const [theme, setTheme] = useState(0); // 0: Blue Wave, 1: Lavender Night, 2: Sage Garden

    const THEMES = [
        { name: "Blue Wave", gradient: "linear-gradient(180deg, #e3f2fd 0%, #bbdefb 100%)", icon: "🌊", primary: "#90caf9" },
        { name: "Lavender Night", gradient: "linear-gradient(180deg, #f3e5f5 0%, #e1bee7 100%)", icon: "✨", primary: "#ce93d8" },
        { name: "Sage Garden", gradient: "linear-gradient(180deg, #e8f5e9 0%, #c8e6c9 100%)", icon: "🌿", primary: "#a5d6a7" }
    ];

    const currentTheme = THEMES[theme];

    const handleCanvasClick = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const newRipple = { id: Date.now(), x, y };
        setRipples(prev => [...prev, newRipple]);

        setTimeout(() => {
            setRipples(prev => prev.filter(r => r.id !== newRipple.id));
        }, 3000);
    };

    return (
        <div
            className="activity-wrapper full-screen-sensory"
            style={{
                background: currentTheme.gradient,
                padding: "0",
                borderRadius: "30px",
                width: "100%",
                height: "100%",
                minHeight: "550px",
                overflow: "hidden",
                position: "relative",
                cursor: "pointer",
                transition: "background 2s ease"
            }}
            onClick={handleCanvasClick}
        >
            {/* Drifting Elements */}
            <div className="drifting-container" style={{ pointerEvents: "none" }}>
                <div style={{ position: "absolute", top: "20%", left: "10%", fontSize: "5rem", opacity: 0.2, animation: "drifting 15s infinite linear" }}>🫧</div>
                <div style={{ position: "absolute", top: "50%", left: "70%", fontSize: "4rem", opacity: 0.15, animation: "drifting 20s infinite linear reverse" }}>🫧</div>
                <div style={{ position: "absolute", top: "80%", left: "20%", fontSize: "3rem", opacity: 0.1, animation: "drifting 12s infinite linear" }}>🫧</div>
            </div>

            {/* Tap Ripples */}
            {ripples.map(r => (
                <div key={r.id} style={{
                    position: "absolute",
                    left: r.x,
                    top: r.y,
                    width: "10px",
                    height: "10px",
                    background: "rgba(255,255,255,0.4)",
                    borderRadius: "50%",
                    transform: "translate(-50%, -50%)",
                    animation: "rippleEffect 3s ease-out forwards",
                    pointerEvents: "none"
                }} />
            ))}

            {/* Controls Bar */}
            <div style={{
                position: "absolute",
                bottom: "30px",
                left: "30px",
                right: "30px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                pointerEvents: "auto"
            }}>
                <div style={{ display: "flex", gap: "15px" }}>
                    <button
                        className="calm-button"
                        style={{ background: "rgba(255,255,255,0.8)", border: "none" }}
                        onClick={(e) => { e.stopPropagation(); setAmbientOn(!ambientOn); }}
                    >
                        {ambientOn ? "🔊 Sound On" : "🔇 Silent"}
                    </button>
                    <button
                        className="calm-button"
                        style={{ background: "rgba(255,255,255,0.8)", border: "none" }}
                        onClick={(e) => { e.stopPropagation(); setTheme((theme + 1) % THEMES.length); }}
                    >
                        Change Scene {currentTheme.icon}
                    </button>
                </div>

                <button
                    className="calm-button"
                    style={{ background: "#475569", color: "white" }}
                    onClick={(e) => { e.stopPropagation(); onComplete?.(); }}
                >
                    Exit Room
                </button>
            </div>

            <style>{`
                @keyframes drifting {
                    0% { transform: translateX(-100px) translateY(0) rotate(0); }
                    50% { transform: translateX(100px) translateY(50px) rotate(180deg); }
                    100% { transform: translateX(-100px) translateY(0) rotate(360deg); }
                }
                @keyframes rippleEffect {
                    0% { width: 0; height: 0; opacity: 0.8; }
                    100% { width: 600px; height: 600px; opacity: 0; }
                }
            `}</style>
        </div>
    );
}
