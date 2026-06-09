import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import type { User } from "@prisma/client";
import * as bcrypt from "bcryptjs";
import { DEFAULT_CATEGORIES } from "./default-categories";
import { RegisterDto } from "./dto/register.dto";
import { PrismaService } from "../prisma/prisma.service";
import type { AuthUser, JwtPayload } from "./jwt.types";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { email: this.normalizeEmail(email) },
    });
    if (!user) throw new UnauthorizedException("Credenciais inválidas");

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw new UnauthorizedException("Credenciais inválidas");

    return this.authResponse(user);
  }

  async register(dto: RegisterDto) {
    const email = this.normalizeEmail(dto.email);
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing)
      throw new ConflictException("Já existe uma conta com este e-mail");

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const accountName = dto.accountName?.trim() || "Pessoal";

    // Cria o usuário e já abre a primeira conta (com categorias padrão),
    // tornando-o OWNER dela.
    const user = await this.prisma.user.create({
      data: {
        name: dto.name.trim(),
        email,
        passwordHash,
        memberships: {
          create: {
            role: "OWNER",
            account: {
              create: {
                name: accountName,
                icon: "🏠",
                categories: { create: DEFAULT_CATEGORIES },
              },
            },
          },
        },
      },
    });

    return this.authResponse(user);
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException();
    return this.toPublic(user);
  }

  private async authResponse(user: User) {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      name: user.name,
    };
    return {
      token: await this.jwt.signAsync(payload),
      user: this.toPublic(user),
    };
  }

  private normalizeEmail(email: string): string {
    return email.toLowerCase().trim();
  }

  private toPublic(user: User): AuthUser {
    return { id: user.id, name: user.name, email: user.email };
  }
}
