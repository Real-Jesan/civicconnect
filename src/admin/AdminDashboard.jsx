import {
  CheckCircle,
  Clock,
  FileText,
  MapPin,
  Trash2,
  XCircle
} from "lucide-react";
import { useEffect, useState } from "react";

import MapView from "../components/MapView";
import { apiRequest } from "../utils/api";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=800";

function AdminDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadComplaints() {
      setLoading(true);
      setError("");
      try {
        const response = await apiRequest("/complaints");
        setComplaints(response.data?.complaints || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadComplaints();
  }, []);

  async function updateComplaint(id, changes) {
    try {
      const response = await apiRequest(`/complaints/${id}/admin`, {
        method: "PATCH",
        body: JSON.stringify(changes)
      });

      const updated = response.data?.complaint;
      if (updated) {
        setComplaints((prev) =>
          prev.map((item) => (item.id === id ? updated : item))
        );
      }
    } catch (err) {
      alert(err.message);
    }
  }

  async function deleteComplaint(id) {
    if (!window.confirm("Delete this complaint and its uploaded images permanently?")) {
      return;
    }

    try {
      await apiRequest(`/complaints/${id}`, { method: "DELETE" });
      setComplaints((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      alert(err.message);
    }
  }

  const pending = complaints.filter((item) => item.status === "Pending").length;
  const resolved = complaints.filter((item) => item.status === "Resolved").length;
  const rejected = complaints.filter((item) => item.status === "Rejected").length;

  const mapMarkers = complaints
    .filter(
      (complaint) =>
        complaint.latitude !== undefined &&
        complaint.latitude !== null &&
        complaint.longitude !== undefined &&
        complaint.longitude !== null
    )
    .map((complaint) => ({
      id: complaint.id,
      lat: Number(complaint.latitude),
      lng: Number(complaint.longitude),
      title: complaint.title,
      location: complaint.location
    }))
    .filter(
      (marker) =>
        Number.isFinite(marker.lat) &&
        Number.isFinite(marker.lng)
    );

  return (
    <div className="page-container">

      <section className="page-heading">
        <span>ADMINISTRATION PANEL</span>
        <h1>Admin Dashboard</h1>
        <p>Review complaints and manage public problems.</p>
      </section>

      <div className="stats-section">

        <div className="stat-card">
          <FileText size={30} />
          <h2>{complaints.length}</h2>
          <p>Total Complaints</p>
        </div>

        <div className="stat-card">
          <Clock size={30} />
          <h2>{pending}</h2>
          <p>Pending Review</p>
        </div>

        <div className="stat-card">
          <CheckCircle size={30} />
          <h2>{resolved}</h2>
          <p>Resolved</p>
        </div>

        <div className="stat-card">
          <XCircle size={30} />
          <h2>{rejected}</h2>
          <p>Rejected</p>
        </div>

      </div>

      {/* Complaint Location Map */}
      <section className="section-heading">
        <div>
          <span>LOCATION MONITORING</span>
          <h2>All Reported Locations</h2>
          <p>
            View the locations of complaints submitted by citizens.
          </p>
        </div>
      </section>

      <div className="admin-map-section">

        <MapView
          markers={mapMarkers}
          interactive={false}
        />

        <p>
          <MapPin size={16} />
          Showing {mapMarkers.length} complaint location(s) on the map.
        </p>

        {mapMarkers.length === 0 && (
          <p>No complaint locations available yet.</p>
        )}

      </div>

      <div className="section-heading">
        <div>
          <span>COMPLAINT MANAGEMENT</span>
          <h2>All Complaints</h2>
          <p>Review, approve, reject and assign complaints.</p>
        </div>
      </div>

      {error && (
        <p style={{ color: "#dc2626", marginBottom: "12px", fontWeight: 500 }}>
          {error}
        </p>
      )}

      {loading ? (
        <p>Loading complaints...</p>
      ) : (
        <div className="admin-complaints">

          {complaints.map((complaint) => (

            <div className="admin-complaint-card" key={complaint.id}>

              <div className="admin-complaint-image">
                <img
                  src={complaint.image || FALLBACK_IMAGE}
                  alt={complaint.title}
                />
              </div>

              <div className="admin-complaint-content">

                <div className="issue-card-top">
                  <span className="category-tag">
                    {complaint.category}
                  </span>

                  <span className={`status ${complaint.status.toLowerCase().replace(" ", "-")}`}>
                    {complaint.status}
                  </span>
                </div>

                <h3>{complaint.title}</h3>

                <p>
                  <MapPin size={15} />
                  {complaint.location}
                </p>

                <p>{complaint.description}</p>

                <div className="form-group">
                  <label>Set Priority</label>

                  <select
                    value={complaint.priority || "Medium"}
                    onChange={(e) =>
                      updateComplaint(complaint.id, {
                        priority: e.target.value
                      })
                    }
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Assign to Authority</label>

                  <select
                    value={complaint.assignedAuthority || ""}
                    onChange={(e) =>
                      updateComplaint(complaint.id, {
                        assignedAuthority: e.target.value,
                        status: e.target.value ? "Assigned" : complaint.status
                      })
                    }
                  >
                    <option value="">Select Department</option>
                    <option value="Roads Department">Roads Department</option>
                    <option value="Waste Management Department">Waste Management Department</option>
                    <option value="Electricity Department">Electricity Department</option>
                    <option value="Drainage Department">Drainage Department</option>
                    <option value="Water Supply Department">Water Supply Department</option>
                    <option value="Public Works Department">Public Works Department</option>
                  </select>
                </div>

                <div className="admin-actions">

                  <button
                    className="approve-btn"
                    onClick={() =>
                      updateComplaint(complaint.id, {
                        status: complaint.assignedAuthority
                          ? "Assigned"
                          : "Approved"
                      })
                    }
                    disabled={
                      complaint.status === "Rejected" ||
                      complaint.status === "Resolved"
                    }
                  >
                    <CheckCircle size={16} /> Approve
                  </button>

                  <button
                    className="reject-btn"
                    onClick={() =>
                      updateComplaint(complaint.id, {
                        status: "Rejected",
                        assignedAuthority: ""
                      })
                    }
                    disabled={complaint.status === "Resolved"}
                  >
                    <XCircle size={16} /> Reject
                  </button>

                  <button
                    className="reject-btn"
                    onClick={() => deleteComplaint(complaint.id)}
                  >
                    <Trash2 size={16} /> Delete
                  </button>

                </div>

              </div>

            </div>

          ))}

          {complaints.length === 0 && (
            <p>No complaints available.</p>
          )}

        </div>
      )}

    </div>
  );
}

export default AdminDashboard;