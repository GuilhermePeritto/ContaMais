import { TransactionType } from "@prisma/client";
import {
  IsEnum,
  IsHexColor,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from "class-validator";

export class CreateCategoryDto {
  @IsString()
  @MinLength(1, { message: "Informe um nome" })
  @MaxLength(40)
  name!: string;

  @IsString()
  @MaxLength(8)
  icon!: string;

  @IsHexColor({ message: "Cor deve ser um hex válido (#RRGGBB)" })
  color!: string;

  @IsEnum(TransactionType)
  type!: TransactionType;
}

export class UpdateCategoryDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(40)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(8)
  icon?: string;

  @IsOptional()
  @IsHexColor()
  color?: string;
}
