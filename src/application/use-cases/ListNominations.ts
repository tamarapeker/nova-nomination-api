import { Nomination } from "../../domain/entities/Nomination";
import { NominationRepository } from "../../domain/repositories/NominationRepository";
import { NominationDto } from "../dtos/Nomination.dto";

export class ListNominations {
  constructor(private readonly nominationRepository: NominationRepository) {}

  public async execute(): Promise<NominationDto[]> {
    const nominations = await this.nominationRepository.findAllNotRejected();

    return nominations.map(this.toDto);
  }

  private toDto(nomination: Nomination): NominationDto {
    return {
      id: nomination.id,
      email: nomination.email,
      reason: nomination.reason,
      scoreCommunity: nomination.scoreCommunity,
      scoreTalent: nomination.scoreTalent,
      status: nomination.status,
      createdAt: nomination.createdAt,
      referrer: nomination.referrer
        ? {
            id: nomination.referrer.id,
            email: nomination.referrer.email,
            name: nomination.referrer.name,
          }
        : undefined,
    };
  }
}
