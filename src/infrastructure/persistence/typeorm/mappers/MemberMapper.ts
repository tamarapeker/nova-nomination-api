import { Member } from "../../../../domain/entities/Member";
import { MemberEntity } from "../entities/Member.entity";

export class MemberMapper {
  public static toDomain(entity: MemberEntity): Member {
    return new Member({
      id: entity.id,
      email: entity.email,
      role: entity.role,
      name: entity.name,
    });
  }

  public static toPersistence(domain: Member): MemberEntity {
    const entity = new MemberEntity();

    entity.id = domain.id;
    entity.email = domain.email;
    entity.role = domain.role;
    entity.name = domain.name;

    return entity;
  }
}
