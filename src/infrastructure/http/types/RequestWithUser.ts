import { Request } from "express";
import { JwtPayload } from "../../security/JwtService";

export interface RequestWithUser extends Request {
  user?: JwtPayload;
}
