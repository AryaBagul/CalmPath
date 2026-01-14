import { useState, useEffect, useRef } from "react";
import "../../../styles/Activities.css";

export default function VisualTracking({ onComplete, difficulty = "medium" }) {
    const [position, setPosition] = useState({ x: 50, y: 50 });
    const [isPaused, setIsPaused] = useState(false);
    const [tapCount, setTapCount] = useState(0);
    const requestRef = useRef();
    const startTimeRef = useRef();

    // Speed multiplier based on difficulty
    const speed = difficulty === "easy" ? 0.5 : difficulty === "hard" ? 1.5 : 1.0;

    const animate = time => {
        if (startTimeRef.current === undefined) {
            startTimeRef.current = time;
        }
        const elapsed = time - startTimeRef.current;

        if (!isPaused) {
            // Predictable path: Gentle Figure-Eight
            const x = 50 + 35 * Math.sin((elapsed * speed) / 1500);
            const y = 50 + 25 * Math.sin((elapsed * speed) / 3000);
            setPosition({ x, y });
        }

        requestRef.current = requestAnimationFrame(animate);
    };

    useEffect(() => {
        requestRef.current = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(requestRef.current);
    }, [isPaused, speed]);

    const handleObjectClick = () => {
        if (isPaused) return;

        setIsPaused(true);
        setTapCount(prev => prev + 1);

        // Visual feedback: Soft glow and character animation
        setTimeout(() => {
            setIsPaused(false);
            if (tapCount + 1 >= 5) {
                onComplete?.();
            }
        }, 1500);
    };

    return (
        <div className="activity-wrapper" style={{
            background: "#e3f2fd", // Soft sky blue
            padding: "0",
            borderRadius: "30px",
            overflow: "hidden",
            position: "relative",
            width: "100%",
            height: "100%",
            minHeight: "500px"
        }}>
            {/* Minimal distraction UI */}
            <div style={{ position: "absolute", top: "20px", width: "100%", textAlign: "center", pointerEvents: "none" }}>
                <div style={{ fontSize: "0.9rem", color: "#8d6e63", fontWeight: "500", opacity: 0.8 }}>Level 3</div>
                <h2 style={{ color: "#1976d2", opacity: 0.6 }}>Watch and Tap</h2>
            </div>

            {/* The single moving object */}
            <div
                className={`calm-card ${isPaused ? "glow-pulse" : "smooth-move"}`}
                style={{
                    position: "absolute",
                    left: `${position.x}%`,
                    top: `${position.y}%`,
                    transform: "translate(-50%, -50%)",
                    width: "100px",
                    height: "100px",
                    background: "white",
                    borderRadius: "50%",
                    fontSize: "4rem",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    boxShadow: "0 10px 25px rgba(0,0,0,0.05)",
                    zIndex: 10,
                    transition: isPaused ? "all 0.5s" : "none"
                }}
                onClick={handleObjectClick}
            >
                🦋
            </div>

            {/* Optional background elements (clouds) for context */}
            <div className="clouds" style={{ pointerEvents: "none" }}>
                <div style={{ position: "absolute", top: "20%", left: "10%", fontSize: "3rem", opacity: 0.1 }}>☁️</div>
                <div style={{ position: "absolute", top: "60%", left: "80%", fontSize: "4rem", opacity: 0.1 }}>☁️</div>
            </div>

            {isPaused && (
                <div style={{
                    position: "absolute",
                    bottom: "30px",
                    width: "100%",
                    textAlign: "center",
                    color: "#1976d2",
                    fontSize: "1.2rem",
                    fontWeight: "600",
                    animation: "fadeIn 0.5s"
                }}>
                    Wonderful focus! ✨
                </div>
            )}

            <style>{`
                @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
                .glow-pulse { animation: softBlueGlow 1.5s infinite; }
                @keyframes softBlueGlow {
                    0% { box-shadow: 0 0 10px rgba(25, 118, 210, 0.2); }
                    50% { box-shadow: 0 0 30px rgba(25, 118, 210, 0.4); }
                    100% { box-shadow: 0 0 10px rgba(25, 118, 210, 0.2); }
                }
                .smooth-move { transition: transform 0.1s linear; }
            `}</style>
        </div>
    );
}
