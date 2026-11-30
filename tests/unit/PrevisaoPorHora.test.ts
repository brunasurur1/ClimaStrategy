import { describe, it, expect, afterEach } from 'vitest';
import { formatarHorarioSaoPaulo } from '../../src/domain/logica/fusoSaoPaulo';
import { ObterPrevisaoPorHoraDoCard } from '../../src/domain/casos-de-uso/ObterPrevisaoPorHoraDoCard';
import type { CardRepository } from '../../src/domain/interfaces/CardRepository';
import type { ProvedorClima } from '../../src/domain/interfaces/ProvedorClima';

describe('Previsão por hora e fuso de São Paulo', () => {
  const tzOriginal = process.env.TZ;

  afterEach(() => {
    process.env.TZ = tzOriginal;
  });

  it('mantém o mesmo horário no fuso de São Paulo independentemente do fuso do computador', () => {
    const instanteUtc = '2026-12-01T15:00:00.000Z'; // 12:00 em America/Sao_Paulo (UTC-3)

    process.env.TZ = 'America/Sao_Paulo';
    const horarioEmSaoPaulo = formatarHorarioSaoPaulo(instanteUtc);

    process.env.TZ = 'Asia/Tokyo';
    const horarioComComputadorEmToquio = formatarHorarioSaoPaulo(instanteUtc);

    expect(horarioEmSaoPaulo).toBe('12:00');
    expect(horarioComComputadorEmToquio).toBe('12:00');
    expect(horarioComComputadorEmToquio).toBe(horarioEmSaoPaulo);
  });

  it('aplica a estratégia da atividade em cada faixa de 3 horas do dia escolhido', async () => {
    const fakeCards = {
      buscarPorId: async () => ({
        id: 'card-1',
        cidade: 'São José dos Campos',
        atividade: { id: 'ativ-1', nome: 'Correr', chave: 'correr' },
      }),
    } as unknown as CardRepository;

    const fakeClima: ProvedorClima = {
      buscarClima: async () => {
        throw new Error('não usado');
      },
      buscarPrevisaoFutura: async () => [],
      buscarPrevisaoPorHora: async () => [
        {
          temperatura: 22,
          umidade: 60,
          velocidadeVento: 10,
          probabilidadeChuva: 10,
          data: '2026-12-01T12:00:00.000Z', // 09:00 SP -> FAVORAVEL
        },
        {
          temperatura: 33,
          umidade: 45,
          velocidadeVento: 12,
          probabilidadeChuva: 10,
          data: '2026-12-01T18:00:00.000Z', // 15:00 SP -> CALOR_EXCESSIVO
        },
      ],
    };

    const casoDeUso = new ObterPrevisaoPorHoraDoCard(fakeClima, fakeCards);
    const resultado = await casoDeUso.executar('card-1', '2026-12-01');

    expect(resultado.dia).toBe('2026-12-01');
    expect(resultado.faixas).toHaveLength(2);
    expect(resultado.faixas[0].horarioSaoPaulo).toBe('09:00');
    expect(resultado.faixas[0].resultado).toEqual({
      apropriado: true,
      motivo: 'FAVORAVEL',
    });
    expect(resultado.faixas[1].horarioSaoPaulo).toBe('15:00');
    expect(resultado.faixas[1].resultado).toEqual({
      apropriado: false,
      motivo: 'CALOR_EXCESSIVO',
    });
  });
});