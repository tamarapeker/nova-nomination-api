import { ListNominations } from "./ListNominations";
import { NominationRepository } from "../../domain/repositories/NominationRepository";
import { Nomination } from "../../domain/entities/Nomination";
import { Member } from "../../domain/entities/Member";
import { NominationStatus } from "../../domain/types/NominationStatus";
import { MemberRole } from "../../domain/types/MemberRole";
import { NominationDto } from "../dtos/Nomination.dto";

const mockNominationRepository: NominationRepository = {
  findAllNotRejected: jest.fn(),
  save: jest.fn(),
  findById: jest.fn(),
};

const fakeReferrer = new Member({
  id: crypto.randomUUID(),
  email: "referrer@test.com",
  name: "Test Referrer",
  role: MemberRole.MEMBER,
});

const mockNominations: Nomination[] = [
  new Nomination({
    id: crypto.randomUUID(),
    email: "candidato1@test.com",
    reason: "Reason 1",
    scoreCommunity: 9,
    scoreTalent: 9,
    status: NominationStatus.PENDING,
    referrerId: fakeReferrer.id,
    referrer: fakeReferrer,
    createdAt: new Date(),
  }),
  new Nomination({
    id: crypto.randomUUID(),
    email: "candidato2@test.com",
    reason: "Reason 2",
    scoreCommunity: 10,
    scoreTalent: 10,
    status: NominationStatus.APPROVED,
    referrerId: fakeReferrer.id,
    referrer: fakeReferrer,
    createdAt: new Date(),
  }),
];

const listNominations = new ListNominations(mockNominationRepository);

describe("ListNominations (Use Case)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("Must return an array of nominations", async () => {
    (
      mockNominationRepository.findAllNotRejected as jest.Mock
    ).mockResolvedValue(mockNominations);

    const result: NominationDto[] = await listNominations.execute();

    expect(mockNominationRepository.findAllNotRejected).toHaveBeenCalledTimes(
      1
    );
    expect(result).toHaveLength(2);
    expect(result[0].id).toBe(mockNominations[0].id);
    expect(result[0].email).toBe("candidato1@test.com");
    expect(result[0].status).toBe(NominationStatus.PENDING);
    expect(result[0].referrer).toBeDefined();
    expect(result[0].referrer?.id).toBe(fakeReferrer.id);
    expect(result[0].referrer?.email).toBe("referrer@test.com");
    expect(result[1].id).toBe(mockNominations[1].id);
    expect(result[1].status).toBe(NominationStatus.APPROVED);
  });

  it("Must return an empty array if there are no nominations", async () => {
    (
      mockNominationRepository.findAllNotRejected as jest.Mock
    ).mockResolvedValue([]);

    const result = await listNominations.execute();

    expect(mockNominationRepository.findAllNotRejected).toHaveBeenCalledTimes(
      1
    );
    expect(result).toHaveLength(0);
    expect(result).toEqual([]);
  });
});
