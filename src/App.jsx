import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Menu } from "lucide-react";
import { clearAuthSession, getCurrentUser, getStoredUser, logoutUser } from "./api";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import MoodCheckin from "./pages/MoodCheckin";
import HabitLogger from "./pages/HabitLogger";
import Insights from "./pages/Insights";
import Login from "./pages/Login";

export default function App() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [user, setUser] = useState(() => getStoredUser());
  const [isCheckingSession, setIsCheckingSession] = useState(Boolean(localStorage.getItem("mindtrace_token")));

  useEffect(() => {
    const syncViewport = () => {
      if (window.innerWidth > 1080) {
        setIsMobileSidebarOpen(false);
      }
    };

    syncViewport();
    window.addEventListener("resize", syncViewport);
    return () => window.removeEventListener("resize", syncViewport);
  }, []);

  useEffect(() => {
    const handleAuthCleared = () => {
      setUser(null);
      setIsMobileSidebarOpen(false);
    };

    window.addEventListener("mindtrace:auth-cleared", handleAuthCleared);
    return () => window.removeEventListener("mindtrace:auth-cleared", handleAuthCleared);
  }, []);

  useEffect(() => {
    let isActive = true;

    const verifySession = async () => {
      if (!localStorage.getItem("mindtrace_token")) {
        setIsCheckingSession(false);
        return;
      }

      try {
        const response = await getCurrentUser();
        if (isActive) {
          localStorage.setItem("mindtrace_user", JSON.stringify(response.data));
          setUser(response.data);
        }
      } catch (err) {
        console.error("Session check failed:", err);
        clearAuthSession();
        if (isActive) {
          setUser(null);
        }
      } finally {
        if (isActive) {
          setIsCheckingSession(false);
        }
      }
    };

    verifySession();

    return () => {
      isActive = false;
    };
  }, []);

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (err) {
      console.error("Logout failed:", err);
    } finally {
      clearAuthSession();
      setUser(null);
      setIsMobileSidebarOpen(false);
    }
  };

  if (isCheckingSession) {
    return (
      <div className="loader-screen">
        <p className="panel-copy">Opening MindTrace...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login onLogin={setUser} />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    );
  }

  return (
    <BrowserRouter>
      <div
        className={[
          "app-shell",
          isSidebarCollapsed ? "is-sidebar-collapsed" : "",
          isMobileSidebarOpen ? "is-mobile-sidebar-open" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {isMobileSidebarOpen && <button type="button" className="sidebar-overlay" onClick={() => setIsMobileSidebarOpen(false)} aria-label="Close sidebar" />}
        <Sidebar
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed((value) => !value)}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
          user={user}
          onLogout={handleLogout}
        />
        <main className="main-shell">
          <div className="mobile-topbar">
            <div>
              <span className="eyebrow">MindTrace</span>
              <p className="panel-title" style={{ fontSize: "1rem", marginTop: 4 }}>
                Wellness companion
              </p>
            </div>
            <button type="button" className="icon-button" onClick={() => setIsMobileSidebarOpen(true)} aria-label="Open sidebar">
              <Menu size={18} />
            </button>
          </div>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" />} />
            <Route path="/login" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/checkin" element={<MoodCheckin />} />
            <Route path="/habits" element={<HabitLogger />} />
            <Route path="/insights" element={<Insights />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
