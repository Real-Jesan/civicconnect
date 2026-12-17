import Complaint, {
  COMPLAINT_CATEGORIES,
  COMPLAINT_PRIORITIES,
  COMPLAINT_STATUSES,
} from "../models/Complaint.js";
import User, { DEPARTMENTS } from "../models/User.js";
import {
  cleanupUploadedImages,
  deleteCloudinaryImage,
  uploadImageBuffer,
} from "../services/cloudinaryService.js";
import { ApiError, sendSuccess } from "../utils/apiResponse.js";

const formatComplaint = (doc) => {
  const obj = doc.toObject ? doc.toObject() : doc;
  const firstImage = obj.images && obj.images.length > 0 ? obj.images[0].url : "";

  return {
    id: obj._id,
    _id: obj._id,
    title: obj.title,
    category: obj.category,
    location: obj.location,
    description: obj.description,
    priority: obj.priority,
    status: obj.status,
    latitude: obj.latitude,
    longitude: obj.longitude,
    images: obj.images || [],
    image: firstImage,
    citizen: obj.citizen?._id || obj.citizen,
    citizenName: obj.citizen?.name || "Citizen",
    citizenEmail: obj.citizen?.email || "",
    assignedAuthority: obj.assignedAuthority || "",
    beforeImage: obj.beforeImage?.url || "",
    beforeImageData: obj.beforeImage || { url: "", publicId: "" },
    afterImage: obj.afterImage?.url || "",
    afterImageData: obj.afterImage || { url: "", publicId: "" },
    investigationNotes: obj.investigationNotes || "",
    date: obj.createdAt ? new Date(obj.createdAt).toISOString().split("T")[0] : "",
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
  };
};

export const getPublicStats = async (req, res) => {
  const [totalIssues, pendingIssues, resolvedIssues, totalCitizens] = await Promise.all([
    Complaint.countDocuments(),
    Complaint.countDocuments({ status: "Pending" }),
    Complaint.countDocuments({ status: "Resolved" }),
    User.countDocuments({ role: "Citizen" }),
  ]);

  return sendSuccess(res, 200, "Public statistics fetched.", {
    stats: {
      totalIssues,
      pendingIssues,
      resolvedIssues,
      totalCitizens,
    },
  });
};

export const getAllComplaints = async (req, res) => {
  const { search, category, status, priority } = req.query;
  const filter = {};

  if (category && category !== "All" && COMPLAINT_CATEGORIES.includes(category)) {
    filter.category = category;
  }

  if (status && status !== "All" && COMPLAINT_STATUSES.includes(status)) {
    filter.status = status;
  }

  if (priority && priority !== "All" && COMPLAINT_PRIORITIES.includes(priority)) {
    filter.priority = priority;
  }

  if (search && search.trim()) {
    const safeRegex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ title: safeRegex }, { location: safeRegex }, { description: safeRegex }];
  }

  const complaints = await Complaint.find(filter)
    .populate("citizen", "name email")
    .sort({ createdAt: -1 });

  return sendSuccess(res, 200, "Complaints retrieved successfully.", {
    complaints: complaints.map(formatComplaint),
  });
};

export const getComplaintById = async (req, res, next) => {
  const complaint = await Complaint.findById(req.params.id).populate("citizen", "name email");

  if (!complaint) {
    return next(new ApiError(404, "Complaint not found."));
  }

  return sendSuccess(res, 200, "Complaint details retrieved.", {
    complaint: formatComplaint(complaint),
  });
};

export const getMyComplaints = async (req, res) => {
  const complaints = await Complaint.find({ citizen: req.user._id })
    .populate("citizen", "name email")
    .sort({ createdAt: -1 });

  return sendSuccess(res, 200, "Your complaints retrieved.", {
    complaints: complaints.map(formatComplaint),
  });
};

export const getDepartmentComplaints = async (req, res, next) => {
  const department = req.user.department;
  if (!department) {
    return next(new ApiError(400, "Your Authority account does not have an assigned department."));
  }

  const complaints = await Complaint.find({
    assignedAuthority: department,
    status: { $in: ["Assigned", "In Progress", "Resolved"] },
  })
    .populate("citizen", "name email")
    .sort({ createdAt: -1 });

  return sendSuccess(res, 200, "Department complaints retrieved.", {
    complaints: complaints.map(formatComplaint),
  });
};

export const getAdminStats = async (req, res) => {
  const [total, pending, approved, assigned, inProgress, resolved, rejected, totalUsers] =
    await Promise.all([
      Complaint.countDocuments(),
      Complaint.countDocuments({ status: "Pending" }),
      Complaint.countDocuments({ status: "Approved" }),
      Complaint.countDocuments({ status: "Assigned" }),
      Complaint.countDocuments({ status: "In Progress" }),
      Complaint.countDocuments({ status: "Resolved" }),
      Complaint.countDocuments({ status: "Rejected" }),
      User.countDocuments(),
    ]);

  return sendSuccess(res, 200, "Admin statistics retrieved.", {
    stats: {
      total,
      pending,
      approved,
      assigned,
      inProgress,
      resolved,
      rejected,
      totalUsers,
    },
  });
};

export const createComplaint = async (req, res, next) => {
  const { title, category, location, description, priority, latitude, longitude } = req.body;
  const files = req.files || [];

  if (files.length > 5) {
    return next(new ApiError(400, "You can upload a maximum of 5 images per complaint."));
  }

  let uploadedImages = [];

  try {
    if (files.length > 0) {
      uploadedImages = await Promise.all(
        files.map((file) => uploadImageBuffer(file.buffer, "civicfix/complaints"))
      );
    }

    const complaint = await Complaint.create({
      title,
      category,
      location,
      description,
      priority: priority || "Medium",
      latitude: Number(latitude),
      longitude: Number(longitude),
      images: uploadedImages,
      citizen: req.user._id,
    });

    await complaint.populate("citizen", "name email");

    return sendSuccess(res, 201, "Your problem has been submitted successfully!", {
      complaint: formatComplaint(complaint),
    });
  } catch (error) {
    // Clean up any Cloudinary images if saving the complaint failed
    await cleanupUploadedImages(uploadedImages);
    return next(error);
  }
};

export const updateComplaintByAdmin = async (req, res, next) => {
  const { priority, assignedAuthority, status } = req.body;
  const complaint = await Complaint.findById(req.params.id);

  if (!complaint) {
    return next(new ApiError(404, "Complaint not found."));
  }

  if (priority !== undefined) {
    if (!COMPLAINT_PRIORITIES.includes(priority)) {
      return next(new ApiError(400, "Invalid priority value."));
    }
    complaint.priority = priority;
  }

  if (assignedAuthority !== undefined) {
    if (!DEPARTMENTS.includes(assignedAuthority)) {
      return next(new ApiError(400, "Invalid authority department."));
    }
    complaint.assignedAuthority = assignedAuthority;
    if (assignedAuthority && ["Pending", "Approved"].includes(complaint.status)) {
      complaint.status = "Assigned";
    }
  }

  if (status !== undefined) {
    if (!COMPLAINT_STATUSES.includes(status)) {
      return next(new ApiError(400, "Invalid status value."));
    }
    complaint.status = status;
    if (status === "Rejected") {
      complaint.assignedAuthority = "";
    }
  }

  await complaint.save();
  await complaint.populate("citizen", "name email");

  return sendSuccess(res, 200, "Complaint updated by Admin.", {
    complaint: formatComplaint(complaint),
  });
};

export const updateComplaintByAuthority = async (req, res, next) => {
  const { status, investigationNotes, imageType } = req.body;
  const complaint = await Complaint.findById(req.params.id);

  if (!complaint) {
    return next(new ApiError(404, "Complaint not found."));
  }

  if (complaint.assignedAuthority !== req.user.department) {
    return next(
      new ApiError(403, "Access denied. This complaint is not assigned to your department.")
    );
  }

  let newlyUploaded = null;

  try {
    if (req.file) {
      if (!["beforeImage", "afterImage"].includes(imageType)) {
        return next(new ApiError(400, "imageType must be 'beforeImage' or 'afterImage'."));
      }

      newlyUploaded = await uploadImageBuffer(req.file.buffer, "civicfix/work-proof");

      const previousPublicId = complaint[imageType]?.publicId;
      complaint[imageType] = newlyUploaded;

      if (previousPublicId) {
        await deleteCloudinaryImage(previousPublicId);
      }
    }

    if (investigationNotes !== undefined) {
      complaint.investigationNotes = investigationNotes;
    }

    if (status !== undefined) {
      if (!["Assigned", "In Progress", "Resolved"].includes(status)) {
        return next(
          new ApiError(400, "Authority can only set status to Assigned, In Progress, or Resolved.")
        );
      }

      if (status === "Resolved" && !complaint.afterImage?.url) {
        return next(
          new ApiError(400, "Please upload an After Photograph before marking as Resolved.")
        );
      }

      complaint.status = status;
    }

    await complaint.save();
    await complaint.populate("citizen", "name email");

    return sendSuccess(res, 200, "Complaint progress updated.", {
      complaint: formatComplaint(complaint),
    });
  } catch (error) {
    if (newlyUploaded?.publicId) {
      await deleteCloudinaryImage(newlyUploaded.publicId);
    }
    return next(error);
  }
};

export const deleteComplaint = async (req, res, next) => {
  const complaint = await Complaint.findById(req.params.id);

  if (!complaint) {
    return next(new ApiError(404, "Complaint not found."));
  }

  const isOwner = complaint.citizen.toString() === req.user._id.toString();
  const isAdmin = req.user.role === "Admin";

  if (!isAdmin && !isOwner) {
    return next(new ApiError(403, "You are not authorized to delete this complaint."));
  }

  if (!isAdmin && complaint.status !== "Pending") {
    return next(
      new ApiError(400, "Citizens can only delete complaints that are still Pending.")
    );
  }

  await cleanupUploadedImages([
    ...(complaint.images || []),
    complaint.beforeImage,
    complaint.afterImage,
  ]);

  await complaint.deleteOne();

  return sendSuccess(res, 200, "Complaint and associated images deleted successfully.");
};