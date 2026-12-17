import {
  CheckCircle,
  ClipboardList,
  Clock,
  FileText,
  MapPin,
  Upload
} from "lucide-react";
import { useEffect, useState } from "react";

import MapView from "../components/MapView";
import { apiRequest, getStoredUser, uploadWithProgress } from "../utils/api";
import { compressImage, validateImageFile } from "../utils/imageCompression";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=800";

function AuthorityDashboard() {
  const user = getStoredUser();
  const [complaints, setComplaints] = useState([]);
  const [notesDraft, setNotesDraft] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [uploadingKey, setUploadingKey] = useState("");

  useEffect(() => {
    async function loadDepartmentComplaints() {
      setLoading(true);
      setError("");
      try {
        const response = await apiRequest("/complaints/department/list");
        const list = response.data?.complaints || [];
        setComplaints(list);

        const initialNotes = {};
        list.forEach((item) => {
          initialNotes[item.id] = item.investigationNotes || "";
        });
        setNotesDraft(initialNotes);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadDepartmentComplaints();
  }, []);

  const assignedComplaints = complaints.filter((complaint) =>
    ["Assigned", "In Progress"].includes(complaint.status)
  );

  const resolved = complaints.filter(
    (complaint) => complaint.status === "Resolved"
  ).length;

  const mapMarkers = assignedComplaints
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

  async function updateComplaint(id, changes) {
    try {
      const response = await apiRequest(`/complaints/${id}/authority`, {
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

  async function handleImageUpload(e, id, imageType) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      alert(validationError);
      return;
    }

    setUploadingKey(`${id}-${imageType}`);
    try {
      const compressed = await compressImage(file);
      const formData = new FormData();
      formData.append("imageType", imageType);
      formData.append("image", compressed);

      const response = await uploadWithProgress(
        `/complaints/${id}/authority`,
        formData,
        null,
        "PATCH"
      );

      const updated = response.data?.complaint;
      if (updated) {
        setComplaints((prev) =>
          prev.map((item) => (item.id === id ? updated : item))
        );
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setUploadingKey("");
    }
  }

  return (
    <div className="page-container">

      <section className="page-heading">
        <span>AUTHORITY PANEL</span>
        <h1>Authority Dashboard</h1>
        <p>
          Manage assigned public complaints and update their progress.
        </p>
      </section>

      <div className="stats-section">

        <div className="stat-card">
          <FileText size={30} />
          <h2>{assignedComplaints.length}</h2>
          <p>Assigned Complaints</p>
        </div>

        <div className="stat-card">
          <Clock size={30} />
          <h2>
            {assignedComplaints.filter((item) => item.status === "Assigned").length}
          </h2>
          <p>Awaiting Work</p>
        </div>

        <div className="stat-card">
          <ClipboardList size={30} />
          <h2>
            {assignedComplaints.filter((item) => item.status === "In Progress").length}
          </h2>
          <p>In Progress</p>
        </div>

        <div className="stat-card">
          <CheckCircle size={30} />
          <h2>{resolved}</h2>
          <p>Resolved</p>
        </div>

      </div>

      {/* Department Complaint Map */}
      <section className="section-heading">
        <div>
          <span>LOCATION MONITORING</span>
          <h2>Assigned Complaint Locations</h2>
          <p>
            View the locations of complaints assigned to your department.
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
          Showing {mapMarkers.length} assigned complaint location(s).
        </p>

        {mapMarkers.length === 0 && (
          <p>No assigned complaint locations available yet.</p>
        )}

      </div>

      <div className="section-heading">
        <div>
          <span>DEPARTMENT WORKSPACE</span>
          <h2>Assigned Complaints</h2>
          <p>
            Department: {user?.department || "Not assigned"}
          </p>
        </div>
      </div>

      {error && (
        <p style={{ color: "#dc2626", marginBottom: "12px", fontWeight: 500 }}>
          {error}
        </p>
      )}

      {loading ? (
        <p>Loading assigned complaints...</p>
      ) : assignedComplaints.length > 0 ? (

        <div className="issues-grid">

          {assignedComplaints.map((complaint) => (

            <div className="issue-card" key={complaint.id}>

              <img
                src={complaint.image || FALLBACK_IMAGE}
                alt={complaint.title}
                className="issue-image"
              />

              <div className="issue-content">

                <span className="category-tag">
                  {complaint.category}
                </span>

                <h3>{complaint.title}</h3>

                <p>
                  <MapPin size={15} />
                  {complaint.location}
                </p>

                <p>{complaint.description}</p>

                <p>
                  <strong>Priority:</strong> {complaint.priority}
                </p>

                <div className="form-group">
                  <label>Update Progress</label>

                  <select
                    value={complaint.status}
                    onChange={(e) =>
                      updateComplaint(complaint.id, {
                        status: e.target.value
                      })
                    }
                  >
                    <option value="Assigned">Assigned</option>
                    <option value="In Progress">In Progress</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>
                    <Upload size={16} /> Before Photograph
                  </label>

                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    disabled={uploadingKey === `${complaint.id}-beforeImage`}
                    onChange={(e) =>
                      handleImageUpload(e, complaint.id, "beforeImage")
                    }
                  />

                  {uploadingKey === `${complaint.id}-beforeImage` && (
                    <p>Uploading before photo...</p>
                  )}

                  {complaint.beforeImage && (
                    <img
                      src={complaint.beforeImage}
                      alt="Before work"
                      className="image-preview"
                    />
                  )}
                </div>

                <div className="form-group">
                  <label>
                    <Upload size={16} /> After Photograph
                  </label>

                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    disabled={uploadingKey === `${complaint.id}-afterImage`}
                    onChange={(e) =>
                      handleImageUpload(e, complaint.id, "afterImage")
                    }
                  />

                  {uploadingKey === `${complaint.id}-afterImage` && (
                    <p>Uploading after photo...</p>
                  )}

                  {complaint.afterImage && (
                    <img
                      src={complaint.afterImage}
                      alt="After work"
                      className="image-preview"
                    />
                  )}
                </div>

                <div className="form-group">
                  <label>Investigation Notes</label>

                  <textarea
                    rows="3"
                    placeholder="Write investigation or work notes..."
                    value={notesDraft[complaint.id] ?? ""}
                    onChange={(e) =>
                      setNotesDraft((prev) => ({
                        ...prev,
                        [complaint.id]: e.target.value
                      }))
                    }
                  />

                  <button
                    type="button"
                    className="secondary-btn"
                    style={{ marginTop: "8px", padding: "6px 12px", fontSize: "0.85rem" }}
                    onClick={() =>
                      updateComplaint(complaint.id, {
                        investigationNotes: notesDraft[complaint.id] ?? ""
                      })
                    }
                  >
                    Save Notes
                  </button>
                </div>

                <button
                  className="approve-btn"
                  disabled={
                    !complaint.afterImage ||
                    complaint.status !== "In Progress"
                  }
                  onClick={() =>
                    updateComplaint(complaint.id, {
                      status: "Resolved",
                      investigationNotes: notesDraft[complaint.id] ?? ""
                    })
                  }
                >
                  <CheckCircle size={16} /> Mark as Resolved
                </button>

              </div>

            </div>

          ))}

        </div>

      ) : (

        <div className="feature-card">
          <ClipboardList size={40} />
          <h3>No assigned complaints</h3>
          <p>
            There are currently no active complaints assigned to your department.
          </p>
        </div>

      )}

    </div>
  );
}

export default AuthorityDashboard;