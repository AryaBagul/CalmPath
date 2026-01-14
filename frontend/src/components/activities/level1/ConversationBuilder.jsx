import { useState } from "react";
import "../../../styles/Activities.css";

const SCENARIOS = [
    {
        id: 1,
        character: "😊 Sam",
        message: "Hello! I like your puzzle. Can I play with you?",
        options: [
            { text: "Yes, let's play!", correct: true },
            { text: "Not right now", correct: true }, // Both can be valid social choices
            { text: "Purple", correct: false }
        ]
    },
    {
        id: 2,
        character: "🍎 Teacher",
        message: "You did a great job today! High five?",
        options: [
            { text: "High five! ✋", correct: true },
            { text: "Thank you!", correct: true },
            { text: "I want water", correct: false }
        ]
    },
    {
        id: 3,
        character: "🧸 Friend",
        message: "I'm feeling a bit sad. Can I have a hug?",
        options: [
            { text: "Here is a hug! 🤗", correct: true },
            { text: "It's okay to be sad", correct: true },
            { text: "Look at the car", correct: false }
        ]
    }
];

export default function ConversationBuilder({ onComplete }) {
    const [step, setStep] = useState(0);
    const [conversation, setConversation] = useState([]);
    const [waitingForReply, setWaitingForReply] = useState(true);
    const [isComplete, setIsComplete] = useState(false);

    const current = SCENARIOS[step];

    const handleOptionClick = (option) => {
        if (!waitingForReply || isComplete) return;

        if (option.correct) {
            setWaitingForReply(false);
            const newEntry = { type: "rep", text: option.text };
            setConversation(prev => [...prev, newEntry]);

            setTimeout(() => {
                if (step + 1 < SCENARIOS.length) {
                    setStep(prev => prev + 1);
                    setWaitingForReply(true);
                    // Add character's next message after a small pause? 
                    // For simplicity, we just move to the next "standalone" scenario as per design
                } else {
                    setIsComplete(true);
                    setTimeout(() => onComplete?.(), 2000);
                }
            }, 2000);
        } else {
            // Incorrect choice: subtle "return" logic - brief shake animation only
            const button = document.getElementById(`option-${option.text}`);
            if (button) {
                button.classList.add('shake-return');
                setTimeout(() => {
                    button.classList.remove('shake-return');
                }, 600);
            }
        }
    };

    return (
        <div className="activity-wrapper" style={{
            background: "#f5f5f0", // Soft beige
            padding: "30px",
            borderRadius: "30px",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            gap: "20px"
        }}>
            <h2 style={{ color: "#4a5568", marginBottom: "10px", textAlign: "center" }}>
                <span style={{ fontSize: "0.9rem", color: "#8d6e63", fontWeight: "500" }}>Level 1</span>
                <br />
                Let's Talk
            </h2>

            {/* Chat Display */}
            <div className="chat-window" style={{
                flex: 1,
                background: "white",
                borderRadius: "25px",
                padding: "20px",
                display: "flex",
                flexDirection: "column",
                gap: "15px",
                overflowY: "auto",
                border: "2px solid #e2e8f0"
            }}>
                {/* Character Message */}
                <div style={{ display: "flex", gap: "10px", alignItems: "flex-end" }}>
                    <div style={{ fontSize: "2.5rem" }}>{current.character.split(" ")[1]}</div>
                    <div style={{
                        background: "#e3f2fd", // Muted blue
                        padding: "20px",
                        maxWidth: "80%",
                        borderRadius: "20px 20px 20px 5px",
                        color: "#2c5282",
                        fontSize: "1.2rem",
                        fontWeight: "500",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.03)",
                        border: "1px solid #bbdefb"
                    }}>
                        {current.message}
                    </div>
                </div>

                {/* Replies */}
                {conversation.map((msg, i) => (
                    <div key={i} style={{
                        alignSelf: "flex-end",
                        background: "#f1f8e9", // Muted green
                        padding: "20px",
                        borderRadius: "20px 20px 5px 20px",
                        color: "#276749",
                        fontSize: "1.2rem",
                        fontWeight: "500",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.03)",
                        border: "1px solid #c8e6c9",
                        animation: "slideIn 0.5s cubic-bezier(0.18, 0.89, 0.32, 1.28)"
                    }}>
                        {msg.text}
                    </div>
                ))}

                {!waitingForReply && !isComplete && (
                    <div style={{ alignSelf: "flex-start", fontSize: "1.5rem", animation: "pulse 1s infinite" }}>💭</div>
                )}
            </div>

            {/* Options at bottom */}
            <div className="response-area" style={{
                display: "flex",
                justifyContent: "center",
                gap: "15px",
                padding: "20px 0"
            }}>
                {current.options.map((opt, i) => (
                    <button
                        key={i}
                        id={`option-${opt.text}`}
                        className="calm-button response-btn"
                        style={{
                            background: "white",
                            border: "3px solid #e2e8f0",
                            borderRadius: "25px",
                            padding: "20px 35px",
                            fontSize: "1.3rem",
                            color: "#4a5568",
                            cursor: waitingForReply ? "pointer" : "default",
                            transition: "all 0.3s ease",
                            boxShadow: "0 4px 15px rgba(0,0,0,0.04)",
                            opacity: waitingForReply ? 1 : 0.6,
                            minWidth: "150px"
                        }}
                        onClick={() => handleOptionClick(opt)}
                    >
                        {opt.text}
                    </button>
                ))}
            </div>

            {isComplete && (
                <div style={{ textAlign: "center", fontSize: "3rem", animation: "bounce 1s" }}>✨😊✨</div>
            )}

            <style>{`
                @keyframes slideIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes shakeReturn {
                    0%, 100% { transform: translateX(0); }
                    25% { transform: translateX(-8px); }
                    75% { transform: translateX(8px); }
                }
                .shake-return {
                    animation: shakeReturn 0.4s ease-in-out;
                }
                .response-btn:hover {
                    transform: translateY(-3px);
                    border-color: #a0aec0;
                }
                .response-btn:active {
                    transform: translateY(0);
                }
            `}</style>
        </div>
    );
}
