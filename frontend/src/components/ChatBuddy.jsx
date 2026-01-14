import { useState, useRef, useEffect } from "react";
import { sendChatToGemini } from "../services/gemini";

export default function ChatBuddy({ age, level }) {
    const [isListening, setIsListening] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [inputText, setInputText] = useState("");
    const [message, setMessage] = useState("");
    const [isThinking, setIsThinking] = useState(false);
    const recognitionRef = useRef(null);

    useEffect(() => {
        // Initialize Speech Recognition
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = false;
            recognitionRef.current.interimResults = false;
            recognitionRef.current.lang = 'en-US';

            recognitionRef.current.onstart = () => setIsListening(true);
            recognitionRef.current.onend = () => setIsListening(false);

            recognitionRef.current.onresult = async (event) => {
                const transcript = event.results[0][0].transcript;
                // Only set message to "You said: ..." if not typing
                setMessage(`You said: "${transcript}"`);
                handleChat(transcript, true); // Voice input gets voice response
            };
        } else {
            setMessage("Voice not supported in this browser.");
        }
    }, [age, level]);

    const handleChat = async (userText, shouldSpeak = false) => {
        if (!userText.trim()) return;

        setIsSpeaking(shouldSpeak); // Only show speaking state if we are actually going to speak
        // Clear input text if used
        setInputText("");

        const reply = await sendChatToGemini(userText, age, level);
        setMessage(reply);

        if (shouldSpeak) {
            speak(reply);
        } else {
            setIsSpeaking(false);
        }
    };

    const handleTextSubmit = (e) => {
        e.preventDefault();
        handleChat(inputText, false); // No voice for text input
    };

    const speak = (text) => {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.9;
        utterance.pitch = 1.1;
        utterance.onend = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utterance);
    };

    const startListening = () => {
        if (recognitionRef.current && !isListening && !isSpeaking) {
            recognitionRef.current.start();
        }
    };

    return (
        <div style={{
            marginTop: "30px",
            background: "#fff9f0",
            padding: "20px",
            borderRadius: "20px",
            border: "2px solid #ecdac6",
            textAlign: "center",
            boxShadow: "0 8px 20px rgba(107, 79, 58, 0.05)"
        }}>
            <h3 style={{ color: "#8d6e63", marginBottom: "15px" }}>Chat Buddy</h3>

            <p style={{
                minHeight: "40px",
                color: "#6b4f3a",
                fontSize: "1.1rem",
                marginBottom: "20px",
                fontStyle: "italic"
            }}>
                {isThinking ? "Hmm..." : (message || "Tap the microphone to talk to me!")}
            </p>

            <button
                onClick={startListening}
                disabled={isListening || isSpeaking || isThinking}
                style={{
                    background: isListening ? "#ffb74d" : (isSpeaking || isThinking) ? "#81c784" : "#b08968",
                    color: "white",
                    width: "70px",
                    height: "70px",
                    borderRadius: "50%",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "30px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 5px 15px rgba(0,0,0,0.1)",
                    transition: "transform 0.2s",
                    margin: "0 auto"
                }}
                onMouseOver={(e) => !isListening && !isSpeaking && !isThinking && (e.target.style.transform = "scale(1.1)")}
                onMouseOut={(e) => e.target.style.transform = "scale(1)"}
            >
                {isListening ? "👂" : (isSpeaking || isThinking) ? "🗣️" : "🎙️"}
            </button>
            <p style={{ marginTop: "10px", fontSize: "0.9rem", color: "#a1887f", marginBottom: "20px" }}>
                {isListening ? "I'm listening..." : isThinking ? "I'm thinking..." : isSpeaking ? "I'm answering..." : "Tap mic to speak"}
            </p>

            {/* Text Input Option */}
            <form onSubmit={handleTextSubmit} style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
                <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Or type here..."
                    style={{
                        padding: "10px 15px",
                        borderRadius: "20px",
                        border: "1px solid #d7ccc8",
                        outline: "none",
                        width: "60%",
                        fontSize: "1rem"
                    }}
                />
                <button
                    type="submit"
                    disabled={!inputText.trim() || isListening || isSpeaking}
                    style={{
                        padding: "10px 20px",
                        background: "#8d6e63",
                        color: "white",
                        border: "none",
                        borderRadius: "20px",
                        fontWeight: "bold",
                        cursor: "pointer",
                        opacity: !inputText.trim() ? 0.6 : 1
                    }}
                >
                    Send
                </button>
            </form>
        </div>
    );
}
