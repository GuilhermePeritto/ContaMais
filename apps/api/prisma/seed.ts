import { PrismaClient, TransactionType } from "@prisma/client";
import * as bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { DEFAULT_CATEGORIES } from "../src/auth/default-categories";

const prisma = new PrismaClient();

function dateIn(monthOffset: number, day: number): Date {
  const now = new Date();
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + monthOffset, day),
  );
}

async function createCategories(accountId: string) {
  await prisma.category.createMany({
    data: DEFAULT_CATEGORIES.map((c) => ({ ...c, accountId })),
  });
  const cats = await prisma.category.findMany({ where: { accountId } });
  return (name: string, type: TransactionType) =>
    cats.find((c) => c.name === name && c.type === type)?.id ?? null;
}

async function main() {
  console.log("🌱 Limpando dados antigos...");
  await prisma.transaction.deleteMany();
  await prisma.category.deleteMany();
  await prisma.accountInvite.deleteMany();
  await prisma.accountMember.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();

  console.log("👤 Criando usuários...");
  const passwordHash = await bcrypt.hash("123456", 10);
  const [ana, be] = await Promise.all([
    prisma.user.create({
      data: { name: "Ana", email: "ana@contamais.app", passwordHash },
    }),
    prisma.user.create({
      data: { name: "Bê", email: "be@contamais.app", passwordHash },
    }),
  ]);

  console.log("🏠 Conta compartilhada: Casa (Ana + Bê)...");
  const casa = await prisma.account.create({
    data: {
      name: "Casa",
      icon: "🏠",
      color: "#05df9d",
      members: {
        create: [
          { userId: ana.id, role: "OWNER" },
          { userId: be.id, role: "MEMBER" },
        ],
      },
    },
  });
  const casaCat = await createCategories(casa.id);

  console.log("🚗 Conta pessoal: Carro (só Ana)...");
  const carro = await prisma.account.create({
    data: {
      name: "Carro",
      icon: "🚗",
      color: "#3b82f6",
      members: { create: [{ userId: ana.id, role: "OWNER" }] },
    },
  });
  const carroCat = await createCategories(carro.id);

  type Seed = {
    desc: string;
    cents: number;
    type: TransactionType;
    cat: string;
    monthOffset: number;
    day: number;
    author: string;
    accountId: string;
    catFn: (n: string, t: TransactionType) => string | null;
  };

  const EXP = TransactionType.EXPENSE;
  const INC = TransactionType.INCOME;

  const seeds: Seed[] = [
    // ----- Casa (mês atual) -----
    { desc: "Salário", cents: 650000, type: INC, cat: "Salário", monthOffset: 0, day: 5, author: ana.id, accountId: casa.id, catFn: casaCat },
    { desc: "Salário", cents: 580000, type: INC, cat: "Salário", monthOffset: 0, day: 5, author: be.id, accountId: casa.id, catFn: casaCat },
    { desc: "Aluguel", cents: 220000, type: EXP, cat: "Moradia", monthOffset: 0, day: 8, author: ana.id, accountId: casa.id, catFn: casaCat },
    { desc: "Compra do mês", cents: 98500, type: EXP, cat: "Mercado", monthOffset: 0, day: 3, author: be.id, accountId: casa.id, catFn: casaCat },
    { desc: "Jantar fora", cents: 18900, type: EXP, cat: "Alimentação", monthOffset: 0, day: 7, author: be.id, accountId: casa.id, catFn: casaCat },
    { desc: "Streaming", cents: 5990, type: EXP, cat: "Assinaturas", monthOffset: 0, day: 1, author: ana.id, accountId: casa.id, catFn: casaCat },
    // ----- Casa (mês anterior) -----
    { desc: "Salário", cents: 650000, type: INC, cat: "Salário", monthOffset: -1, day: 5, author: ana.id, accountId: casa.id, catFn: casaCat },
    { desc: "Salário", cents: 580000, type: INC, cat: "Salário", monthOffset: -1, day: 5, author: be.id, accountId: casa.id, catFn: casaCat },
    { desc: "Aluguel", cents: 220000, type: EXP, cat: "Moradia", monthOffset: -1, day: 8, author: ana.id, accountId: casa.id, catFn: casaCat },
    { desc: "Mercado", cents: 87000, type: EXP, cat: "Mercado", monthOffset: -1, day: 3, author: be.id, accountId: casa.id, catFn: casaCat },
    // ----- Carro (mês atual) -----
    { desc: "Gasolina", cents: 32000, type: EXP, cat: "Transporte", monthOffset: 0, day: 6, author: ana.id, accountId: carro.id, catFn: carroCat },
    { desc: "Revisão", cents: 45000, type: EXP, cat: "Outros", monthOffset: 0, day: 14, author: ana.id, accountId: carro.id, catFn: carroCat },
  ];

  await prisma.transaction.createMany({
    data: seeds.map((s) => ({
      description: s.desc,
      amountCents: s.cents,
      type: s.type,
      date: dateIn(s.monthOffset, s.day),
      categoryId: s.catFn(s.cat, s.type),
      authorId: s.author,
      accountId: s.accountId,
    })),
  });

  console.log("✉️  Convite pendente de exemplo (Casa → novo@contamais.app)...");
  await prisma.accountInvite.create({
    data: {
      accountId: casa.id,
      email: "novo@contamais.app",
      token: randomUUID(),
      invitedById: ana.id,
    },
  });

  console.log("\n✅ Seed concluído!");
  console.log("   Login:  ana@contamais.app  /  be@contamais.app");
  console.log("   Senha:  123456");
  console.log("   Ana participa de: Casa (dona) + Carro (dona)");
  console.log("   Bê participa de:  Casa (membro)\n");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
