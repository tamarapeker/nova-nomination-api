import { Nomination } from "../../../../domain/entities/Nomination";
import { NominationEntity } from "../entities/Nomination.entity";
import { MemberMapper } from "./MemberMapper";

export class NominationMapper {
  public static toDomain(entity: NominationEntity): Nomination {
    return new Nomination({
      id: entity.id,
      email: entity.email,
      reason: entity.reason,
      scoreCommunity: entity.scoreCommunity,
      scoreTalent: entity.scoreTalent,
      status: entity.status,
      createdAt: entity.createdAt,
      referrerId: entity.referrerId,
      referrer: entity.referrer
        ? MemberMapper.toDomain(entity.referrer)
        : undefined,
    });
  }

  public static toPersistence(domain: Nomination): NominationEntity {
    const entity = new NominationEntity();

    entity.id = domain.id;
    entity.email = domain.email;
    entity.reason = domain.reason;
    entity.scoreCommunity = domain.scoreCommunity;
    entity.scoreTalent = domain.scoreTalent;
    entity.status = domain.status;
    entity.referrerId = domain.referrerId;

    if (domain.referrer) {
      entity.referrer = MemberMapper.toPersistence(domain.referrer);
    }

    return entity;
  }
}
