import "reflect-metadata";
import AppDataSource from "../src/infrastructure/persistence/dataSource";
import { MemberEntity } from "../src/infrastructure/persistence/typeorm/entities/Member.entity";
import { NominationEntity } from "../src/infrastructure/persistence/typeorm/entities/Nomination.entity";
import { MemberRole } from "../src/domain/types/MemberRole";

export const ADMIN_ID = "11111111-1111-1111-1111-111111111111";
export const MEMBER_ID = "22222222-2222-2222-2222-222222222222";

let memberRepo: any;
let nominationRepo: any;

beforeAll(async () => {
  if (!AppDataSource.isInitialized) {
    await AppDataSource.initialize();
  }

  memberRepo = AppDataSource.getRepository(MemberEntity);
  nominationRepo = AppDataSource.getRepository(NominationEntity);
});

beforeEach(async () => {
  const nominationTableName = nominationRepo.metadata.tableName;
  const memberTableName = memberRepo.metadata.tableName;

  await AppDataSource.query(
    `TRUNCATE TABLE "${nominationTableName}", "${memberTableName}" RESTART IDENTITY CASCADE`
  );

  const adminUser = memberRepo.create({
    id: ADMIN_ID,
    email: "admin-e2e@novatest.com",
    name: "Admin E2E",
    role: MemberRole.ADMIN,
  });

  const memberUser = memberRepo.create({
    id: MEMBER_ID,
    email: "member-e2e@novatest.com",
    name: "Member E2E",
    role: MemberRole.MEMBER,
  });

  await memberRepo.save([adminUser, memberUser]);
});

afterAll(async () => {
  if (AppDataSource.isInitialized) {
    await AppDataSource.destroy();
  }
});
