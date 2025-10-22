import { CreateNomination } from "./CreateNomination";
import { CreateNominaationDto } from "../dtos/CreateNomination.dto";
import { NominationRepository } from "../../domain/repositories/NominationRepository";
import { MemberRepository } from "../../domain/repositories/MemberRepository";
import { NotificationService } from "../../domain/services/NotificationService";
import { Member } from "../../domain/entities/Member";
import { NominationStatus } from "../../domain/types/NominationStatus";
import { MemberRole } from "../../domain/types/MemberRole";
import { ConflictError } from "../errors/ConflictError";

const mockNominationRepository: NominationRepository = {
  save: jest.fn(),
  findAllNotRejected: jest.fn(),
  findById: jest.fn(),
};

const mockMemberRepository: MemberRepository = {
  findById: jest.fn(),
  findByEmail: jest.fn(),
};

const mockNotificationService: NotificationService = {
  sendRejectionEmail: jest.fn(),
};

const createNomination = new CreateNomination(
  mockNominationRepository,
  mockMemberRepository,
  mockNotificationService
);

describe("CreateNomination (Use Case)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("Rejects a nomination if the overall score is below 8", async () => {
    const inputDto: CreateNominaationDto = {
      email: "candidato@test.com",
      reason: "Es un gran programador",
      scoreCommunity: 10,
      scoreTalent: 7,
    };
    const referrerId = crypto.randomUUID();

    const fakeReferrer = new Member({
      id: referrerId,
      email: "referrer@test.com",
      role: MemberRole.MEMBER,
      name: "Referrer",
    });
    (mockMemberRepository.findById as jest.Mock).mockResolvedValue(
      fakeReferrer
    );

    (mockMemberRepository.findByEmail as jest.Mock).mockResolvedValue(null);

    await createNomination.execute(inputDto, referrerId);

    expect(mockNominationRepository.save).toHaveBeenCalledTimes(1);
    expect(mockNominationRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({
        status: NominationStatus.REJECTED,
      })
    );
    expect(mockNotificationService.sendRejectionEmail).toHaveBeenCalledTimes(1);
  });

  it("Get ConflictError if email already exists", async () => {
    const inputDto: CreateNominaationDto = {
      email: "email-existente@test.com",
      reason: "Is a great programmer",
      scoreCommunity: 9,
      scoreTalent: 9,
    };
    const referrerId = crypto.randomUUID();

    const fakeReferrer = new Member({
      id: referrerId,
      email: "ref@test.com",
      role: MemberRole.MEMBER,
    });
    (mockMemberRepository.findById as jest.Mock).mockResolvedValue(
      fakeReferrer
    );

    const fakeExistingMember = new Member({
      id: crypto.randomUUID(),
      email: "email-existente@test.com",
      role: MemberRole.MEMBER,
    });
    (mockMemberRepository.findByEmail as jest.Mock).mockResolvedValue(
      fakeExistingMember
    );

    await expect(
      createNomination.execute(inputDto, referrerId)
    ).rejects.toThrow(ConflictError);
    expect(mockNominationRepository.save).not.toHaveBeenCalled();
    expect(mockNotificationService.sendRejectionEmail).not.toHaveBeenCalled();
  });
});
