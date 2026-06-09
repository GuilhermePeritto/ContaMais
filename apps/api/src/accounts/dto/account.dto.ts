import {
  IsEmail,
  IsHexColor,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from "class-validator";

export class CreateAccountDto {
  @IsString()
  @MinLength(1, { message: "Informe um nome" })
  @MaxLength(40)
  name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(8)
  icon?: string;

  @IsOptional()
  @IsHexColor()
  color?: string;
}

export class UpdateAccountDto {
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

export class InviteDto {
  @IsEmail({}, { message: "E-mail inválido" })
  email!: string;
}
