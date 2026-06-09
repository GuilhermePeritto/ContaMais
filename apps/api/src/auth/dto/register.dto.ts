import {
  IsEmail,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from "class-validator";

export class RegisterDto {
  @IsString()
  @MinLength(2, { message: "Informe seu nome" })
  @MaxLength(60)
  name!: string;

  @IsEmail({}, { message: "E-mail inválido" })
  email!: string;

  @IsString()
  @MinLength(6, { message: "A senha deve ter ao menos 6 caracteres" })
  @MaxLength(72)
  password!: string;

  /** Nome da primeira conta criada; se omitido, derivamos do nome. */
  @IsOptional()
  @IsString()
  @MaxLength(60)
  accountName?: string;
}
