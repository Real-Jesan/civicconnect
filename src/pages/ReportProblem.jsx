import { MapPin, Send, Trash2, Upload } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import MapView from "../components/MapView";
import { uploadWithProgress } from "../utils/api";
import {
  compressImage,
  MAX_COMPLAINT_IMAGES,
  validateImageFile
} from "../utils/imageCompression";

function ReportProblem() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    category: "",
    location: "",
    description: "",
    priority: "Medium"
  });

  const [selectedImages, setSelectedImages] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [compressing, setCompressing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    return () => {
      selectedImages.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, [selectedImages]);

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  }

  async function handleImage(e) {
    setError("");
    const incomingFiles = Array.from(e.target.files || []);
    e.target.value = "";

    if (incomingFiles.length === 0) return;

    if (selectedImages.length + incomingFiles.length > MAX_COMPLAINT_IMAGES) {
      setError(`You can upload a maximum of ${MAX_COMPLAINT_IMAGES} images per complaint.`);
      return;
    }

    for (const file of incomingFiles) {
      const validationError = validateImageFile(file);
      if (validationError) {
        setError(validationError);
        return;
      }
    }

    setCompressing(true);
    try {
      const processed = await Promise.all(
        incomingFiles.map(async (file) => {
          const compressedFile = await compressImage(file);
          return {
            id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
            file: compressedFile,
            previewUrl: URL.createObjectURL(compressedFile),
            name: compressedFile.name
          };
        })
      );

      setSelectedImages((prev) => [...prev, ...processed]);
    } catch {
      setError("Failed to process one of the selected images. Please try another image.");
    } finally {
      setCompressing(false);
    }
  }

  function removeImage(id) {
    setSelectedImages((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((item) => item.id !== id);
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!selectedLocation) {
      setError("Please pinpoint the problem location on the map!");
      return;
    }

    const payload = new FormData();
    payload.append("title", formData.title);
    payload.append("category", formData.category);
    payload.append("location", formData.location);
    payload.append("description", formData.description);
    payload.append("priority", formData.priority);
    payload.append("latitude", String(selectedLocation.lat));
    payload.append("longitude", String(selectedLocation.lng));

    selectedImages.forEach((item) => {
      payload.append("images", item.file);
    });

    setSubmitting(true);
    setUploadProgress(0);

    try {
      const response = await uploadWithProgress(
        "/complaints",
        payload,
        (percent) => setUploadProgress(percent),
        "POST"
      );

      setMessage(response.message || "Your problem has been submitted successfully!");
      setTimeout(() => {
        navigate("/citizen");
      }, 1200);
    } catch (err) {
      setError(err.message);
      setUploadProgress(0);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-container">

      <section className="page-heading">
        <span>MAKE YOUR VOICE HEARD</span>
        <h1>Report a Public Problem</h1>
        <p>
          Help improve your community by reporting
          problems that need attention.
        </p>
      </section>

      <form className="report-form" onSubmit={handleSubmit}>

        <div className="form-group">
          <label>Problem Title *</label>
          <input
            type="text"
            name="title"
            placeholder="Example: Large pothole on main road"
            value={formData.title}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Problem Category *</label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
          >
            <option value="">Select a category</option>
            <option value="Road Damage">Road Damage</option>
            <option value="Waste Management">Waste Management</option>
            <option value="Electricity">Electricity</option>
            <option value="Drainage">Drainage</option>
            <option value="Water Supply">Water Supply</option>
            <option value="Public Safety">Public Safety</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="form-group">
          <label>
            <MapPin size={16} /> Problem Address *
          </label>

          <input
            type="text"
            name="location"
            placeholder="Enter area, road or address"
            value={formData.location}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>
            <MapPin size={16} /> Pinpoint Problem Location *
          </label>

          <p>
            Click on the map to mark the exact location
            where the problem occurred.
          </p>

          <MapView
            selectedLocation={selectedLocation}
            onLocationSelect={setSelectedLocation}
          />

          {selectedLocation && (
            <p className="success-message">
              Location selected:
              <br />
              Latitude: {selectedLocation.lat.toFixed(6)}
              <br />
              Longitude: {selectedLocation.lng.toFixed(6)}
            </p>
          )}
        </div>

        <div className="form-group">
          <label>Problem Description *</label>

          <textarea
            name="description"
            placeholder="Describe the problem in detail..."
            value={formData.description}
            onChange={handleChange}
            rows="5"
            minLength="10"
            required
          />
        </div>

        <div className="form-group">
          <label>Priority Level</label>

          <select
            name="priority"
            value={formData.priority}
            onChange={handleChange}
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>

        <div className="form-group">
          <label>
            <Upload size={16} /> Upload Problem Images (Max 5: JPG, PNG, WEBP, up to 10 MB each)
          </label>

          <input
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            multiple
            onChange={handleImage}
            disabled={compressing || submitting || selectedImages.length >= MAX_COMPLAINT_IMAGES}
          />

          {compressing && <p>Compressing images...</p>}

          {selectedImages.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", marginTop: "12px" }}>
              {selectedImages.map((item) => (
                <div key={item.id} style={{ position: "relative" }}>
                  <img
                    src={item.previewUrl}
                    alt={item.name}
                    className="image-preview"
                    style={{ width: "120px", height: "120px", objectFit: "cover", marginTop: 0 }}
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(item.id)}
                    disabled={submitting}
                    title="Remove image"
                    style={{
                      position: "absolute",
                      top: "4px",
                      right: "4px",
                      background: "#dc2626",
                      color: "#fff",
                      border: "none",
                      borderRadius: "50%",
                      width: "26px",
                      height: "26px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer"
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {submitting && (
          <div style={{ marginBottom: "14px" }}>
            <p>Uploading complaint: {uploadProgress}%</p>
            <div style={{ width: "100%", height: "8px", background: "#e5e7eb", borderRadius: "4px" }}>
              <div
                style={{
                  width: `${uploadProgress}%`,
                  height: "100%",
                  background: "#2563eb",
                  borderRadius: "4px",
                  transition: "width 0.2s ease"
                }}
              />
            </div>
          </div>
        )}

        {error && (
          <p style={{ color: "#dc2626", marginBottom: "12px", fontWeight: 500 }}>
            {error}
          </p>
        )}

        {message && (
          <p className="success-message">{message}</p>
        )}

        <button type="submit" className="primary-btn" disabled={submitting || compressing}>
          {submitting ? "Submitting..." : "Submit Report"} <Send size={17} />
        </button>

      </form>
    </div>
  );
}

export default ReportProblem;