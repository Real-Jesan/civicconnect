import express from "express";
import { body } from "express-validator";
import {
  createStaffUser,
  getAllUsers,
  updateUserStatus,
} from "../controllers/userController.js";
import { authorizeRoles, protect } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateMiddleware.js";

const router = express.Router();

router.use(protect, authorizeRoles("Admin"));

router.get("/", getAllUsers);

router.post(
  "/staff",
  [
    body("name").trim().isLength({ min: 2, max: 80 }).withMessage("Name must be 2 to 80 characters."),
    body("email").isEmail().withMessage("Please enter a valid email address.").normalizeEmail(),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters long."),
    body("role")
      .isIn(["Admin", "Authority"])
      .withMessage("Role must be Admin or Authority."),
  ],
  validateRequest,
  createStaffUser
);

router.patch("/:id/status", updateUserStatus);

export default router;