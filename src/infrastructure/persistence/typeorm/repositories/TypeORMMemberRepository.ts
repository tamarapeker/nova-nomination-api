import { DataSource, Repository } from "typeorm";
import { MemberRepository } from "../../../../domain/repositories/MemberRepository";
import { MemberEntity } from "../entities/Member.entity";
import { Member } from "../../../../domain/entities/Member";
import { MemberMapper } from "../mappers/MemberMapper";

export class TypeORMMemberRepository implements MemberRepository {
  private readonly repository: Repository<MemberEntity>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(MemberEntity);
  }

  async save(member: MemberEntity): Promise<void> {
    await this.repository.save(member);
  }

  async findByEmail(email: string): Promise<Member | null> {
    const memberEntity = await this.repository.findOneBy({ email });
    if (!memberEntity) return null;
    return MemberMapper.toDomain(memberEntity);
  }

  async findAll(): Promise<Member[]> {
    const memberEntities = await this.repository.find();
    return memberEntities.map(MemberMapper.toDomain);
  }

  async findById(id: string): Promise<Member | null> {
    const memberEntity = await this.repository.findOneBy({ id });
    if (!memberEntity) return null;
    return MemberMapper.toDomain(memberEntity);
  }
}
