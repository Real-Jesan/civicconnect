import {
  ArrowRight,
  CheckCircle,
  Clock,
  FileText,
  ShieldCheck,
  Users
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import IssueCard from "../components/IssueCard";
import { apiRequest } from "../utils/api";

function Home() {
  const [stats, setStats] = useState({
    totalIssues: 0,
    pendingIssues: 0,
    resolvedIssues: 0,
    totalCitizens: 0
  });
  const [recentIssues, setRecentIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadHomeData() {
      try {
        const [statsRes, issuesRes] = await Promise.all([
          apiRequest("/complaints/stats/public"),
          apiRequest("/complaints")
        ]);

        if (statsRes.data?.stats) {
          setStats(statsRes.data.stats);
        }
        if (issuesRes.data?.complaints) {
          setRecentIssues(issuesRes.data.complaints.slice(0, 3));
        }
      } catch (err) {
        console.error("Failed to load home data:", err.message);
      } finally {
        setLoading(false);
      }
    }

    loadHomeData();
  }, []);

  return (
    <div className="home">

      <section className="hero">
        <div className="hero-content">
          <span className="hero-tag">
            <ShieldCheck size={16} /> Your Voice, Your Community
          </span>

          <h1>
            Report Problems.
            <br />
            <span>Build Better Communities.</span>
          </h1>

          <p>
            Help make your community safer and better.
            Report public problems, track their progress,
            and become part of the solution.
          </p>

          <div className="hero-buttons">
            <Link to="/report" className="primary-btn">
              Report a Problem <ArrowRight size={18} />
            </Link>

            <Link to="/issues" className="secondary-btn">
              Explore Issues
            </Link>
          </div>
        </div>
      </section>

      <section className="stats-section">
        <div className="stat-card">
          <FileText size={30} />
          <h2>{stats.totalIssues}</h2>
          <p>Total Reports</p>
        </div>

        <div className="stat-card">
          <Clock size={30} />
          <h2>{stats.pendingIssues}</h2>
          <p>Pending Issues</p>
        </div>

        <div className="stat-card">
          <CheckCircle size={30} />
          <h2>{stats.resolvedIssues}</h2>
          <p>Resolved Issues</p>
        </div>

        <div className="stat-card">
          <Users size={30} />
          <h2>{stats.totalCitizens}</h2>
          <p>Community Members</p>
        </div>
      </section>

      <section className="recent-issues">
        <div className="section-heading">
          <div>
            <span>COMMUNITY REPORTS</span>
            <h2>Recent Public Issues</h2>
            <p>See the latest problems reported by citizens.</p>
          </div>

          <Link to="/issues" className="view-all">
            View All <ArrowRight size={17} />
          </Link>
        </div>

        {loading ? (
          <p>Loading recent issues...</p>
        ) : recentIssues.length > 0 ? (
          <div className="issues-grid">
            {recentIssues.map((issue) => (
              <IssueCard key={issue.id} issue={issue} />
            ))}
          </div>
        ) : (
          <p className="no-results">No issues reported yet. Be the first to report a problem!</p>
        )}
      </section>

      <section className="cta-section">
        <h2>See a problem in your community?</h2>
        <p>Don't wait. Report it and help make a difference.</p>
        <Link to="/report" className="primary-btn">
          Submit a Report <ArrowRight size={18} />
        </Link>
      </section>

    </div>
  );
}

export default Home;