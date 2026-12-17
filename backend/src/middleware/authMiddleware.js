import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { ApiError } from "../utils/apiResponse.js";

export const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new ApiError(401, "Not authorized. Please log in to continue."));
  }

  const token = authHeader.split(" ")[1];

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const user = await User.findById(decoded.id).select("-password");

  if (!user) {
    return next(new ApiError(401, "User belonging to this token no longer exists."));
  }

  if (!user.isActive) {
    return next(new ApiError(403, "Your account has been deactivated. Please contact an Admin."));
  }

  req.user = user;
  next();
};

export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(
        new ApiError(
          403,
          `Access denied. This action requires one of these roles: ${allowedRoles.join(", ")}.`
        )
      );
    }
    next();
  };
};