import { describe, it, expect } from 'vitest';
import { SeletorDeEstrategia } from '../../src/domain/logica/SeletorDeEstrategia';
import { EstrategiaNaoRegistradaError } from '../../src/domain/logica/EstrategiaNaoRegistradaError';
import { criarResultado } from '../../src/domain/logica/IEstrategia';
import type { CondicoesClimaticas } from '../../src/domain/interfaces/CondicoesClimaticas';

describe('SeletorDeEstrategia', () => {
  const seletor = new SeletorDeEstrategia();

  const climaBase: CondicoesClimaticas = {
    temperatura: 25,
    umidade: 60,
    velocidadeVento: 10,
    probabilidadeChuva: 0,
    data: '2026-11-25',
  };

  const favoravel = { apropriado: true, motivo: 'FAVORAVEL' };

  it.each(['correr', 'praia', 'piquenique', 'ciclismo', 'trilha', 'acampamento'])(
    'seleciona a estratégia registrada pela chave "%s"',
    (chave) => {
      expect(seletor.processar(chave, climaBase)).toEqual(favoravel);
    },
  );

  it('permite registrar uma nova atividade no registry e aplicar sua recomendação', () => {
    const seletorCustomizado = new SeletorDeEstrategia();
    seletorCustomizado.registrar('surf', {
      avaliar: (clima) =>
        clima.velocidadeVento > 35
          ? criarResultado('VENTO_FORTE')
          : criarResultado('FAVORAVEL'),
    });

    expect(seletorCustomizado.processar('surf', climaBase)).toEqual(favoravel);
    expect(
      seletorCustomizado.processar('surf', {
        ...climaBase,
        velocidadeVento: 40,
      }),
    ).toEqual({ apropriado: false, motivo: 'VENTO_FORTE' });
  });

  it('aplica a estratégia escolhida ao clima (praia com frio é FRIO)', () => {
    expect(
      seletor.processar('praia', { ...climaBase, temperatura: 18 }),
    ).toEqual({ apropriado: false, motivo: 'FRIO' });
  });

  it('lança EstrategiaNaoRegistradaError para chave não registrada', () => {
    expect(() => seletor.processar('futebol', climaBase)).toThrow(
      EstrategiaNaoRegistradaError,
    );
  });

  it('não reconhece o nome exibido como chave (roteia só por chave)', () => {
    expect(() => seletor.processar('Praia/Piscina', climaBase)).toThrow(
      EstrategiaNaoRegistradaError,
    );
  });
});