import { Controller, Get, Param, Query, UseGuards } from "@nestjs/common";
import { AccountMemberGuard } from "../accounts/account-member.guard";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { InsightsService } from "./insights.service";

@UseGuards(JwtAuthGuard, AccountMemberGuard)
@Controller("accounts/:accountId/insights")
export class InsightsController {
  constructor(private readonly insights: InsightsService) {}

  @Get()
  list(
    @Param("accountId") accountId: string,
    @Query("month") month: string,
  ) {
    return this.insights.forMonth(accountId, month);
  }
}
