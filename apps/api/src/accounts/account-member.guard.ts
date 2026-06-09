import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

/**
 * Garante que o usuário autenticado participa da conta indicada em `:accountId`.
 * Deve rodar DEPOIS do JwtAuthGuard (que popula `req.user`).
 * Anexa `req.membership` para uso posterior.
 */
@Injectable()
export class AccountMemberGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const user = req.user;
    const accountId: string | undefined = req.params?.accountId;

    if (!user) throw new UnauthorizedException();
    if (!accountId) throw new ForbiddenException("Conta não informada");

    const membership = await this.prisma.accountMember.findUnique({
      where: { accountId_userId: { accountId, userId: user.id } },
    });
    if (!membership)
      throw new ForbiddenException("Você não participa desta conta");

    req.membership = membership;
    return true;
  }
}
