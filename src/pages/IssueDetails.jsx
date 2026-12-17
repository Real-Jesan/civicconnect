import { ArrowLeft, CalendarDays, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { apiRequest } from "../utils/api";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=800";

function IssueDetails() {
  const { id } = useParams();
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchIssue() {
      setLoading(true);
      setError("");
      try {
        const response = await apiRequest(`/complaints/${id}`);
        setIssue(response.data?.complaint || null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchIssue();
  }, [id]);

  if (loading) {
    return (
      <div className="page-container">
        <p>Loading issue details...</p>
      </div>
    );
  }

  if (error || !issue) {
    return (
      <div className="page-container">
        <h2>Issue Not Found</h2>
        <p>{error || "This problem report does not exist."}</p>
        <Link to="/issues" className="primary-btn">
          Back to All Issues
        </Link>
      </div>
    );
  }

  const gallery =
    issue.images && issue.images.length > 0
      ? issue.images.map((img) => img.url)
      : [issue.image || FALLBACK_IMAGE];

  return (
    <div className="page-container">

      <Link to="/issues" className="back-link">
        <ArrowLeft size={18} /> Back to All Issues
      </Link>

      <div className="details-container">

        <div className="details-image">
          <img src={gallery[0]} alt={issue.title} />

          {gallery.length > 1 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "10px" }}>
              {gallery.slice(1).map((imgUrl, index) => (
                <img
                  key={index}
                  src={imgUrl}
                  alt={`${issue.title} ${index + 2}`}
                  style={{ width: "90px", height: "90px", objectFit: "cover", borderRadius: "8px" }}
                />
              ))}
            </div>
          )}
        </div>

        <div className="details-content">

          <span className="category-tag">
            {issue.category}
          </span>

          <h1>{issue.title}</h1>

          <p className="issue-description">
            {issue.description}
          </p>

          <div className="details-info">

            <p>
              <MapPin size={18} />
              <strong>Location:</strong> {issue.location}
            </p>

            <p>
              <CalendarDays size={18} />
              <strong>Reported Date:</strong> {issue.date}
            </p>

            <p>
              <strong>Status:</strong>
              <span className={`status ${issue.status.toLowerCase().replace(" ", "-")}`}>
                {issue.status}
              </span>
            </p>

            <p>
              <strong>Priority:</strong> {issue.priority}
            </p>

            {issue.assignedAuthority && (
              <p>
                <strong>Assigned Department:</strong> {issue.assignedAuthority}
              </p>
            )}

            {issue.investigationNotes && (
              <p>
                <strong>Investigation Notes:</strong> {issue.investigationNotes}
              </p>
            )}

          </div>

          {(issue.beforeImage || issue.afterImage) && (
            <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", marginTop: "16px" }}>
              {issue.beforeImage && (
                <div>
                  <p><strong>Before Work:</strong></p>
                  <img
                    src={issue.beforeImage}
                    alt="Before work"
                    className="image-preview"
                    style={{ maxWidth: "200px" }}
                  />
                </div>
              )}
              {issue.afterImage && (
                <div>
                  <p><strong>After Work:</strong></p>
                  <img
                    src={issue.afterImage}
                    alt="After work"
                    className="image-preview"
                    style={{ maxWidth: "200px" }}
                  />
                </div>
              )}
            </div>
          )}

        </div>

      </div>

    </div>
  );
}

export default IssueDetails;