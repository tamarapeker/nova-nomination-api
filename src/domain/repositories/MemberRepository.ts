import { Member } from "../entities/Member";

export interface MemberRepository {
  findByEmail(email: string): Promise<Member | null>;
  findById(id: string): Promise<Member | null>;
}
