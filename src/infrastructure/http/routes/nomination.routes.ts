import { Router } from "express";
import { NominationController } from "../controllers/NominationController";
// --- ¡Importa los middlewares! ---
import { isAuthenticated } from "../middlewares/auth.middleware";
import { isAdmin } from "../middlewares/admin.middleware";

export const createNominationRouter = (
  controller: NominationController
): Router => {
  const router = Router();

  router.post("/", isAuthenticated, (req, res, next) =>
    controller.create(req, res, next)
  );

  router.get("/", isAuthenticated, isAdmin, (req, res, next) =>
    controller.list(req, res, next)
  );

  return router;
};
