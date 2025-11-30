import { UserNotFoundError, TodoNotFoundError, ConflictError, ValidateError } from "../../error/errors";
import { Request, Response, NextFunction } from "express";

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof UserNotFoundError) {
    return res.status(404).json({ message: err.message });
  }

  if (err instanceof TodoNotFoundError) {
    return res.status(404).json({ message: err.message });
  }

  if (err instanceof ConflictError) {
    return res.status(409).json({ message: err.message });
  }

  if (err instanceof ValidateError) {
    return res.status(400).json({ message: err.message });
  }

  console.error(err);

  return res.status(500).json({ message: "Internal server error" });
}
