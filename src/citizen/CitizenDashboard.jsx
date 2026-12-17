import {
  ArrowRight,
  CalendarDays,
  CheckCircle,
  Clock,
  FileText,
  MapPin,
  PlusCircle,
  Trash2
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { apiRequest, getStoredUser } from "../utils/api";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=800";

function CitizenDashboard() {
  const user = getStoredUser();
  const [myIssues, setMyIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadMyIssues() {
      setLoading(true);
      setError("");
      try {
        const response = await apiRequest("/complaints/my/list");
        setMyIssues(response.data?.complaints || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadMyIssues();
  }, []);

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this pending complaint?")) {
      return;
    }

    try {
      await apiRequest(`/complaints/${id}`, { method: "DELETE" });
      setMyIssues((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      alert(err.message);
    }
  }

  const pending = myIssues.filter((issue) => issue.status === "Pending").length;
  const inProgress = myIssues.filter((issue) =>
    ["Approved", "Assigned", "In Progress"].includes(issue.status)
  ).length;
  const resolved = myIssues.filter((issue) => issue.status === "Resolved").length;

  return (
    <div className="page-container">

      <section className="page-heading">
        <span>CITIZEN DASHBOARD</span>

        <h1>Welcome, {user?.name || "Citizen"}!</h1>

        <p>
          Manage your complaints and track their progress.
        </p>
      </section>

      <div className="stats-section">

        <div className="stat-card">
          <FileText size={30} />
          <h2>{myIssues.length}</h2>
          <p>My Complaints</p>
        </div>

        <div className="stat-card">
          <Clock size={30} />
          <h2>{pending}</h2>
          <p>Pending</p>
        </div>

        <div className="stat-card">
          <Clock size={30} />
          <h2>{inProgress}</h2>
          <p>In Progress</p>
        </div>

        <div className="stat-card">
          <CheckCircle size={30} />
          <h2>{resolved}</h2>
          <p>Resolved</p>
        </div>

      </div>

      <div className="section-heading">
        <div>
          <span>YOUR REPORTS</span>
          <h2>My Complaints</h2>
          <p>View the complaints you have submitted.</p>
        </div>

        <Link to="/report" className="primary-btn">
          <PlusCircle size={18} />
          Report Problem
        </Link>
      </div>

      {error && (
        <p style={{ color: "#dc2626", marginBottom: "12px", fontWeight: 500 }}>
          {error}
        </p>
      )}

      {loading ? (
        <p>Loading your complaints...</p>
      ) : myIssues.length > 0 ? (

        <div className="issues-grid">

          {myIssues.map((issue) => (

            <div className="issue-card" key={issue.id}>

              <img
                src={issue.image || FALLBACK_IMAGE}
                alt={issue.title}
                className="issue-image"
              />

              <div className="issue-content">

                <span className="category-tag">
                  {issue.category}
                </span>

                <h3>{issue.title}</h3>

                <p>
                  <MapPin size={15} />
                  {issue.location}
                </p>

                <p>
                  <CalendarDays size={15} />
                  {issue.date}
                </p>

                <span className={`status ${issue.status.toLowerCase().replace(" ", "-")}`}>
                  {issue.status}
                </span>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "10px" }}>
                  <Link
                    to={`/issues/${issue.id}`}
                    className="view-details"
                  >
                    View Details <ArrowRight size={16} />
                  </Link>

                  {issue.status === "Pending" && (
                    <button
                      type="button"
                      className="reject-btn"
                      onClick={() => handleDelete(issue.id)}
                      style={{ padding: "6px 10px", fontSize: "0.85rem" }}
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  )}
                </div>

              </div>

            </div>

          ))}

        </div>

      ) : (

        <div className="feature-card">
          <FileText size={40} />

          <h3>No complaints yet</h3>

          <p>
            You haven't submitted any public problems.
          </p>

          <Link to="/report" className="primary-btn">
            Submit Your First Complaint
          </Link>
        </div>

      )}

    </div>
  );
}

export default CitizenDashboard;