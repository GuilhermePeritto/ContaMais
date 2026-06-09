import { TransactionType } from "@prisma/client";

/** Categorias criadas automaticamente para todo novo lar (casal). */
export const DEFAULT_CATEGORIES: Array<{
  name: string;
  icon: string;
  color: string;
  type: TransactionType;
}> = [
  { name: "Moradia", icon: "🏠", color: "#6c63ff", type: TransactionType.EXPENSE },
  { name: "Mercado", icon: "🛒", color: "#0fb98c", type: TransactionType.EXPENSE },
  { name: "Alimentação", icon: "🍽️", color: "#f5a524", type: TransactionType.EXPENSE },
  { name: "Transporte", icon: "🚗", color: "#3b82f6", type: TransactionType.EXPENSE },
  { name: "Lazer", icon: "🎉", color: "#f0506e", type: TransactionType.EXPENSE },
  { name: "Saúde", icon: "💊", color: "#14b86b", type: TransactionType.EXPENSE },
  { name: "Assinaturas", icon: "📺", color: "#a855f7", type: TransactionType.EXPENSE },
  { name: "Outros", icon: "🧾", color: "#8a97a8", type: TransactionType.EXPENSE },
  { name: "Salário", icon: "💼", color: "#14b86b", type: TransactionType.INCOME },
  { name: "Freelas", icon: "💻", color: "#0fb98c", type: TransactionType.INCOME },
  { name: "Outros", icon: "✨", color: "#6c63ff", type: TransactionType.INCOME },
];
