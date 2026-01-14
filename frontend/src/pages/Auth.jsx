import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
} from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import "../App.css";

function Auth() {
    const [isLogin, setIsLogin] = useState(true);

    // Auth fields
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [username, setUsername] = useState("");

    // Child data (Firestore)
    const [childAge, setChildAge] = useState("");

    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        try {
            if (isLogin) {
                // 🔐 LOGIN
                await signInWithEmailAndPassword(auth, email, password);
                navigate("/level-select");
            } else {
                // 🔐 SIGN UP
                if (password !== confirmPassword) {
                    setError("Passwords do not match");
                    return;
                }

                if (!childAge) {
                    setError("Please fill child age");
                    return;
                }

                // Create Auth user
                const userCredential = await createUserWithEmailAndPassword(
                    auth,
                    email,
                    password
                );

                const uid = userCredential.user.uid;

                // 🔥 SAVE USER DATA IN FIRESTORE (UID-based)
                await setDoc(doc(db, "users", uid), {
                    username: username,
                    age: Number(childAge),
                    autismLevel: "",
                    createdAt: serverTimestamp(),
                });

                console.log("✅ Firestore user created:", uid);

                navigate("/level-select");
            }
        } catch (err) {
            console.error("Auth error:", err);
            setError(err.message);
        }
    };

    return (
        <div className="auth-bg">
            <div className="auth-card">
                <h2 className="auth-title">
                    {isLogin ? "Welcome Back" : "Create Account"}
                </h2>

                <p className="auth-subtitle">
                    {isLogin
                        ? "Login to continue your CalmPath journey"
                        : "Sign up to begin your CalmPath journey"}
                </p>

                {error && <p style={{ color: "red" }}>{error}</p>}

                <form onSubmit={handleSubmit}>
                    {!isLogin && (
                        <>
                            <input
                                className="auth-input"
                                type="text"
                                placeholder="Username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                            <input
                                className="auth-input"
                                type="number"
                                placeholder="Child Age"
                                value={childAge}
                                onChange={(e) => setChildAge(e.target.value)}
                                required
                            />


                        </>
                    )}

                    <input
                        className="auth-input"
                        type="email"
                        placeholder="Email Address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <input
                        className="auth-input"
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    {!isLogin && (
                        <input
                            className="auth-input"
                            type="password"
                            placeholder="Confirm Password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                        />
                    )}

                    <button className="auth-button" type="submit">
                        {isLogin ? "Login" : "Register"}
                    </button>
                </form>

                <p className="auth-switch">
                    {isLogin ? "New to CalmPath? " : "Already have an account? "}
                    <span onClick={() => setIsLogin(!isLogin)}>
                        {isLogin ? "Create one" : "Login"}
                    </span>
                </p>
            </div>
        </div>
    );
}

export default Auth;
