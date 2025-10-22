import { Request, Response, NextFunction } from "express";
import { CreateNomination } from "../../../application/use-cases/CreateNomination";
import { ListNominations } from "../../../application/use-cases/ListNominations";
import { RequestWithUser } from "../types/RequestWithUser";
import { CreateNominaationDto } from "../../../application/dtos/CreateNomination.dto";
import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";

export class NominationController {
  constructor(
    private readonly createNomination: CreateNomination,
    private readonly listNominations: ListNominations
  ) {}

  public async create(req: Request, res: Response, next: NextFunction) {
    const request = req as RequestWithUser;

    try {
      const dto = plainToInstance(CreateNominaationDto, request.body, {
        enableImplicitConversion: true,
      });

      const errors = await validate(dto);
      if (errors.length > 0) {
        return res.status(400).json({
          message: "Validation failed",
          errors: errors.map((e) => Object.values(e.constraints || {})).flat(),
        });
      }

      const referrerId = request.user!.id;

      await this.createNomination.execute(dto, referrerId);

      res.status(201).json({ message: "Nomination created" });
    } catch (error) {
      next(error);
    }
  }

  public async list(_req: Request, res: Response, next: NextFunction) {
    try {
      const nominations = await this.listNominations.execute();
      res.status(200).json(nominations);
    } catch (error) {
      next(error);
    }
  }
}
