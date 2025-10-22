import { Nomination } from "../entities/Nomination";

export interface NominationRepository {
  save(nomination: Nomination): Promise<void>;
  findById(id: string): Promise<Nomination | null>;
  findAllNotRejected(): Promise<Nomination[]>;
}
