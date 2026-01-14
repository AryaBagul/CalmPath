import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Auth from "./pages/Auth";
import LevelSelect from "./pages/LevelSelect";
import Dashboard from "./pages/Dashboard";

// (Optional future pages)
import Routine from "./pages/Routine";
import Calm from "./pages/Calm";
import Places from "./pages/Places";
import ProgressTracker from "./pages/ProgressTracker";

import ConveyMessage from "./pages/ConveyMessage";

// Protected Route Component to check authentication on every render
const ProtectedRoute = ({ children }) => {
  const autismLevel = localStorage.getItem("autismLevel");

  if (!autismLevel) {
    return <Navigate to="/level-select" replace />;
  }

  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 1️⃣ Authentication (Login / Register) */}
        <Route path="/" element={<Auth />} />

        {/* 2️⃣ Autism Level Selection */}
        <Route
          path="/level-select"
          element={<LevelSelect />}
        />

        {/* 3️⃣ Dashboard (Protected by level selection) */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* 4️⃣ Feature Pages (can be opened only after dashboard) */}
        <Route
          path="/routine"
          element={
            <ProtectedRoute>
              <Routine />
            </ProtectedRoute>
          }
        />

        <Route
          path="/calm"
          element={
            <ProtectedRoute>
              <Calm />
            </ProtectedRoute>
          }
        />

        <Route
          path="/places"
          element={
            <ProtectedRoute>
              <Places />
            </ProtectedRoute>
          }
        />

        <Route
          path="/progress"
          element={
            <ProtectedRoute>
              <ProgressTracker />
            </ProtectedRoute>
          }
        />

        <Route
          path="/convey"
          element={
            <ProtectedRoute>
              <ConveyMessage />
            </ProtectedRoute>
          }
        />

        {/* 5️⃣ Fallback */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
