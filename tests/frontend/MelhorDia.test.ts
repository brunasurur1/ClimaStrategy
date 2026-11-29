import { describe, it, expect } from 'vitest';
// @ts-expect-error módulo ES em JavaScript puro do frontend
import {
  criarLinhaMelhorDia,
  formatarDataPrevisao,
  // @ts-expect-error módulo ES em JavaScript puro do frontend
} from '../../public/js/render.js';

describe('formatarDataPrevisao', () => {
  it('formata a data como dia da semana, dia e mês por extenso', () => {
    // 2026-11-30 é uma segunda-feira.
    const texto = formatarDataPrevisao('2026-11-30 12:00:00');
    expect(texto).toBe('segunda-feira, 30 de novembro');
  });
});

describe('criarLinhaMelhorDia', () => {
  it('usa "na" para um dia de semana (segunda-feira)', () => {
    const linha = criarLinhaMelhorDia(
      { data: '2026-11-30 12:00:00' },
      'Praia/Piscina',
    );
    expect(linha.textContent).toBe(
      'O melhor dia para Praia/Piscina é na segunda-feira, dia 30 de novembro.',
    );
  });

  it('usa "no" para o fim de semana (sábado)', () => {
    // 2026-12-05 é um sábado.
    const linha = criarLinhaMelhorDia(
      { data: '2026-12-05 12:00:00' },
      'Correr',
    );
    expect(linha.textContent).toBe(
      'O melhor dia para Correr é no sábado, dia 5 de dezembro.',
    );
  });

  it('usa "no" para o domingo', () => {
    // 2026-12-06 é um domingo.
    const linha = criarLinhaMelhorDia(
      { data: '2026-12-06 12:00:00' },
      'Piquenique',
    );
    expect(linha.textContent).toContain('é no domingo,');
  });

  it('mostra a mensagem alternativa quando não há dia recomendado', () => {
    const linha = criarLinhaMelhorDia(null, 'Praia/Piscina');
    expect(linha.textContent).toBe(
      'Nenhum dia recomendado para Praia/Piscina nos próximos dias.',
    );
  });
});
