import express from "express";
import { body } from "express-validator";
import {
  createComplaint,
  deleteComplaint,
  getAdminStats,
  getAllComplaints,
  getComplaintById,
  getDepartmentComplaints,
  getMyComplaints,
  getPublicStats,
  updateComplaintByAdmin,
  updateComplaintByAuthority,
} from "../controllers/complaintController.js";
import { authorizeRoles, protect } from "../middleware/authMiddleware.js";
import { uploadComplaintImages, uploadSingleImage } from "../middleware/uploadMiddleware.js";
import { validateRequest } from "../middleware/validateMiddleware.js";
import { COMPLAINT_CATEGORIES, COMPLAINT_PRIORITIES } from "../models/Complaint.js";

const router = express.Router();

// Public routes
router.get("/stats/public", getPublicStats);
router.get("/", getAllComplaints);

// Protected role-specific routes (placed before /:id so they don't match as an ID)
router.get("/my/list", protect, authorizeRoles("Citizen"), getMyComplaints);
router.get("/department/list", protect, authorizeRoles("Authority"), getDepartmentComplaints);
router.get("/stats/admin", protect, authorizeRoles("Admin"), getAdminStats);

// Public single complaint details
router.get("/:id", getComplaintById);

// Citizen (or any logged-in user) submits a complaint with up to 5 images
router.post(
  "/",
  protect,
  uploadComplaintImages,
  [
    body("title")
      .trim()
      .isLength({ min: 3, max: 150 })
      .withMessage("Title must be 3 to 150 characters."),
    body("category")
      .isIn(COMPLAINT_CATEGORIES)
      .withMessage("Please select a valid problem category."),
    body("location")
      .trim()
      .isLength({ min: 2, max: 250 })
      .withMessage("Problem address is required."),
    body("description")
      .trim()
      .isLength({ min: 10, max: 2000 })
      .withMessage("Description must be at least 10 characters."),
    body("priority")
      .optional()
      .isIn(COMPLAINT_PRIORITIES)
      .withMessage("Invalid priority level."),
    body("latitude")
      .isFloat({ min: -90, max: 90 })
      .withMessage("Please select a valid location on the map."),
    body("longitude")
      .isFloat({ min: -180, max: 180 })
      .withMessage("Please select a valid location on the map."),
  ],
  validateRequest,
  createComplaint
);

// Admin updates priority, assignedAuthority, or approves/rejects
router.patch("/:id/admin", protect, authorizeRoles("Admin"), updateComplaintByAdmin);

// Authority updates progress, investigationNotes, or uploads beforeImage/afterImage
router.patch(
  "/:id/authority",
  protect,
  authorizeRoles("Authority"),
  uploadSingleImage,
  updateComplaintByAuthority
);

// Citizen (if Pending) or Admin deletes a complaint and its Cloudinary images
router.delete("/:id", protect, deleteComplaint);

export default router;