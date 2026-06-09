const BRL = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

/** Formata centavos como moeda BRL (lado servidor, para mensagens de insight). */
export function formatCents(cents: number): string {
  return BRL.format(cents / 100);
}
