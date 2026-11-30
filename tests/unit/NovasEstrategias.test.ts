import { describe, it, expect } from 'vitest';
import {
  EstrategiaAcampamento,
  EstrategiaCiclismo,
  EstrategiaTrilha,
} from '../../src/domain/logica/EstrategiasConcretas';
import type { CondicoesClimaticas } from '../../src/domain/interfaces/CondicoesClimaticas';

const climaBase: CondicoesClimaticas = {
  temperatura: 22,
  umidade: 55,
  velocidadeVento: 12,
  probabilidadeChuva: 10,
  data: '2026-11-30',
};

describe('EstrategiaCiclismo', () => {
  const estrategia = new EstrategiaCiclismo();

  it('retorna FAVORAVEL dentro dos limites', () => {
    expect(estrategia.avaliar(climaBase)).toEqual({
      apropriado: true,
      motivo: 'FAVORAVEL',
    });
  });

  it('retorna CHUVA_FORTE quando probabilidadeChuva > 40', () => {
    expect(
      estrategia.avaliar({ ...climaBase, probabilidadeChuva: 41 }),
    ).toEqual({ apropriado: false, motivo: 'CHUVA_FORTE' });
  });

  it('retorna VENTO_FORTE quando velocidadeVento > 25', () => {
    expect(
      estrategia.avaliar({ ...climaBase, velocidadeVento: 26 }),
    ).toEqual({ apropriado: false, motivo: 'VENTO_FORTE' });
  });

  it('retorna CALOR_EXCESSIVO quando temperatura > 32', () => {
    expect(estrategia.avaliar({ ...climaBase, temperatura: 33 })).toEqual({
      apropriado: false,
      motivo: 'CALOR_EXCESSIVO',
    });
  });
});

describe('EstrategiaTrilha', () => {
  const estrategia = new EstrategiaTrilha();

  it('retorna FAVORAVEL dentro dos limites', () => {
    expect(estrategia.avaliar(climaBase)).toEqual({
      apropriado: true,
      motivo: 'FAVORAVEL',
    });
  });

  it('retorna CHUVA_FORTE quando probabilidadeChuva > 30', () => {
    expect(
      estrategia.avaliar({ ...climaBase, probabilidadeChuva: 31 }),
    ).toEqual({ apropriado: false, motivo: 'CHUVA_FORTE' });
  });

  it('retorna VENTO_FORTE quando velocidadeVento > 30', () => {
    expect(
      estrategia.avaliar({ ...climaBase, velocidadeVento: 31 }),
    ).toEqual({ apropriado: false, motivo: 'VENTO_FORTE' });
  });

  it('retorna FRIO quando temperatura < 12', () => {
    expect(estrategia.avaliar({ ...climaBase, temperatura: 11 })).toEqual({
      apropriado: false,
      motivo: 'FRIO',
    });
  });
});

describe('EstrategiaAcampamento', () => {
  const estrategia = new EstrategiaAcampamento();

  it('retorna FAVORAVEL dentro dos limites', () => {
    expect(estrategia.avaliar(climaBase)).toEqual({
      apropriado: true,
      motivo: 'FAVORAVEL',
    });
  });

  it('retorna CHUVA_FORTE quando probabilidadeChuva > 30', () => {
    expect(
      estrategia.avaliar({ ...climaBase, probabilidadeChuva: 31 }),
    ).toEqual({ apropriado: false, motivo: 'CHUVA_FORTE' });
  });

  it('retorna VENTO_FORTE quando velocidadeVento > 25', () => {
    expect(
      estrategia.avaliar({ ...climaBase, velocidadeVento: 26 }),
    ).toEqual({ apropriado: false, motivo: 'VENTO_FORTE' });
  });

  it('retorna FRIO quando temperatura < 10', () => {
    expect(estrategia.avaliar({ ...climaBase, temperatura: 9 })).toEqual({
      apropriado: false,
      motivo: 'FRIO',
    });
  });
});