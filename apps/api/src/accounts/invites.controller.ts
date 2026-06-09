import {
  Body,
  Controller,
  HttpCode,
  Param,
  Post,
  Get,
  UseGuards,
} from "@nestjs/common";
import { IsString } from "class-validator";
import { CurrentUser } from "../auth/current-user.decorator";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import type { AuthUser } from "../auth/jwt.types";
import { AccountsService } from "./accounts.service";

class AcceptByTokenDto {
  @IsString()
  token!: string;
}

@UseGuards(JwtAuthGuard)
@Controller("invites")
export class InvitesController {
  constructor(private readonly service: AccountsService) {}

  /** Convites endereçados ao e-mail do usuário logado. */
  @Get("pending")
  pending(@CurrentUser() user: AuthUser) {
    return this.service.myPendingInvites(user);
  }

  @Post(":id/accept")
  accept(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.service.acceptInvite(user, id);
  }

  @Post(":id/decline")
  @HttpCode(204)
  decline(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.service.declineInvite(user, id);
  }

  /** Aceite via link (token). */
  @Post("accept-by-token")
  acceptByToken(@CurrentUser() user: AuthUser, @Body() dto: AcceptByTokenDto) {
    return this.service.acceptByToken(user, dto.token);
  }
}
