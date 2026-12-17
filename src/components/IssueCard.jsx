import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=800";

function IssueCard({ issue }) {
  return (
    <div className="issue-card">

      <img
        src={issue.image || FALLBACK_IMAGE}
        alt={issue.title}
        className="issue-image"
      />

      <div className="issue-content">

        <div className="issue-card-top">
          <span className="category-tag">
            {issue.category}
          </span>

          <span className={`status ${issue.status.toLowerCase().replace(" ", "-")}`}>
            {issue.status}
          </span>
        </div>

        <h3>{issue.title}</h3>

        <p className="issue-description">
          {issue.description}
        </p>

        <div className="issue-meta">
          <span><MapPin size={15} /> {issue.location}</span>
          <span><CalendarDays size={15} /> {issue.date}</span>
        </div>

        <Link to={`/issues/${issue.id}`} className="view-details">
          View Details <ArrowRight size={16} />
        </Link>

      </div>
    </div>
  );
}

export default IssueCard;