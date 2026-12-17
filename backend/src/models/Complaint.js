import mongoose from "mongoose";
import { DEPARTMENTS } from "./User.js";

export const COMPLAINT_CATEGORIES = [
  "Road Damage",
  "Waste Management",
  "Electricity",
  "Drainage",
  "Water Supply",
  "Public Safety",
  "Other",
];

export const COMPLAINT_STATUSES = [
  "Pending",
  "Approved",
  "Assigned",
  "In Progress",
  "Resolved",
  "Rejected",
];

export const COMPLAINT_PRIORITIES = ["Low", "Medium", "High"];

const mediaSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      default: "",
    },
    publicId: {
      type: String,
      default: "",
    },
  },
  { _id: false }
);

const complaintSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Problem title is required"],
      trim: true,
      minlength: [3, "Title must be at least 3 characters"],
      maxlength: [150, "Title cannot exceed 150 characters"],
    },
    category: {
      type: String,
      required: [true, "Problem category is required"],
      enum: COMPLAINT_CATEGORIES,
    },
    location: {
      type: String,
      required: [true, "Problem address is required"],
      trim: true,
      maxlength: [250, "Location cannot exceed 250 characters"],
    },
    description: {
      type: String,
      required: [true, "Problem description is required"],
      trim: true,
      minlength: [10, "Description must be at least 10 characters"],
      maxlength: [2000, "Description cannot exceed 2000 characters"],
    },
    priority: {
      type: String,
      enum: COMPLAINT_PRIORITIES,
      default: "Medium",
    },
    status: {
      type: String,
      enum: COMPLAINT_STATUSES,
      default: "Pending",
    },
    latitude: {
      type: Number,
      required: [true, "Map latitude is required"],
      min: [-90, "Invalid latitude"],
      max: [90, "Invalid latitude"],
    },
    longitude: {
      type: Number,
      required: [true, "Map longitude is required"],
      min: [-180, "Invalid longitude"],
      max: [180, "Invalid longitude"],
    },
    images: {
      type: [mediaSchema],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 5,
        message: "A maximum of 5 images is allowed per complaint",
      },
    },
    citizen: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Citizen reference is required"],
    },
    assignedAuthority: {
      type: String,
      enum: DEPARTMENTS,
      default: "",
    },
    beforeImage: {
      type: mediaSchema,
      default: () => ({ url: "", publicId: "" }),
    },
    afterImage: {
      type: mediaSchema,
      default: () => ({ url: "", publicId: "" }),
    },
    investigationNotes: {
      type: String,
      trim: true,
      default: "",
      maxlength: [2000, "Investigation notes cannot exceed 2000 characters"],
    },
  },
  {
    timestamps: true,
  }
);

complaintSchema.index({ status: 1, category: 1 });
complaintSchema.index({ citizen: 1, createdAt: -1 });
complaintSchema.index({ assignedAuthority: 1, status: 1 });
complaintSchema.index({ createdAt: -1 });

const Complaint = mongoose.model("Complaint", complaintSchema);

export default Complaint;