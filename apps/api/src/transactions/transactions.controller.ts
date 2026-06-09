import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { AccountMemberGuard } from "../accounts/account-member.guard";
import { CurrentUser } from "../auth/current-user.decorator";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import type { AuthUser } from "../auth/jwt.types";
import { CreateTransactionDto } from "./dto/create-transaction.dto";
import { UpdateTransactionDto } from "./dto/update-transaction.dto";
import { TransactionsService } from "./transactions.service";

@UseGuards(JwtAuthGuard, AccountMemberGuard)
@Controller("accounts/:accountId/transactions")
export class TransactionsController {
  constructor(private readonly service: TransactionsService) {}

  @Get()
  list(
    @Param("accountId") accountId: string,
    @Query("month") month?: string,
  ) {
    return this.service.list(accountId, month);
  }

  @Get(":id")
  findOne(@Param("accountId") accountId: string, @Param("id") id: string) {
    return this.service.findOne(accountId, id);
  }

  @Post()
  create(
    @CurrentUser() user: AuthUser,
    @Param("accountId") accountId: string,
    @Body() dto: CreateTransactionDto,
  ) {
    return this.service.create(accountId, user.id, dto);
  }

  @Patch(":id")
  update(
    @Param("accountId") accountId: string,
    @Param("id") id: string,
    @Body() dto: UpdateTransactionDto,
  ) {
    return this.service.update(accountId, id, dto);
  }

  @Delete(":id")
  @HttpCode(204)
  remove(@Param("accountId") accountId: string, @Param("id") id: string) {
    return this.service.remove(accountId, id);
  }
}
