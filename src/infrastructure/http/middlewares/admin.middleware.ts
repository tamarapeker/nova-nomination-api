import { Response, NextFunction } from "express";
import { RequestWithUser } from "../types/RequestWithUser";
import { MemberRole } from "../../../domain/types/MemberRole";

export const isAdmin = (
  req: RequestWithUser,
  res: Response,
  next: NextFunction
) => {
  const user = req.user;

  if (!user || user.role !== MemberRole.ADMIN) {
    return res.status(403).json({ message: "Admin role is required" });
  }

  next();
};
