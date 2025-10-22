import { JwtService } from "../infrastructure/security/JwtService";
import { config } from "dotenv";

config();

const [, , id, email, role] = process.argv;

if (!id || !email || !role) {
  console.error("\n Error: Args missing.");
  console.log("Use: npm run get-token <id> <email> <role>");
  console.log(
    'Example: npm run get-token "un-uuid" "admin@novatest.com" "admin"\n'
  );
  process.exit(1);
}

try {
  const jwtService = new JwtService();
  const token = jwtService.generateToken({ id, email, role });

  console.log("\n--- 🔑 Dev Token ---");
  console.log(token);
  console.log("----------------------------------\n");
} catch (error) {
  console.error("Error generating token:", error);
}
