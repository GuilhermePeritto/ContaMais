import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import type { MemberRole } from "@prisma/client";

export interface Membership {
  id: string;
  accountId: string;
  userId: string;
  role: MemberRole;
}

/** Membership do usuário na conta da rota (populado pelo AccountMemberGuard). */
export const CurrentMembership = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): Membership => {
    return ctx.switchToHttp().getRequest().membership as Membership;
  },
);
