import type { CardRepository } from '../interfaces/CardRepository';
import type { ProvedorClima } from '../interfaces/ProvedorClima';
import { SeletorDeEstrategia } from '../logica/SeletorDeEstrategia';
import { formatarHorarioSaoPaulo } from '../logica/fusoSaoPaulo';
import { CardNaoEncontrado } from '../erros/ErrosDeDominio';

/**
 * Busca todas as faixas de 3 horas de um dia escolhido para a cidade de um card
 * e aplica a estratégia da atividade a cada horário (no fuso de São Paulo).
 */
export class ObterPrevisaoPorHoraDoCard {
  constructor(
    private readonly clima: ProvedorClima,
    private readonly cards: CardRepository,
    private readonly seletorDeEstrategia: SeletorDeEstrategia = new SeletorDeEstrategia(),
  ) {}

  async executar(id: string, dia: string) {
    const card = await this.cards.buscarPorId(id);

    if (!card) {
      throw new CardNaoEncontrado();
    }

    const previsoesHorarias = this.clima.buscarPrevisaoPorHora
      ? await this.clima.buscarPrevisaoPorHora(card.cidade, dia)
      : [];

    const faixas = previsoesHorarias.map((dadosFaixa) => {
      const resultado = this.seletorDeEstrategia.processar(
        card.atividade.chave,
        dadosFaixa,
      );

      return {
        data: dadosFaixa.data,
        horarioSaoPaulo: dadosFaixa.data
          ? formatarHorarioSaoPaulo(dadosFaixa.data)
          : '',
        dadosClima: dadosFaixa,
        resultado: {
          apropriado: resultado.apropriado,
          motivo: resultado.motivo,
        },
      };
    });

    return { dia, faixas };
  }
}