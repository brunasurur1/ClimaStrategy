import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const codigoFrontend = readFileSync(
  resolve(process.cwd(), 'public/script.js'),
  'utf8',
);

interface CardTeste {
  id: string;
  cidade: string;
  atividade: {
    nome: string;
  };
  temperatura: number;
  umidade: number;
  velocidadeVento: number;
  precipitacaoProbabilidade: number;
  condicaoAtual?: string | null;
}

type CriarElementoCard = (card: CardTeste) => HTMLElement;

let criarElementoCard: CriarElementoCard;

const cardBase: CardTeste = {
  id: 'card-teste',
  cidade: 'São Paulo',
  atividade: {
    nome: 'Correr',
  },
  temperatura: 25,
  umidade: 60,
  velocidadeVento: 10,
  precipitacaoProbabilidade: 70,
  condicaoAtual: 'CHUVA_FORTE',
};

beforeEach(() => {
  document.body.innerHTML = '';

  // Carrega o script real do frontend sem iniciar
  // as requisições automáticas do DOMContentLoaded.
  const documentoTeste = {
    createElement: document.createElement.bind(document),
    addEventListener: () => {},
  };

  criarElementoCard = new Function(
    'document',
    `${codigoFrontend}\nreturn criarElementoCard;`,
  )(documentoTeste);
});

afterEach(() => {
  document.body.innerHTML = '';
});

function renderizarCard(alteracoes: Partial<CardTeste> = {}): HTMLElement {
  const card = criarElementoCard({
    ...cardBase,
    ...alteracoes,
  });

  document.body.appendChild(card);

  return card;
}

describe('Exibição do motivo da recomendação no card', () => {
  it('exibe o motivo de chuva forte no card', () => {
    const card = renderizarCard({
      condicaoAtual: 'CHUVA_FORTE',
    });

    expect(card.querySelector('.card-motivo')?.textContent).toBe(
      'Motivo: Probabilidade de chuva acima do limite.',
    );

    expect(
      card.querySelector('.card-condicao')?.classList.contains('inapropriado'),
    ).toBe(true);
  });

  it('exibe o motivo de calor excessivo', () => {
    const card = renderizarCard({
      temperatura: 35,
      precipitacaoProbabilidade: 0,
      condicaoAtual: 'CALOR_EXCESSIVO',
    });

    expect(card.querySelector('.card-motivo')?.textContent).toBe(
      'Motivo: Temperatura acima do limite.',
    );
  });

  it('exibe o motivo de frio para praia', () => {
    const card = renderizarCard({
      atividade: { nome: 'Praia/Piscina' },
      temperatura: 20,
      precipitacaoProbabilidade: 0,
      condicaoAtual: 'FRIO',
    });

    expect(card.querySelector('.card-motivo')?.textContent).toBe(
      'Motivo: Temperatura abaixo do limite.',
    );
  });

  it('exibe o motivo de vento forte para piquenique', () => {
    const card = renderizarCard({
      atividade: { nome: 'Piquenique' },
      velocidadeVento: 25,
      precipitacaoProbabilidade: 0,
      condicaoAtual: 'VENTO_FORTE',
    });

    expect(card.querySelector('.card-motivo')?.textContent).toBe(
      'Motivo: Velocidade do vento acima do limite.',
    );
  });

  it('exibe o motivo de condições favoráveis', () => {
    const card = renderizarCard({
      precipitacaoProbabilidade: 0,
      condicaoAtual: 'FAVORAVEL',
    });

    expect(card.querySelector('.card-motivo')?.textContent).toBe(
      'Motivo: Condições climáticas favoráveis.',
    );

    expect(
      card.querySelector('.card-condicao')?.classList.contains('apropriado'),
    ).toBe(true);
  });
});

describe('Fallback da recomendação no card', () => {
  it('preserva a frase original dos cards antigos', () => {
    const fraseOriginal = '🏃‍♂️ Clima perfeito para sua corrida! Aproveite.';

    const card = renderizarCard({
      condicaoAtual: fraseOriginal,
    });

    expect(card.querySelector('.frase-condicao')?.textContent).toBe(
      fraseOriginal,
    );

    expect(card.querySelector('.card-motivo')).toBeNull();

    expect(
      card.querySelector('.card-condicao')?.classList.contains('neutro'),
    ).toBe(true);
  });

  it.each([undefined, null, '', '   '])(
    'exibe uma mensagem padrão quando o motivo é %s',
    (motivo) => {
      const card = renderizarCard({
        condicaoAtual: motivo,
      });

      expect(card.querySelector('.frase-condicao')?.textContent).toBe(
        'Recomendação climática indisponível.',
      );

      expect(card.querySelector('.card-motivo')).toBeNull();
    },
  );
});
