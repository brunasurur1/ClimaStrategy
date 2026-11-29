import { Prisma } from '@prisma/client';
import { CardNaoEncontrado } from '../domain/erros/ErrosDeDominio';
import type {
  Card,
  CardComAtividade,
  CardRepository,
  DadosDoCard,
} from '../domain/interfaces/CardRepository';

function ehRegistroNaoEncontrado(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2025'
  );
}

export class PrismaCardRepository implements CardRepository {
  constructor(private readonly db: Prisma.TransactionClient) {}

  async criar(dados: DadosDoCard): Promise<Card> {
    return this.db.card.create({ data: dados });
  }

  async atualizar(
    id: string,
    dados: Omit<DadosDoCard, 'atividadeId'>,
  ): Promise<Card> {
    try {
      return await this.db.card.update({ where: { id }, data: dados });
    } catch (error) {
      if (ehRegistroNaoEncontrado(error)) {
        throw new CardNaoEncontrado();
      }
      throw error;
    }
  }

  async remover(id: string): Promise<void> {
    try {
      await this.db.card.delete({ where: { id } });
    } catch (error) {
      if (ehRegistroNaoEncontrado(error)) {
        throw new CardNaoEncontrado();
      }
      throw error;
    }
  }

  async buscarPorId(id: string): Promise<CardComAtividade | null> {
    return this.db.card.findUnique({
      where: { id },
      include: { atividade: true },
    });
  }

  async buscarPorCidadeEAtividade(
    cidade: string,
    atividadeId: string,
  ): Promise<Card | null> {
    return this.db.card.findFirst({ where: { cidade, atividadeId } });
  }

  async listar(): Promise<CardComAtividade[]> {
    return this.db.card.findMany({
      include: { atividade: true },
      orderBy: { createdAt: 'desc' },
    });
  }
}
