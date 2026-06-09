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
import { AccountMemberGuard } from "../accounts/account-member.guard";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { CategoriesService } from "./categories.service";
import {
  CreateCategoryDto,
  UpdateCategoryDto,
} from "./dto/create-category.dto";

@UseGuards(JwtAuthGuard, AccountMemberGuard)
@Controller("accounts/:accountId/categories")
export class CategoriesController {
  constructor(private readonly service: CategoriesService) {}

  @Get()
  list(@Param("accountId") accountId: string) {
    return this.service.list(accountId);
  }

  @Get(":id")
  findOne(@Param("accountId") accountId: string, @Param("id") id: string) {
    return this.service.findOne(accountId, id);
  }

  @Post()
  create(@Param("accountId") accountId: string, @Body() dto: CreateCategoryDto) {
    return this.service.create(accountId, dto);
  }

  @Patch(":id")
  update(
    @Param("accountId") accountId: string,
    @Param("id") id: string,
    @Body() dto: UpdateCategoryDto,
  ) {
    return this.service.update(accountId, id, dto);
  }

  @Delete(":id")
  @HttpCode(204)
  remove(@Param("accountId") accountId: string, @Param("id") id: string) {
    return this.service.remove(accountId, id);
  }
}
