import { NotFoundException } from "@nestjs/common";

/**
 * Forma mínima de um delegate do Prisma (prisma.category, prisma.transaction…).
 * Os argumentos são `unknown` de propósito: cada model tem um tipo próprio e o
 * objetivo aqui é compartilhar o comportamento de CRUD, não a tipagem fina.
 */
export interface PrismaDelegate<T> {
  findMany(args?: unknown): Promise<T[]>;
  findUnique(args: unknown): Promise<T | null>;
  create(args: unknown): Promise<T>;
  update(args: unknown): Promise<T>;
  delete(args: unknown): Promise<T>;
}

/** Entidade pertencente a uma conta (Account). */
export interface AccountEntity {
  id: string;
  accountId: string;
}

/**
 * Serviço base de CRUD com escopo por conta (Account).
 *
 * Toda operação valida que o registro pertence à conta informada antes de
 * ler/alterar. Quem garante que o usuário participa da conta é o
 * `AccountMemberGuard` na camada de rota. Subclasses só precisam informar o
 * delegate e como montar os dados de criação.
 *
 * @example
 * class CategoriesService extends BaseCrudService<Category, CreateDto, UpdateDto> {
 *   constructor(prisma: PrismaService) { super(prisma.category, "Categoria"); }
 *   protected toCreateData(accountId, dto) { return { ...dto, accountId }; }
 * }
 */
export abstract class BaseCrudService<
  T extends AccountEntity,
  CreateDto,
  UpdateDto,
> {
  protected constructor(
    protected readonly delegate: PrismaDelegate<T>,
    protected readonly entityName: string = "Registro",
  ) {}

  /** Relations a incluir (override opcional). */
  protected include(): unknown {
    return undefined;
  }

  /** Ordenação padrão das listagens (override opcional). */
  protected orderBy(): unknown {
    return undefined;
  }

  /** Monta os dados de criação a partir do DTO + conta. */
  protected abstract toCreateData(accountId: string, dto: CreateDto): unknown;

  /** Monta os dados de atualização (override opcional). */
  protected toUpdateData(dto: UpdateDto): unknown {
    return dto;
  }

  list(accountId: string): Promise<T[]> {
    return this.delegate.findMany({
      where: { accountId },
      include: this.include(),
      orderBy: this.orderBy(),
    });
  }

  async findOne(accountId: string, id: string): Promise<T> {
    const row = await this.delegate.findUnique({
      where: { id },
      include: this.include(),
    });
    if (!row || row.accountId !== accountId)
      throw new NotFoundException(`${this.entityName} não encontrado(a)`);
    return row;
  }

  create(accountId: string, dto: CreateDto): Promise<T> {
    return this.delegate.create({
      data: this.toCreateData(accountId, dto),
      include: this.include(),
    });
  }

  async update(accountId: string, id: string, dto: UpdateDto): Promise<T> {
    await this.findOne(accountId, id); // garante posse
    return this.delegate.update({
      where: { id },
      data: this.toUpdateData(dto),
      include: this.include(),
    });
  }

  async remove(accountId: string, id: string): Promise<void> {
    await this.findOne(accountId, id); // garante posse
    await this.delegate.delete({ where: { id } });
  }
}
