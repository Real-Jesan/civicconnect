import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { ApiError, sendSuccess } from "../utils/apiResponse.js";

const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
};

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  department: user.department || "",
  phone: user.phone || "",
  address: user.address || "",
  isActive: user.isActive,
  createdAt: user.createdAt,
});

export const register = async (req, res, next) => {
  const { name, email, password, role } = req.body;

  if (role && role !== "Citizen") {
    return next(
      new ApiError(403, "Admin and Authority accounts must be created by an Admin.")
    );
  }

  const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
  if (existingUser) {
    return next(new ApiError(409, "This email is already registered."));
  }

  const user = await User.create({
    name,
    email,
    password,
    role: "Citizen",
  });

  const token = generateToken(user);

  return sendSuccess(res, 201, "Citizen registration successful!", {
    token,
    user: sanitizeUser(user),
  });
};

export const login = async (req, res, next) => {
  const { email, password, role } = req.body;

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");

  if (!user) {
    return next(new ApiError(401, "Invalid email, password, or selected role."));
  }

  if (!user.isActive) {
    return next(new ApiError(403, "Your account is deactivated. Please contact an Admin."));
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    return next(new ApiError(401, "Invalid email, password, or selected role."));
  }

  if (role && user.role !== role) {
    return next(new ApiError(401, "Invalid email, password, or selected role."));
  }

  const token = generateToken(user);

  return sendSuccess(res, 200, "Login successful!", {
    token,
    user: sanitizeUser(user),
  });
};

export const logout = async (req, res) => {
  return sendSuccess(res, 200, "Logged out successfully.");
};

export const getMe = async (req, res) => {
  return sendSuccess(res, 200, "User profile fetched.", {
    user: sanitizeUser(req.user),
  });
};

export const updateMe = async (req, res, next) => {
  const { name, phone, address } = req.body;

  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    {
      ...(name !== undefined ? { name } : {}),
      ...(phone !== undefined ? { phone } : {}),
      ...(address !== undefined ? { address } : {}),
    },
    { new: true, runValidators: true }
  ).select("-password");

  if (!updatedUser) {
    return next(new ApiError(404, "User not found."));
  }

  return sendSuccess(res, 200, "Profile updated successfully.", {
    user: sanitizeUser(updatedUser),
  });
};