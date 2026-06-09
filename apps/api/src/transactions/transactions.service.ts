import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type { Prisma, TransactionType } from "@prisma/client";
import { isValidMonth, monthRange } from "../common/month";
import { PrismaService } from "../prisma/prisma.service";
import { CreateTransactionDto } from "./dto/create-transaction.dto";
import { UpdateTransactionDto } from "./dto/update-transaction.dto";
import { serializeTransaction } from "./transaction.serializer";

const INCLUDE = {
  category: true,
  author: { select: { id: true, name: true } },
} as const;

/** Converte YYYY-MM-DD em Date à meia-noite UTC. */
function toUtcDate(isoDate: string): Date {
  return new Date(`${isoDate.slice(0, 10)}T00:00:00.000Z`);
}

@Injectable()
export class TransactionsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(accountId: string, month?: string) {
    const where: Prisma.TransactionWhereInput = { accountId };

    if (month) {
      if (!isValidMonth(month))
        throw new BadRequestException("Competência inválida (use YYYY-MM)");
      const { start, end } = monthRange(month);
      where.date = { gte: start, lt: end };
    }

    const rows = await this.prisma.transaction.findMany({
      where,
      include: INCLUDE,
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    });
    return rows.map(serializeTransaction);
  }

  async findOne(accountId: string, id: string) {
    const tx = await this.prisma.transaction.findUnique({
      where: { id },
      include: INCLUDE,
    });
    if (!tx || tx.accountId !== accountId)
      throw new NotFoundException("Lançamento não encontrado");
    return serializeTransaction(tx);
  }

  async create(accountId: string, authorId: string, dto: CreateTransactionDto) {
    await this.assertCategory(accountId, dto.categoryId, dto.type);

    const created = await this.prisma.transaction.create({
      data: {
        description: dto.description.trim(),
        amountCents: dto.amountCents,
        type: dto.type,
        date: toUtcDate(dto.date),
        notes: dto.notes?.trim() || null,
        categoryId: dto.categoryId || null,
        authorId,
        accountId,
      },
      include: INCLUDE,
    });
    return serializeTransaction(created);
  }

  async update(accountId: string, id: string, dto: UpdateTransactionDto) {
    const existing = await this.prisma.transaction.findUnique({
      where: { id },
    });
    if (!existing || existing.accountId !== accountId)
      throw new NotFoundException("Lançamento não encontrado");

    const nextType = dto.type ?? existing.type;
    if (dto.categoryId !== undefined || dto.type !== undefined) {
      const categoryId =
        dto.categoryId !== undefined ? dto.categoryId : existing.categoryId;
      await this.assertCategory(accountId, categoryId, nextType);
    }

    const updated = await this.prisma.transaction.update({
      where: { id },
      data: {
        description: dto.description?.trim(),
        amountCents: dto.amountCents,
        type: dto.type,
        date: dto.date ? toUtcDate(dto.date) : undefined,
        notes: dto.notes === undefined ? undefined : dto.notes?.trim() || null,
        categoryId:
          dto.categoryId === undefined ? undefined : dto.categoryId || null,
      },
      include: INCLUDE,
    });
    return serializeTransaction(updated);
  }

  async remove(accountId: string, id: string) {
    const tx = await this.prisma.transaction.findUnique({ where: { id } });
    if (!tx || tx.accountId !== accountId)
      throw new NotFoundException("Lançamento não encontrado");
    await this.prisma.transaction.delete({ where: { id } });
  }

  /** Garante que a categoria existe, é da conta e bate com o tipo. */
  private async assertCategory(
    accountId: string,
    categoryId: string | null | undefined,
    type: TransactionType,
  ) {
    if (!categoryId) return;
    const category = await this.prisma.category.findUnique({
      where: { id: categoryId },
    });
    if (!category || category.accountId !== accountId)
      throw new BadRequestException("Categoria inválida");
    if (category.type !== type)
      throw new BadRequestException(
        "A categoria não corresponde ao tipo do lançamento",
      );
  }
}
