import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  UseGuards,
} from "@nestjs/common";
import { CurrentUser } from "../auth/current-user.decorator";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import type { AuthUser } from "../auth/jwt.types";
import { AccountsService } from "./accounts.service";
import {
  CreateAccountDto,
  InviteDto,
  UpdateAccountDto,
} from "./dto/account.dto";

@UseGuards(JwtAuthGuard)
@Controller("accounts")
export class AccountsController {
  constructor(private readonly service: AccountsService) {}

  @Get()
  list(@CurrentUser() user: AuthUser) {
    return this.service.listForUser(user.id);
  }

  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateAccountDto) {
    return this.service.create(user.id, dto);
  }

  @Get(":accountId")
  findOne(@CurrentUser() user: AuthUser, @Param("accountId") id: string) {
    return this.service.findOne(user.id, id);
  }

  @Patch(":accountId")
  update(
    @CurrentUser() user: AuthUser,
    @Param("accountId") id: string,
    @Body() dto: UpdateAccountDto,
  ) {
    return this.service.update(user.id, id, dto);
  }

  @Delete(":accountId")
  @HttpCode(204)
  remove(@CurrentUser() user: AuthUser, @Param("accountId") id: string) {
    return this.service.remove(user.id, id);
  }

  @Post(":accountId/leave")
  @HttpCode(204)
  leave(@CurrentUser() user: AuthUser, @Param("accountId") id: string) {
    return this.service.leave(user.id, id);
  }

  @Get(":accountId/invites")
  invites(@CurrentUser() user: AuthUser, @Param("accountId") id: string) {
    return this.service.accountInvites(user.id, id);
  }

  @Post(":accountId/invites")
  invite(
    @CurrentUser() user: AuthUser,
    @Param("accountId") id: string,
    @Body() dto: InviteDto,
  ) {
    return this.service.invite(user.id, id, dto);
  }
}
