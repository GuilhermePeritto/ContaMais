import { Injectable } from "@nestjs/common";
import type { Category } from "@prisma/client";
import {
  BaseCrudService,
  type PrismaDelegate,
} from "../common/base-crud.service";
import { PrismaService } from "../prisma/prisma.service";
import {
  CreateCategoryDto,
  UpdateCategoryDto,
} from "./dto/create-category.dto";

@Injectable()
export class CategoriesService extends BaseCrudService<
  Category,
  CreateCategoryDto,
  UpdateCategoryDto
> {
  constructor(prisma: PrismaService) {
    super(prisma.category as unknown as PrismaDelegate<Category>, "Categoria");
  }

  protected override orderBy() {
    return [{ type: "asc" as const }, { name: "asc" as const }];
  }

  protected toCreateData(accountId: string, dto: CreateCategoryDto) {
    return { ...dto, accountId };
  }
}
