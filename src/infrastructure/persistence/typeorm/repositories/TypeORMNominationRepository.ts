import { DataSource, Not, Repository } from "typeorm";
import { NominationRepository } from "../../../../domain/repositories/NominationRepository";
import { NominationEntity } from "../entities/Nomination.entity";
import { Nomination } from "../../../../domain/entities/Nomination";
import { NominationMapper } from "../mappers/NominationMapper";
import { NominationStatus } from "../../../../domain/types/NominationStatus";

export class TypeORMNominationRepository implements NominationRepository {
  private readonly repository: Repository<NominationEntity>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(NominationEntity);
  }

  async save(member: NominationEntity): Promise<void> {
    await this.repository.save(member);
  }

  async findById(id: string): Promise<Nomination | null> {
    const nominationEntity = await this.repository.findOneBy({ id });
    if (!nominationEntity) return null;
    return NominationMapper.toDomain(nominationEntity);
  }

  async findAllNotRejected(): Promise<Nomination[]> {
    const nominationEntities = await this.repository.find({
      where: { status: Not(NominationStatus.REJECTED) },
      relations: ["referrer"],
    });
    return nominationEntities.map(NominationMapper.toDomain);
  }
}
