import "reflect-metadata";
import AppDataSource from "../infrastructure/persistence/dataSource";
import { MemberEntity } from "../infrastructure/persistence/typeorm/entities/Member.entity";
import { MemberRole } from "../domain/types/MemberRole";

async function seed() {
  console.log("Starting seed script...");

  try {
    await AppDataSource.initialize();
    console.log("Database connected for seeding.");
    const memberRepository = AppDataSource.getRepository(MemberEntity);

    const adminUser = memberRepository.create({
      id: "11111111-1111-1111-1111-111111111111",
      email: "admin@novatest.com",
      name: "Admin User",
      role: MemberRole.ADMIN,
    });

    const memberUser = memberRepository.create({
      id: "22222222-2222-2222-2222-222222222222",
      email: "member@novatest.com",
      name: "Member User",
      role: MemberRole.MEMBER,
    });

    await memberRepository.save([adminUser, memberUser]);

    console.log("Seed completaded successfully");
    console.log("---");
    console.log("Admin: admin@novatest.com");
    console.log("Member: member@novatest.com");
    console.log("---");
  } catch (error) {
    console.error("Error during seed:", error);
    process.exit(1);
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
      console.log("Database connection closed.");
    }
    process.exit(0);
  }
}

seed();
