import "reflect-metadata";
import request from "supertest"; // El cliente HTTP para tests
import { Express } from "express";
import { createApp } from "../../src/app"; // Nuestra app factorizada
import AppDataSource from "../../src/infrastructure/persistence/dataSource";
import { JwtService } from "../../src/infrastructure/security/JwtService";
import { ADMIN_ID, MEMBER_ID } from "../setup-e2e"; // IDs de nuestro setup
import { NominationEntity } from "../../src/infrastructure/persistence/typeorm/entities/Nomination.entity";
import { NominationStatus } from "../../src/domain/types/NominationStatus";

describe("Nominations API (E2E)", () => {
  let app: Express;
  let jwtService: JwtService;
  let adminToken: string;
  let memberToken: string;
  let nominationRepo: any;

  beforeAll(async () => {
    app = await createApp();
    jwtService = new JwtService();
    nominationRepo = AppDataSource.getRepository(NominationEntity);

    adminToken =
      "Bearer " +
      jwtService.generateToken({
        id: ADMIN_ID,
        email: "admin-e2e@nova.com",
        role: "admin",
      });

    memberToken =
      "Bearer " +
      jwtService.generateToken({
        id: MEMBER_ID,
        email: "member-e2e@novatest.com",
        role: "member",
      });
  });

  describe("POST /api/nominations (Create)", () => {
    it("Must return 401 Unauthorized if the token is missing", async () => {
      await request(app).post("/api/nominations").send({}).expect(401);
    });

    it("Must return 400 Bad Request if DTO validation fails", async () => {
      const badDto = {
        email: "invalid-email",
        reason: "short reason",
        scoreCommunity: 8,
        scoreTalent: 11,
      };

      await request(app)
        .post("/api/nominations")
        .set("Authorization", memberToken)
        .send(badDto)
        .expect(400);
    });

    it("Must return 409 Conflict if the referred email has already a membership", async () => {
      const dto = {
        email: "admin-e2e@novatest.com",
        reason: "This is the test reason",
        scoreCommunity: 9,
        scoreTalent: 9,
      };

      await request(app)
        .post("/api/nominations")
        .set("Authorization", memberToken)
        .send(dto)
        .expect(409)
        .then((res) => {
          expect(res.body.message).toContain("Membership already exists");
        });
    });

    it('Must create new nomination "pending" (201) for a valid request', async () => {
      const dto = {
        email: "new-candidate@test.com",
        reason: "This should be a valid reason for nomination",
        scoreCommunity: 10,
        scoreTalent: 10,
      };

      await request(app)
        .post("/api/nominations")
        .set("Authorization", memberToken)
        .send(dto)
        .expect(201);

      const nomination = await nominationRepo.findOneBy({ email: dto.email });
      expect(nomination).toBeDefined();
      expect(nomination.status).toBe(NominationStatus.PENDING);
      expect(nomination.referrerId).toBe(MEMBER_ID);
    });

    it('Must create new nomination "rejected" (201) if the talent score is less than 8', async () => {
      const dto = {
        email: "rejected-candidate@test.com",
        reason: "This candidate is not good enough",
        scoreCommunity: 5,
        scoreTalent: 6,
      };

      await request(app)
        .post("/api/nominations")
        .set("Authorization", memberToken)
        .send(dto)
        .expect(201);

      const nomination = await nominationRepo.findOneBy({ email: dto.email });
      expect(nomination).toBeDefined();
      expect(nomination.status).toBe(NominationStatus.REJECTED);
    });
  });

  describe("GET /api/nominations (List)", () => {
    it("Must return 403 Forbidden if the user is not an Admin", async () => {
      await request(app)
        .get("/api/nominations")
        .set("Authorization", memberToken)
        .expect(403);
    });

    it("Must return 200 and an array of nominations for an Admin", async () => {
      await nominationRepo.save([
        nominationRepo.create({
          email: "n1@test.com",
          reason: "r1",
          scoreCommunity: 9,
          scoreTalent: 9,
          status: NominationStatus.PENDING,
          referrerId: MEMBER_ID,
          createdAt: new Date("2025-01-02"),
        }),
        nominationRepo.create({
          email: "n2@test.com",
          reason: "r2",
          scoreCommunity: 5,
          scoreTalent: 5,
          status: NominationStatus.REJECTED,
          referrerId: MEMBER_ID,
          createdAt: new Date("2025-01-01"),
        }),
        nominationRepo.create({
          email: "n3@test.com",
          reason: "r3",
          scoreCommunity: 10,
          scoreTalent: 10,
          status: NominationStatus.PENDING,
          referrerId: MEMBER_ID,
          createdAt: new Date("2025-01-03"),
        }),
      ]);

      const res = await request(app)
        .get("/api/nominations")
        .set("Authorization", adminToken)
        .expect(200);

      expect(res.body).toBeInstanceOf(Array);
      expect(res.body).toHaveLength(2);

      const receivedEmails = res.body.map((n: any) => n.email);
      const expectedEmails = ["n1@test.com", "n3@test.com"];
      expect(receivedEmails).toEqual(expect.arrayContaining(expectedEmails));
      expect(receivedEmails).toHaveLength(expectedEmails.length);
      expect(res.body[0].referrer).toBeDefined();
      expect(res.body[0].referrer.email).toBe("member-e2e@novatest.com");
    });
  });
});
