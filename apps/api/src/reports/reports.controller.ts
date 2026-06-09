import { Controller, Get, Param, Query, UseGuards } from "@nestjs/common";
import { AccountMemberGuard } from "../accounts/account-member.guard";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { ReportsService } from "./reports.service";

@UseGuards(JwtAuthGuard, AccountMemberGuard)
@Controller("accounts/:accountId/reports")
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}

  @Get("summary")
  summary(
    @Param("accountId") accountId: string,
    @Query("month") month: string,
  ) {
    return this.reports.summary(accountId, month);
  }

  @Get("comparison")
  comparison(
    @Param("accountId") accountId: string,
    @Query("month") month: string,
  ) {
    return this.reports.comparison(accountId, month);
  }
}
