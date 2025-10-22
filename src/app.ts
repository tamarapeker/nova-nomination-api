import "reflect-metadata";
import express from "express";
import { config } from "dotenv";
import cors from "cors";
import AppDataSource from "./infrastructure/persistence/dataSource";
import { TypeORMNominationRepository } from "./infrastructure/persistence/typeorm/repositories/TypeORMNominationRepository";
import { TypeORMMemberRepository } from "./infrastructure/persistence/typeorm/repositories/TypeORMMemberRepository";
import { CreateNomination } from "./application/use-cases/CreateNomination";
import { ListNominations } from "./application/use-cases/ListNominations";
import { NominationController } from "./infrastructure/http/controllers/NominationController";
import { createNominationRouter } from "./infrastructure/http/routes/nomination.routes";
import { errorHandler } from "./infrastructure/http/middlewares/errorHandler.middleware";
import { EmailNotificationService } from "./infrastructure/notifications/EmailNotificationService";

config();

export async function createApp() {
  // 1. Adaptadores
  const nominationRepository = new TypeORMNominationRepository(AppDataSource);
  const memberRepository = new TypeORMMemberRepository(AppDataSource);
  const notificationService = await EmailNotificationService.create();

  const createNomination = new CreateNomination(
    nominationRepository,
    memberRepository,
    notificationService
  );
  const listNominations = new ListNominations(nominationRepository);

  const nominationController = new NominationController(
    createNomination,
    listNominations
  );

  const app = express();
  app.use(cors());
  app.use(express.json());

  const nominationRouter = createNominationRouter(nominationController);
  app.use("/api/nominations", nominationRouter);
  app.get("/api/health", (req, res) => {
    res.status(200).json({ status: "ok" });
  });

  app.use(errorHandler);

  return app;
}
