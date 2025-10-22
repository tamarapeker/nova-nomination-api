import { Nomination } from "../../domain/entities/Nomination";
import { MemberRepository } from "../../domain/repositories/MemberRepository";
import { NominationRepository } from "../../domain/repositories/NominationRepository";
import { NotificationService } from "../../domain/services/NotificationService";
import { NominationStatus } from "../../domain/types/NominationStatus";
import { CreateNominaationDto } from "../dtos/CreateNomination.dto";
import { ConflictError } from "../errors/ConflictError";
import { NotFoundError } from "../errors/NotFoundError";

export class CreateNomination {
  constructor(
    private readonly nominationRepository: NominationRepository,
    private readonly memberRepository: MemberRepository,
    private readonly notificationService: NotificationService
  ) {}

  public async execute(
    data: CreateNominaationDto,
    referrerId: string
  ): Promise<void> {
    const referrer = await this.memberRepository.findById(referrerId);
    if (!referrer) throw new NotFoundError("Referrer not found");

    const existingMember = await this.memberRepository.findByEmail(data.email);
    if (existingMember)
      throw new ConflictError("Membership already exists for this email");

    const nomination = Nomination.create({
      email: data.email,
      reason: data.reason,
      scoreCommunity: data.scoreCommunity,
      scoreTalent: data.scoreTalent,
      referrerId: referrer.id,
    });
    await this.nominationRepository.save(nomination);

    if (nomination.status === NominationStatus.REJECTED) {
      await this.notificationService.sendRejectionEmail(
        referrer.email,
        nomination.email
      );
    }
  }
}
