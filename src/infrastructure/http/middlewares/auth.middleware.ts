import { Response, NextFunction } from "express";
import { JwtService } from "../../security/JwtService";
import { RequestWithUser } from "../types/RequestWithUser";

const jwtService = new JwtService();

export const isAuthenticated = (
  req: RequestWithUser,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: "Missing token" });
  }

  const token = authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Invalid token" });
  }

  const payload = jwtService.verifyToken(token);

  if (!payload) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  req.user = payload;

  next();
};
