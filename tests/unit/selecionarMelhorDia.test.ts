import { describe, expect, it } from 'vitest';
import {
  selecionarMelhorDia,
  type PrevisaoDiaAvaliada,
} from '../../src/domain/logica/selecionarMelhorDia';
import type { MotivoAvaliacao } from '../../src/domain/logica/IEstrategia';

function dia(
  data: string,
  apropriado: boolean,
  motivo: MotivoAvaliacao = apropriado ? 'FAVORAVEL' : 'CHUVA_FORTE',
): PrevisaoDiaAvaliada {
  return {
    data,
    dadosClima: {
      temperatura: 25,
      umidade: 50,
      velocidadeVento: 10,
      probabilidadeChuva: apropriado ? 0 : 80,
    },
    resultado: { apropriado, motivo },
  };
}

describe('selecionarMelhorDia', () => {
  it('escolhe o primeiro dia apropriado mesmo havendo outro apropriado depois', () => {
    const dias = [
      dia('2026-12-01 12:00:00', false),
      dia('2026-12-02 12:00:00', true),
      dia('2026-12-03 12:00:00', true),
    ];

    expect(selecionarMelhorDia(dias)).toEqual({ data: '2026-12-02 12:00:00' });
  });

  it('com dias 3 e 5 apropriados, recomenda o dia 3 (critério da issue)', () => {
    const dias = [
      dia('2026-12-01 12:00:00', false),
      dia('2026-12-02 12:00:00', false),
      dia('2026-12-03 12:00:00', true),
      dia('2026-12-04 12:00:00', false),
      dia('2026-12-05 12:00:00', true),
    ];

    expect(selecionarMelhorDia(dias)).toEqual({ data: '2026-12-03 12:00:00' });
  });

  it('retorna null quando nenhum dia é apropriado', () => {
    const dias = [
      dia('2026-12-01 12:00:00', false),
      dia('2026-12-02 12:00:00', false, 'VENTO_FORTE'),
    ];

    expect(selecionarMelhorDia(dias)).toBeNull();
  });

  it('retorna null quando a lista está vazia', () => {
    expect(selecionarMelhorDia([])).toBeNull();
  });
});
