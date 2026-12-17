import User, { DEPARTMENTS } from "../models/User.js";
import { ApiError, sendSuccess } from "../utils/apiResponse.js";

export const getAllUsers = async (req, res) => {
  const { role } = req.query;
  const filter = {};

  if (role && ["Citizen", "Admin", "Authority"].includes(role)) {
    filter.role = role;
  }

  const users = await User.find(filter).select("-password").sort({ createdAt: -1 });

  return sendSuccess(res, 200, "Users retrieved successfully.", { users });
};

export const createStaffUser = async (req, res, next) => {
  const { name, email, password, role, department } = req.body;

  if (!["Admin", "Authority"].includes(role)) {
    return next(new ApiError(400, "Role must be either Admin or Authority."));
  }

  if (role === "Authority" && (!department || !DEPARTMENTS.includes(department))) {
    return next(new ApiError(400, "A valid department is required for Authority accounts."));
  }

  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    return next(new ApiError(409, "A user with this email already exists."));
  }

  const user = await User.create({
    name,
    email,
    password,
    role,
    department: role === "Authority" ? department : "",
  });

  return sendSuccess(res, 201, `${role} account created successfully.`, {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      isActive: user.isActive,
    },
  });
};

export const updateUserStatus = async (req, res, next) => {
  const { id } = req.params;
  const { isActive } = req.body;

  if (typeof isActive !== "boolean") {
    return next(new ApiError(400, "isActive must be true or false."));
  }

  if (id === req.user._id.toString() && !isActive) {
    return next(new ApiError(400, "You cannot deactivate your own Admin account."));
  }

  const user = await User.findByIdAndUpdate(
    id,
    { isActive },
    { new: true, runValidators: true }
  ).select("-password");

  if (!user) {
    return next(new ApiError(404, "User not found."));
  }

  return sendSuccess(res, 200, "User status updated successfully.", { user });
};