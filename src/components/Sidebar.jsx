import { useNavigate, useLocation } from "react-router-dom";
import { Home, Smile, Clock, BarChart2, Brain, LogOut, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";

const navItems = [
  { path: "/dashboard", label: "Dashboard", icon: Home },
  { path: "/checkin", label: "Mood Check-in", icon: Smile },
  { path: "/habits", label: "Habit Logger", icon: Clock },
  { path: "/insights", label: "Insights", icon: BarChart2 },
];

export default function Sidebar({ isCollapsed, onToggleCollapse, onCloseMobile, user, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <aside className="sidebar">
      <div className="sidebar__actions">
        <button type="button" className="icon-button" onClick={onToggleCollapse} aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}>
          {isCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>
      </div>
      <div className="sidebar__brand">
        <div className="sidebar__brand-mark">
          <Brain size={22} />
        </div>
        <div className="sidebar__brand-copy">
          <span className="eyebrow">Mental Wellness</span>
          <span className="sidebar__title">MindTrace</span>
        </div>
      </div>

      <div className="sidebar__nav">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;

          return (
            <button
              type="button"
              key={item.path}
              onClick={() => {
                navigate(item.path);
                onCloseMobile();
              }}
              className={`sidebar__link ${isActive ? "is-active" : ""}`}
            >
              <span className="sidebar__icon">
                <Icon size={18} />
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="sidebar__footer">
        <div className="sidebar__meta">
          <span className="eyebrow">Signed in</span>
          <p className="sidebar__meta-value">{user?.name ?? "MindTrace user"}</p>
          <button type="button" className="sidebar__logout" onClick={onLogout}>
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
        <div className="mobile-topbar" style={{ marginTop: 12, marginBottom: 0 }}>
          <span className="panel-copy">Close menu</span>
          <button type="button" className="icon-button" onClick={onCloseMobile} aria-label="Close sidebar">
            <X size={18} />
          </button>
        </div>
      </div>
    </aside>
  );
}
