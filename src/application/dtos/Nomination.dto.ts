type ReferrerDetailsDto = {
  id: string;
  email: string;
  name?: string;
};

export class NominationDto {
  id!: string;
  email!: string;
  reason!: string;
  scoreCommunity!: number;
  scoreTalent!: number;
  status!: string;
  createdAt!: Date;
  referrer?: ReferrerDetailsDto;
}
