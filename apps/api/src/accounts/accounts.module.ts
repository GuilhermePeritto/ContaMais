import { Module } from "@nestjs/common";
import { AccountMemberGuard } from "./account-member.guard";
import { AccountsController } from "./accounts.controller";
import { AccountsService } from "./accounts.service";
import { InvitesController } from "./invites.controller";

@Module({
  controllers: [AccountsController, InvitesController],
  providers: [AccountsService, AccountMemberGuard],
  exports: [AccountsService, AccountMemberGuard],
})
export class AccountsModule {}
