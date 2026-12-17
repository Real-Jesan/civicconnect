import { Lock, LogIn, Mail } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest, saveAuthSession } from "../utils/api";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    role: "Citizen"
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          role: formData.role
        })
      });

      const { token, user } = response.data;
      saveAuthSession(token, user);

      if (user.role === "Citizen") {
        navigate("/citizen");
      } else if (user.role === "Admin") {
        navigate("/admin");
      } else if (user.role === "Authority") {
        navigate("/authority");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">

        <div className="auth-icon">
          <LogIn size={30} />
        </div>

        <h1>Welcome Back!</h1>
        <p>Login to your CivicConnect account.</p>

        <form onSubmit={handleSubmit}>

          <div className="form-group">
            <label>
              <Mail size={16} /> Email Address
            </label>

            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>
              <Lock size={16} /> Password
            </label>

            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Select Your Role</label>

            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
            >
              <option value="Citizen">Citizen</option>
              <option value="Admin">Admin</option>
              <option value="Authority">Authority</option>
            </select>
          </div>

          {error && (
            <p style={{ color: "#dc2626", marginBottom: "12px", fontWeight: 500 }}>
              {error}
            </p>
          )}

          <button type="submit" className="primary-btn" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>

        <p className="auth-footer">
          Don't have an account? <Link to="/register">Sign Up</Link>
        </p>

      </div>
    </div>
  );
}

export default Login;