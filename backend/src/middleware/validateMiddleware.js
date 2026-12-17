import { validationResult } from "express-validator";
import { ApiError } from "../utils/apiResponse.js";

export const validateRequest = (req, res, next) => {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    const errors = result.array().map((err) => err.msg);
    return next(new ApiError(400, errors[0], errors));
  }

  next();
};