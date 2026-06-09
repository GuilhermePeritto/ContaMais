import { Module } from "@nestjs/common";
import { AccountsModule } from "../accounts/accounts.module";
import { ReportsModule } from "../reports/reports.module";
import { InsightsController } from "./insights.controller";
import { InsightsService } from "./insights.service";

@Module({
  imports: [ReportsModule, AccountsModule],
  controllers: [InsightsController],
  providers: [InsightsService],
})
export class InsightsModule {}
