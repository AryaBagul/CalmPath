import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import { doc, updateDoc } from "firebase/firestore";

export default function SelectAutismLevel() {
    const [level, setLevel] = useState("");
    const navigate = useNavigate();

    const handleContinue = async () => {
        if (!level) {
            alert("Please select an autism level");
            return;
        }

        try {
            const user = auth.currentUser;
            if (user) {
                await updateDoc(doc(db, "users", user.uid), {
                    autismLevel: level
                });
            }

            localStorage.setItem("autismLevel", level);
            navigate("/dashboard");
        } catch (error) {
            console.error("Error updating profile:", error);
            // Navigate anyway or show error?
            // For now, allow navigation but log error
            localStorage.setItem("autismLevel", level);
            navigate("/dashboard");
        }
    };

    return (
        <div className="level-container">
            <div className="level-card">
                <h2>Select Autism Level</h2>
                <p>This helps us personalize routines and activities</p>

                <div className="level-options">
                    <label
                        className={level === "Level 1" ? "active" : ""}
                        onClick={() => setLevel("Level 1")}
                    >
                        <input
                            type="radio"
                            name="autismLevel"
                            value="Level 1"
                            checked={level === "Level 1"}
                            onChange={(e) => setLevel(e.target.value)}
                        />
                        <div>
                            <strong>Level 1 - Mild Support</strong>
                            <span>Near-typical functioning with slight social challenges</span>
                        </div>
                    </label>

                    <label
                        className={level === "Level 2" ? "active" : ""}
                        onClick={() => setLevel("Level 2")}
                    >
                        <input
                            type="radio"
                            name="autismLevel"
                            value="Level 2"
                            checked={level === "Level 2"}
                            onChange={(e) => setLevel(e.target.value)}
                        />
                        <div>
                            <strong>Level 2 - Moderate Support</strong>
                            <span>Needs structure and help with communication</span>
                        </div>
                    </label>

                    <label
                        className={level === "Level 3" ? "active" : ""}
                        onClick={() => setLevel("Level 3")}
                    >
                        <input
                            type="radio"
                            name="autismLevel"
                            value="Level 3"
                            checked={level === "Level 3"}
                            onChange={(e) => setLevel(e.target.value)}
                        />
                        <div>
                            <strong>Level 3 - High Support</strong>
                            <span>Limited verbal communication and sensory sensitivities</span>
                        </div>
                    </label>

                    <label
                        className={level === "Level 4" ? "active" : ""}
                        onClick={() => setLevel("Level 4")}
                    >
                        <input
                            type="radio"
                            name="autismLevel"
                            value="Level 4"
                            checked={level === "Level 4"}
                            onChange={(e) => setLevel(e.target.value)}
                        />
                        <div>
                            <strong>Level 4 - Full Support</strong>
                            <span>Requires caregiver assistance for daily activities</span>
                        </div>
                    </label>
                </div>

                <button onClick={handleContinue}>Continue</button>
            </div>
        </div>
    );
}
