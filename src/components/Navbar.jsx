import { Menu, ShieldCheck, X } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiRequest, clearAuthSession, getStoredUser } from "../utils/api";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  useLocation(); // Re-render navbar when route changes after login/logout

  const currentUser = getStoredUser();

  const dashboardPath =
    currentUser?.role === "Admin"
      ? "/admin"
      : currentUser?.role === "Authority"
        ? "/authority"
        : "/citizen";

  async function handleLogout() {
    try {
      await apiRequest("/auth/logout", { method: "POST" });
    } catch {
      // Clear local session even if token already expired
    } finally {
      clearAuthSession();
      setMenuOpen(false);
      navigate("/login");
    }
  }

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        <ShieldCheck size={30} />
        <span>CivicConnect</span>
      </Link>

      <button
        className="menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? <X /> : <Menu />}
      </button>

      <div className={`nav-links ${menuOpen ? "active" : ""}`}>
        <Link to="/" onClick={() => setMenuOpen(false)}>Home</Link>
        <Link to="/issues" onClick={() => setMenuOpen(false)}>All Issues</Link>
        <Link to="/report" onClick={() => setMenuOpen(false)}>Report Problem</Link>
        <Link to="/about" onClick={() => setMenuOpen(false)}>About</Link>

        {currentUser ? (
          <>
            <Link
              to={dashboardPath}
              className="login-link"
              onClick={() => setMenuOpen(false)}
            >
              Dashboard
            </Link>
            <button
              type="button"
              className="register-btn"
              onClick={handleLogout}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="login-link" onClick={() => setMenuOpen(false)}>Login</Link>
            <Link to="/register" className="register-btn" onClick={() => setMenuOpen(false)}>Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;