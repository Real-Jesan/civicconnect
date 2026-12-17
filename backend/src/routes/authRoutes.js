import express from "express";
import rateLimit from "express-rate-limit";
import { body } from "express-validator";
import { getMe, login, logout, register, updateMe } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateMiddleware.js";

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login or registration attempts. Please try again in 15 minutes.",
  },
});

router.post(
  "/register",
  authLimiter,
  [
    body("name").trim().isLength({ min: 2, max: 80 }).withMessage("Name must be 2 to 80 characters."),
    body("email").isEmail().withMessage("Please enter a valid email address.").normalizeEmail(),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters long."),
  ],
  validateRequest,
  register
);

router.post(
  "/login",
  authLimiter,
  [
    body("email").isEmail().withMessage("Please enter a valid email address.").normalizeEmail(),
    body("password").notEmpty().withMessage("Password is required."),
  ],
  validateRequest,
  login
);

router.post("/logout", protect, logout);
router.get("/me", protect, getMe);

router.patch(
  "/me",
  protect,
  [
    body("name")
      .optional()
      .trim()
      .isLength({ min: 2, max: 80 })
      .withMessage("Name must be 2 to 80 characters."),
    body("phone").optional().trim().isLength({ max: 30 }).withMessage("Phone is too long."),
    body("address").optional().trim().isLength({ max: 200 }).withMessage("Address is too long."),
  ],
  validateRequest,
  updateMe
);

export default router;