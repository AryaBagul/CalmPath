import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Dashboard() {
    const navigate = useNavigate();
    const username = localStorage.getItem("username") || "S";
    const firstLetter = username.charAt(0).toUpperCase();

    const [showMenu, setShowMenu] = useState(false);

    return (
        <div className="dashboard-page">
            {/* Floating Emojis */}
            <div className="emoji-float e1">🧩</div>
            <div className="emoji-float e2">🧩</div>
            <div className="emoji-float e3">🙂</div>
            <div className="emoji-float e4">🧩</div>
            <div className="emoji-float e5">🧩</div>

            <div className="emoji-float e6">🙂</div>
            <div className="emoji-float e7">🧩</div>
            <div className="emoji-float e8">🧩</div>
            <div className="emoji-float e9">🙂</div>
            <div className="emoji-float e10">🧩</div>

            <div className="emoji-float e11">🧩</div>
            <div className="emoji-float e12">🙂</div>
            <div className="emoji-float e13">🧩</div>
            <div className="emoji-float e14">🧩</div>
            <div className="emoji-float e15">🙂</div>

            {/* HEADER */}
            <header className="dashboard-header">
                {/* Left: Logo + Tagline */}
                <div className="header-left">
                    <h2 className="brand-title">CalmPath</h2>
                    <span className="dashboard-tagline">Where puzzle finds calm</span>
                </div>


                {/* Center: Title */}
                <h1 className="dashboard-title">Dashboard</h1>

                {/* Right: Profile */}
                <div className="header-right">
                    <div
                        className="profile-circle"
                        onClick={() => setShowMenu(!showMenu)}
                    >
                        {firstLetter}
                    </div>

                    {showMenu && (
                        <div className="profile-dropdown">
                            <button
                                onClick={() => {
                                    localStorage.clear();
                                    navigate("/");
                                }}
                            >
                                Logout
                            </button>
                        </div>
                    )}
                </div>
            </header>

            {/* MAIN CONTENT */}
            <main className="dashboard-content">
                <div
                    className="dashboard-card"
                    onClick={() => navigate("/routine")}
                >
                    <h2>Daily Routine</h2>
                    <p>Visual schedules & structured tasks</p>
                </div>

                <div
                    className="dashboard-card"
                    onClick={() => navigate("/calm")}
                >
                    <h2>Calm Zone</h2>
                    <p>Sensory relief & relaxation</p>
                </div>

                <div
                    className="dashboard-card"
                    onClick={() => navigate("/places")}
                >
                    <h2>Safe Places</h2>
                    <p>Nearby support & care locations</p>
                </div>

                <button
                    className="progress-btn"
                    onClick={() => navigate("/progress")}
                >
                    📊 Progress Tracker
                </button>
            </main>

            {/* FOOTER */}
            <footer className="dashboard-footer">
                <button
                    className="convey-btn"
                    onClick={() => navigate("/convey")}
                >
                    💬 Convey Message
                </button>
            </footer>
        </div>
    );
}

export default Dashboard;
