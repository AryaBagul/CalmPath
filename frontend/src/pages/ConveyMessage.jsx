import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Activities.css"; // Reuse existing styles or create new
import "../App.css";

const EMOJI_DATA = [
    { label: "Hungry", emoji: "🍎", text: "I am hungry" },
    { label: "Thirsty", emoji: "💧", text: "I am thirsty" },
    { label: "Toilet", emoji: "🚽", text: "I need to go to the toilet" },
    { label: "Sleepy", emoji: "😴", text: "I am sleepy" },
    { label: "Hurt", emoji: "🤕", text: "I am hurt" },
    { label: "Happy", emoji: "😊", text: "I am happy" },
    { label: "Sad", emoji: "😢", text: "I am sad" },
    { label: "Angry", emoji: "😡", text: "I am angry" },
    { label: "Play", emoji: "🧸", text: "I want to play" },
    { label: "Yes", emoji: "✅", text: "Yes" },
    { label: "No", emoji: "❌", text: "No" },
    { label: "Help", emoji: "🆘", text: "I need help" },
    { label: "Love", emoji: "❤️", text: "I love you" },
    { label: "Stop", emoji: "🛑", text: "Stop please" },
    { label: "More", emoji: "➕", text: "I want more" },
    { label: "Home", emoji: "🏠", text: "I want to go home" }
];

export default function ConveyMessage() {
    const navigate = useNavigate();
    const [sentence, setSentence] = useState([]);

    const handleEmojiClick = (item) => {
        setSentence([...sentence, item]);

        // Basic Speech Synthesis
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(item.text);
            window.speechSynthesis.speak(utterance);
        }
    };

    const handleClear = () => {
        setSentence([]);
    };

    const handleSpeakAll = () => {
        if ('speechSynthesis' in window) {
            const fullText = sentence.map(s => s.text).join(". ");
            const utterance = new SpeechSynthesisUtterance(fullText);
            window.speechSynthesis.speak(utterance);
        }
    };

    const handleBackspace = () => {
        setSentence(sentence.slice(0, -1));
    };

    return (
        <div className="dashboard-page" style={{ minHeight: "100vh", padding: "20px" }}>
            <header className="dashboard-header" style={{ marginBottom: "20px" }}>
                <button className="back-btn" onClick={() => navigate("/dashboard")} style={{ marginRight: "auto" }}>
                    ← Back
                </button>
                <h1 className="dashboard-title" style={{ flexGrow: 1, textAlign: "center", marginRight: "60px" }}>Convey Message</h1>
            </header>

            <main style={{ maxWidth: "800px", margin: "0 auto" }}>
                {/* Sentence Bar */}
                <div style={{
                    background: "white",
                    padding: "20px",
                    borderRadius: "15px",
                    boxShadow: "0 5px 15px rgba(0,0,0,0.1)",
                    marginBottom: "30px",
                    minHeight: "80px",
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    flexWrap: "wrap",
                    border: "2px solid var(--beige-medium)"
                }}>
                    {sentence.length === 0 && <span style={{ color: "#aaa" }}>Click emojis to build a message...</span>}
                    {sentence.map((item, index) => (
                        <div key={index} style={{
                            display: "flex",
                            alignItems: "center",
                            background: "var(--beige-light)",
                            padding: "5px 10px",
                            borderRadius: "20px"
                        }}>
                            <span style={{ fontSize: "1.5rem", marginRight: "5px" }}>{item.emoji}</span>
                            <span style={{ fontWeight: "bold", color: "var(--brown-dark)" }}>{item.label}</span>
                        </div>
                    ))}
                </div>

                {/* Controls */}
                <div style={{ display: "flex", gap: "15px", marginBottom: "30px", justifyContent: "center" }}>
                    <button onClick={handleSpeakAll} className="calm-button" style={{ background: "#6c5ce7", color: "white" }}>
                        🔊 Speak All
                    </button>
                    <button onClick={handleBackspace} className="calm-button" style={{ background: "#fab1a0", color: "white" }}>
                        ⬅️ Backspace
                    </button>
                    <button onClick={handleClear} className="calm-button" style={{ background: "#ff7675", color: "white" }}>
                        🗑️ Clear
                    </button>
                </div>

                {/* Emoji Grid */}
                <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))",
                    gap: "20px"
                }}>
                    {EMOJI_DATA.map((item, index) => (
                        <button
                            key={index}
                            className="calm-card"
                            onClick={() => handleEmojiClick(item)}
                            style={{
                                border: "none",
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "center",
                                padding: "15px",
                                cursor: "pointer",
                                transition: "transform 0.1s"
                            }}
                            onMouseDown={(e) => e.currentTarget.style.transform = "scale(0.95)"}
                            onMouseUp={(e) => e.currentTarget.style.transform = "scale(1)"}
                            onMouseLeave={(e) => e.currentTarget.style.transform = "scale(1)"}
                        >
                            <div style={{ fontSize: "3rem", marginBottom: "5px" }}>{item.emoji}</div>
                            <div style={{ fontWeight: "bold", color: "var(--text-dark)", fontSize: "0.9rem" }}>{item.label}</div>
                        </button>
                    ))}
                </div>
            </main>
        </div>
    );
}
