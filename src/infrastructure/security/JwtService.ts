import jwt, { SignOptions, Secret } from "jsonwebtoken";
import { config } from "dotenv";

config();

export interface JwtPayload {
  id: string;
  email: string;
  role: string;
}

export class JwtService {
  private readonly secret: Secret;
  private readonly expiresIn: SignOptions["expiresIn"];

  constructor() {
    const s = process.env.JWT_SECRET;
    if (!s) throw new Error("JWT_SECRET is not defined in .env");
    this.secret = s as Secret;

    this.expiresIn =
      (process.env.JWT_EXPIRES_IN as SignOptions["expiresIn"]) ?? "1d";
  }

  public generateToken(payload: JwtPayload): string {
    return jwt.sign(payload, this.secret!, {
      expiresIn: this.expiresIn,
    });
  }

  public verifyToken(token: string): JwtPayload | null {
    try {
      const payload = jwt.verify(token, this.secret!) as JwtPayload;
      return payload;
    } catch (error) {
      return null;
    }
  }
}
