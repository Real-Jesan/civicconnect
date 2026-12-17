import { Filter, Search } from "lucide-react";
import { useEffect, useState } from "react";

import IssueCard from "../components/IssueCard";
import { apiRequest } from "../utils/api";

function AllIssues() {
  const [issues, setIssues] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const categories = [
    "All",
    "Road Damage",
    "Waste Management",
    "Electricity",
    "Drainage",
    "Water Supply",
    "Public Safety",
    "Other"
  ];

  useEffect(() => {
    async function fetchIssues() {
      setLoading(true);
      setError("");
      try {
        const response = await apiRequest("/complaints");
        setIssues(response.data?.complaints || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchIssues();
  }, []);

  const filteredIssues = issues.filter((issue) => {
    const matchesSearch =
      issue.title.toLowerCase().includes(search.toLowerCase()) ||
      issue.location.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || issue.category === category;

    const matchesStatus =
      status === "All" || issue.status === status;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <div className="page-container">

      <section className="page-heading">
        <span>COMMUNITY REPORTS</span>
        <h1>All Public Issues</h1>
        <p>Explore problems reported by citizens in the community.</p>
      </section>

      <section className="filter-section">

        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search by issue or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <Filter size={18} />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Assigned">Assigned</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

      </section>

      {error && (
        <p style={{ color: "#dc2626", marginBottom: "12px", fontWeight: 500 }}>
          {error}
        </p>
      )}

      <div className="results-info">
        <p>{loading ? "Loading issues..." : `${filteredIssues.length} issues found`}</p>
      </div>

      <div className="issues-grid">
        {!loading && filteredIssues.length > 0 ? (
          filteredIssues.map((issue) => (
            <IssueCard key={issue.id} issue={issue} />
          ))
        ) : !loading ? (
          <p className="no-results">
            No issues found. Try another search.
          </p>
        ) : null}
      </div>

    </div>
  );
}

export default AllIssues;