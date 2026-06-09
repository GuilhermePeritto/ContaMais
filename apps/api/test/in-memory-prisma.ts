/**
 * Implementação em memória da superfície do PrismaService usada pela aplicação.
 * Permite testes (unitários e e2e) sem PostgreSQL — a única camada "falsa" é a
 * persistência; controllers, guards, pipes e services rodam de verdade.
 *
 * Suporta o modelo conta↔usuário (muitos-para-muitos) e os writes aninhados
 * usados em `auth.register` e `accounts.create`.
 */

let counter = 0;
const newId = (prefix: string) => `${prefix}_${++counter}`;

function defined<T extends Record<string, unknown>>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined),
  ) as Partial<T>;
}

interface Row {
  id: string;
  [key: string]: unknown;
}

export class InMemoryPrisma {
  usersData: Row[] = [];
  accountsData: Row[] = [];
  membersData: Row[] = [];
  invitesData: Row[] = [];
  categoriesData: Row[] = [];
  transactionsData: Row[] = [];

  // ---- lifecycle (no-ops) ----
  async $connect() {}
  async $disconnect() {}
  async onModuleInit() {}

  // ===== writes aninhados =====
  private createAccountRow(data: any): Row {
    const { members, categories, ...rest } = data;
    const acc: Row = {
      id: newId("acc"),
      icon: "💰",
      color: "#05df9d",
      createdAt: new Date(),
      ...rest,
    };
    this.accountsData.push(acc);
    if (members?.create) this.createMemberships(members.create, { accountId: acc.id });
    if (categories?.create) this.createCategories(categories.create, acc.id);
    return acc;
  }

  private createMemberships(spec: any, ctx: { accountId?: string; userId?: string }) {
    const list = Array.isArray(spec) ? spec : [spec];
    for (const m of list) {
      let accountId = m.accountId ?? ctx.accountId;
      if (m.account?.create) accountId = this.createAccountRow(m.account.create).id;
      this.membersData.push({
        id: newId("mem"),
        accountId,
        userId: m.userId ?? ctx.userId,
        role: m.role ?? "MEMBER",
        joinedAt: new Date(),
      });
    }
  }

  private createCategories(spec: any, accountId: string) {
    const list = Array.isArray(spec) ? spec : [spec];
    for (const c of list)
      this.categoriesData.push({ id: newId("cat"), accountId, ...c });
  }

  private hydrateAccount(acc: Row, include: any): Row {
    const out: Row = { ...acc };
    if (include?._count?.select?.members) {
      out._count = {
        members: this.membersData.filter((m) => m.accountId === acc.id).length,
      };
    }
    if (include?.members) {
      out.members = this.membersData
        .filter((m) => m.accountId === acc.id)
        .map((m) => {
          const r: Row = { ...m };
          if (include.members.include?.user) {
            const u = this.usersData.find((x) => x.id === m.userId);
            r.user = u
              ? { id: u.id, name: u.name, email: u.email }
              : null;
          }
          return r;
        });
    }
    return out;
  }

  // ===== user =====
  user = {
    findUnique: async ({ where }: any): Promise<Row | null> =>
      this.usersData.find((u) =>
        where.id ? u.id === where.id : u.email === where.email,
      ) ?? null,
    create: async ({ data }: any): Promise<Row> => {
      const { memberships, ...rest } = data;
      const u: Row = { id: newId("user"), createdAt: new Date(), ...rest };
      this.usersData.push(u);
      if (memberships?.create)
        this.createMemberships(memberships.create, { userId: u.id });
      return u;
    },
  };

  // ===== account =====
  account = {
    create: async ({ data, include }: any): Promise<Row> =>
      this.hydrateAccount(this.createAccountRow(data), include),
    findUnique: async ({ where, include }: any): Promise<Row | null> => {
      const acc = this.accountsData.find((a) => a.id === where.id);
      return acc ? this.hydrateAccount(acc, include) : null;
    },
    update: async ({ where, data }: any): Promise<Row> => {
      const acc = this.accountsData.find((a) => a.id === where.id)!;
      Object.assign(acc, defined(data));
      return acc;
    },
    delete: async ({ where }: any): Promise<Row> => {
      const i = this.accountsData.findIndex((a) => a.id === where.id);
      const acc = this.accountsData.splice(i, 1)[0];
      this.membersData = this.membersData.filter((m) => m.accountId !== where.id);
      this.categoriesData = this.categoriesData.filter((c) => c.accountId !== where.id);
      this.transactionsData = this.transactionsData.filter((t) => t.accountId !== where.id);
      this.invitesData = this.invitesData.filter((iv) => iv.accountId !== where.id);
      return acc;
    },
  };

  // ===== accountMember =====
  accountMember = {
    findUnique: async ({ where }: any): Promise<Row | null> => {
      if (where.accountId_userId) {
        const { accountId, userId } = where.accountId_userId;
        return (
          this.membersData.find(
            (m) => m.accountId === accountId && m.userId === userId,
          ) ?? null
        );
      }
      return this.membersData.find((m) => m.id === where.id) ?? null;
    },
    findMany: async ({ where, include }: any): Promise<Row[]> => {
      const rows = this.membersData.filter(
        (m) =>
          (!where?.userId || m.userId === where.userId) &&
          (!where?.accountId || m.accountId === where.accountId) &&
          (!where?.role || m.role === where.role),
      );
      return rows.map((m) => {
        const r: Row = { ...m };
        if (include?.account) {
          const acc = this.accountsData.find((a) => a.id === m.accountId)!;
          r.account = this.hydrateAccount(acc, include.account.include);
        }
        return r;
      });
    },
    count: async ({ where }: any): Promise<number> =>
      this.membersData.filter(
        (m) =>
          (!where?.accountId || m.accountId === where.accountId) &&
          (!where?.role || m.role === where.role),
      ).length,
    create: async ({ data }: any): Promise<Row> => {
      const m: Row = {
        id: newId("mem"),
        role: "MEMBER",
        joinedAt: new Date(),
        ...data,
      };
      this.membersData.push(m);
      return m;
    },
    delete: async ({ where }: any): Promise<Row> => {
      const i = this.membersData.findIndex((m) => m.id === where.id);
      return this.membersData.splice(i, 1)[0];
    },
  };

  // ===== accountInvite =====
  accountInvite = {
    findFirst: async ({ where }: any): Promise<Row | null> =>
      this.invitesData.find(
        (i) =>
          (!where.accountId || i.accountId === where.accountId) &&
          (!where.email || i.email === where.email) &&
          (!where.status || i.status === where.status),
      ) ?? null,
    findUnique: async ({ where }: any): Promise<Row | null> =>
      this.invitesData.find((i) =>
        where.token ? i.token === where.token : i.id === where.id,
      ) ?? null,
    findMany: async ({ where, include }: any): Promise<Row[]> => {
      const rows = this.invitesData.filter(
        (i) =>
          (!where?.accountId || i.accountId === where.accountId) &&
          (!where?.email || i.email === where.email) &&
          (!where?.status || i.status === where.status),
      );
      return rows.map((i) => {
        const r: Row = { ...i };
        if (include?.account) {
          const acc = this.accountsData.find((a) => a.id === i.accountId)!;
          r.account = { name: acc.name, icon: acc.icon, color: acc.color };
        }
        if (include?.invitedBy) {
          const u = this.usersData.find((x) => x.id === i.invitedById);
          r.invitedBy = { name: u?.name ?? "?" };
        }
        return r;
      });
    },
    create: async ({ data }: any): Promise<Row> => {
      const i: Row = {
        id: newId("inv"),
        status: "PENDING",
        createdAt: new Date(),
        ...data,
      };
      this.invitesData.push(i);
      return i;
    },
    update: async ({ where, data }: any): Promise<Row> => {
      const i = this.invitesData.find((x) => x.id === where.id)!;
      Object.assign(i, defined(data));
      return i;
    },
  };

  // ===== category =====
  category = {
    findMany: async ({ where }: any): Promise<Row[]> =>
      this.categoriesData.filter(
        (c) => !where?.accountId || c.accountId === where.accountId,
      ),
    findUnique: async ({ where }: any): Promise<Row | null> =>
      this.categoriesData.find((c) => c.id === where.id) ?? null,
    create: async ({ data }: any): Promise<Row> => {
      const c: Row = { id: newId("cat"), ...data };
      this.categoriesData.push(c);
      return c;
    },
    update: async ({ where, data }: any): Promise<Row> => {
      const c = this.categoriesData.find((x) => x.id === where.id)!;
      Object.assign(c, defined(data));
      return c;
    },
    delete: async ({ where }: any): Promise<Row> => {
      const i = this.categoriesData.findIndex((c) => c.id === where.id);
      return this.categoriesData.splice(i, 1)[0];
    },
  };

  // ===== transaction =====
  transaction = {
    findMany: async ({ where, include }: any): Promise<Row[]> =>
      this.transactionsData
        .filter((t) => this.matchesTx(t, where))
        .map((t) => this.hydrateTx(t, include)),
    findUnique: async ({ where, include }: any): Promise<Row | null> => {
      const t = this.transactionsData.find((x) => x.id === where.id);
      return t ? this.hydrateTx(t, include) : null;
    },
    create: async ({ data, include }: any): Promise<Row> => {
      const t: Row = { id: newId("tx"), createdAt: new Date(), ...data };
      this.transactionsData.push(t);
      return this.hydrateTx(t, include);
    },
    update: async ({ where, data, include }: any): Promise<Row> => {
      const t = this.transactionsData.find((x) => x.id === where.id)!;
      Object.assign(t, defined(data));
      return this.hydrateTx(t, include);
    },
    delete: async ({ where }: any): Promise<Row> => {
      const i = this.transactionsData.findIndex((x) => x.id === where.id);
      return this.transactionsData.splice(i, 1)[0];
    },
  };

  private matchesTx(t: Row, where: any): boolean {
    if (!where) return true;
    if (where.accountId && t.accountId !== where.accountId) return false;
    if (where.date) {
      const d = t.date as Date;
      if (where.date.gte && d < where.date.gte) return false;
      if (where.date.lt && d >= where.date.lt) return false;
    }
    return true;
  }

  private hydrateTx(t: Row, include: any): Row {
    const out: Row = { ...t };
    if (include?.category) {
      out.category = t.categoryId
        ? (this.categoriesData.find((c) => c.id === t.categoryId) ?? null)
        : null;
    }
    if (include?.author) {
      const u = this.usersData.find((x) => x.id === t.authorId);
      out.author = u ? { id: u.id, name: u.name } : null;
    }
    return out;
  }
}
