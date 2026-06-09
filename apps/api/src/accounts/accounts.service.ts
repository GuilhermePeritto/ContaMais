import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { DEFAULT_CATEGORIES } from "../auth/default-categories";
import type { AuthUser } from "../auth/jwt.types";
import { PrismaService } from "../prisma/prisma.service";
import {
  CreateAccountDto,
  InviteDto,
  UpdateAccountDto,
} from "./dto/account.dto";

@Injectable()
export class AccountsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Contas das quais o usuário participa. */
  async listForUser(userId: string) {
    const memberships = await this.prisma.accountMember.findMany({
      where: { userId },
      include: { account: { include: { _count: { select: { members: true } } } } },
      orderBy: { joinedAt: "asc" },
    });
    return memberships.map((m) => ({
      id: m.account.id,
      name: m.account.name,
      icon: m.account.icon,
      color: m.account.color,
      role: m.role,
      memberCount: m.account._count.members,
      createdAt: m.account.createdAt.toISOString(),
    }));
  }

  async create(userId: string, dto: CreateAccountDto) {
    const account = await this.prisma.account.create({
      data: {
        name: dto.name.trim(),
        icon: dto.icon || "💰",
        color: dto.color || "#05df9d",
        members: { create: { userId, role: "OWNER" } },
        categories: { create: DEFAULT_CATEGORIES },
      },
      include: { _count: { select: { members: true } } },
    });
    return {
      id: account.id,
      name: account.name,
      icon: account.icon,
      color: account.color,
      role: "OWNER" as const,
      memberCount: account._count.members,
      createdAt: account.createdAt.toISOString(),
    };
  }

  /** Detalhes da conta com a lista de membros. */
  async findOne(userId: string, accountId: string) {
    const membership = await this.requireMembership(userId, accountId);
    const account = await this.prisma.account.findUnique({
      where: { id: accountId },
      include: {
        members: {
          include: { user: { select: { id: true, name: true, email: true } } },
          orderBy: { joinedAt: "asc" },
        },
      },
    });
    if (!account) throw new NotFoundException("Conta não encontrada");

    return {
      id: account.id,
      name: account.name,
      icon: account.icon,
      color: account.color,
      role: membership.role,
      createdAt: account.createdAt.toISOString(),
      members: account.members.map((m) => ({
        userId: m.user.id,
        name: m.user.name,
        email: m.user.email,
        role: m.role,
        joinedAt: m.joinedAt.toISOString(),
      })),
    };
  }

  async update(userId: string, accountId: string, dto: UpdateAccountDto) {
    await this.requireMembership(userId, accountId);
    const account = await this.prisma.account.update({
      where: { id: accountId },
      data: {
        name: dto.name?.trim(),
        icon: dto.icon,
        color: dto.color,
      },
    });
    return { id: account.id, name: account.name, icon: account.icon, color: account.color };
  }

  async remove(userId: string, accountId: string) {
    await this.requireOwner(userId, accountId);
    await this.prisma.account.delete({ where: { id: accountId } });
  }

  /** Sai da conta (não pode sair se for o único dono). */
  async leave(userId: string, accountId: string) {
    const membership = await this.requireMembership(userId, accountId);
    if (membership.role === "OWNER") {
      const owners = await this.prisma.accountMember.count({
        where: { accountId, role: "OWNER" },
      });
      if (owners <= 1)
        throw new BadRequestException(
          "Você é o único dono. Transfira ou exclua a conta.",
        );
    }
    await this.prisma.accountMember.delete({ where: { id: membership.id } });
  }

  // ---------- convites ----------

  async invite(userId: string, accountId: string, dto: InviteDto) {
    await this.requireMembership(userId, accountId);
    const email = dto.email.toLowerCase().trim();

    // já é membro?
    const existingUser = await this.prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      const already = await this.prisma.accountMember.findUnique({
        where: { accountId_userId: { accountId, userId: existingUser.id } },
      });
      if (already)
        throw new BadRequestException("Essa pessoa já participa da conta");
    }

    // reaproveita convite pendente, se houver
    const pending = await this.prisma.accountInvite.findFirst({
      where: { accountId, email, status: "PENDING" },
    });
    const invite =
      pending ??
      (await this.prisma.accountInvite.create({
        data: {
          accountId,
          email,
          token: randomUUID(),
          invitedById: userId,
        },
      }));

    return this.serializeInvite(invite);
  }

  /** Convites pendentes de uma conta (para quem já participa). */
  async accountInvites(userId: string, accountId: string) {
    await this.requireMembership(userId, accountId);
    const invites = await this.prisma.accountInvite.findMany({
      where: { accountId, status: "PENDING" },
      orderBy: { createdAt: "desc" },
    });
    return invites.map((i) => this.serializeInvite(i));
  }

  /** Convites pendentes endereçados ao e-mail do usuário logado. */
  async myPendingInvites(user: AuthUser) {
    const invites = await this.prisma.accountInvite.findMany({
      where: { email: user.email.toLowerCase(), status: "PENDING" },
      include: {
        account: { select: { name: true, icon: true, color: true } },
        invitedBy: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return invites.map((i) => ({
      id: i.id,
      accountId: i.accountId,
      accountName: i.account.name,
      accountIcon: i.account.icon,
      accountColor: i.account.color,
      invitedByName: i.invitedBy.name,
      createdAt: i.createdAt.toISOString(),
    }));
  }

  /** Aceita um convite endereçado ao próprio e-mail (in-app). */
  async acceptInvite(user: AuthUser, inviteId: string) {
    const invite = await this.prisma.accountInvite.findUnique({
      where: { id: inviteId },
    });
    if (!invite || invite.status !== "PENDING")
      throw new NotFoundException("Convite não encontrado");
    if (invite.email !== user.email.toLowerCase())
      throw new ForbiddenException("Este convite não é para você");
    return this.join(user.id, invite.id, invite.accountId);
  }

  async declineInvite(user: AuthUser, inviteId: string) {
    const invite = await this.prisma.accountInvite.findUnique({
      where: { id: inviteId },
    });
    if (!invite || invite.status !== "PENDING")
      throw new NotFoundException("Convite não encontrado");
    if (invite.email !== user.email.toLowerCase())
      throw new ForbiddenException("Este convite não é para você");
    await this.prisma.accountInvite.update({
      where: { id: invite.id },
      data: { status: "DECLINED" },
    });
  }

  /** Aceita um convite via link (qualquer usuário logado com o token). */
  async acceptByToken(user: AuthUser, token: string) {
    const invite = await this.prisma.accountInvite.findUnique({
      where: { token },
    });
    if (!invite || invite.status !== "PENDING")
      throw new NotFoundException("Convite inválido ou já utilizado");
    return this.join(user.id, invite.id, invite.accountId);
  }

  private async join(userId: string, inviteId: string, accountId: string) {
    const existing = await this.prisma.accountMember.findUnique({
      where: { accountId_userId: { accountId, userId } },
    });
    if (!existing) {
      await this.prisma.accountMember.create({
        data: { accountId, userId, role: "MEMBER" },
      });
    }
    await this.prisma.accountInvite.update({
      where: { id: inviteId },
      data: { status: "ACCEPTED" },
    });
    return this.findOne(userId, accountId);
  }

  // ---------- helpers ----------

  private async requireMembership(userId: string, accountId: string) {
    const membership = await this.prisma.accountMember.findUnique({
      where: { accountId_userId: { accountId, userId } },
    });
    if (!membership)
      throw new ForbiddenException("Você não participa desta conta");
    return membership;
  }

  private async requireOwner(userId: string, accountId: string) {
    const membership = await this.requireMembership(userId, accountId);
    if (membership.role !== "OWNER")
      throw new ForbiddenException("Apenas o dono pode fazer isso");
    return membership;
  }

  private serializeInvite(invite: {
    id: string;
    accountId: string;
    email: string;
    token: string;
    status: string;
    createdAt: Date;
  }) {
    return {
      id: invite.id,
      accountId: invite.accountId,
      email: invite.email,
      token: invite.token,
      status: invite.status,
      createdAt: invite.createdAt.toISOString(),
    };
  }
}
