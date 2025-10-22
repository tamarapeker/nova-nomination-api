import {
  IsEmail,
  IsNotEmpty,
  IsString,
  IsInt,
  Min,
  Max,
  Length,
} from "class-validator";

export class CreateNominaationDto {
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @IsString()
  @IsNotEmpty()
  @Length(10, 500, {
    message: "The reason must be between 10 and 500 characters long.",
  })
  reason!: string;

  @IsInt()
  @Min(0)
  @Max(10)
  scoreCommunity!: number;

  @IsInt()
  @Min(0)
  @Max(10)
  scoreTalent!: number;
}
