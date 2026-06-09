import {
  IsEnum,
  IsInt,
  IsISO8601,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
  MinLength,
} from "class-validator";
import { TransactionType } from "@prisma/client";

export class CreateTransactionDto {
  @IsString()
  @MinLength(1, { message: "Informe uma descrição" })
  @MaxLength(120)
  description!: string;

  @IsInt()
  @IsPositive({ message: "O valor deve ser maior que zero" })
  amountCents!: number;

  @IsEnum(TransactionType)
  type!: TransactionType;

  @IsISO8601({ strict: false }, { message: "Data inválida" })
  date!: string;

  @IsOptional()
  @IsString()
  categoryId?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(280)
  notes?: string | null;
}
