import type { Category, Transaction, User } from "@prisma/client";
import { toIsoDate } from "../common/month";

type FullTransaction = Transaction & {
  category: Category | null;
  author: Pick<User, "id" | "name">;
};

/** Converte o registro do Prisma no contrato HTTP consumido pelo frontend. */
export function serializeTransaction(tx: FullTransaction) {
  return {
    id: tx.id,
    description: tx.description,
    amountCents: tx.amountCents,
    type: tx.type,
    date: toIsoDate(tx.date),
    notes: tx.notes,
    category: tx.category
      ? {
          id: tx.category.id,
          name: tx.category.name,
          icon: tx.category.icon,
          color: tx.category.color,
          type: tx.category.type,
        }
      : null,
    author: { id: tx.author.id, name: tx.author.name },
    createdAt: tx.createdAt.toISOString(),
  };
}
