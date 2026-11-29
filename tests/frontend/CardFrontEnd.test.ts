import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
// @ts-expect-error módulo ES em JavaScript puro do frontend
import { criarElementoCard } from '../../public/js/render.js';
// @ts-expect-error módulo ES em JavaScript puro do frontend
import { criarClienteApi } from '../../public/js/api.js';
// @ts-expect-error módulo ES em JavaScript puro do frontend
import { criarControladorModais } from '../../public/js/modais.js';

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
});

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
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

describe('Segurança contra XSS e tratamento de erros no frontend', () => {
  it('escapa payloads HTML em cidade e condicaoAtual sem criar elementos injetados', () => {
    const payloadXss = '<img src=x onerror="window.__xss=true">';

    const card = renderizarCard({
      cidade: payloadXss,
      condicaoAtual: payloadXss,
    });

    expect(card.querySelector('h3')?.textContent).toBe(payloadXss);
    expect(card.querySelector('.frase-condicao')?.textContent).toBe(payloadXss);
    expect(card.querySelectorAll('img')).toHaveLength(1);
  });

  it('lança erro quando excluirCard ou atualizarCard recebe resposta !res.ok', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
        json: async () => ({ message: 'Card não encontrado.' }),
      }),
    );

    const api = criarClienteApi('http://localhost:3000');

    await expect(api.excluirCard('id-inexistente')).rejects.toThrow(
      'Card não encontrado.',
    );
    await expect(api.atualizarCard('id-inexistente')).rejects.toThrow(
      'Card não encontrado.',
    );
  });

  it('exibe mensagem de erro no modal e resolve confirmação com IDs corrigidos', async () => {
    document.body.innerHTML = `
      <div id="modal-erro" style="display: none;">
        <h2 id="modal-erro-titulo"></h2>
        <p id="modal-erro-mensagem"></p>
        <button id="modal-erro-close"></button>
      </div>
      <div id="modalConfirm" style="display: none;">
        <h2 id="modalConfirmTitulo"></h2>
        <p id="modalConfirmMensagem"></p>
        <button id="btnConfirmCancelar">Cancelar</button>
        <button id="btnConfirmOk">Excluir</button>
      </div>
    `;

    const modais = criarControladorModais();
    modais.mostrarErro('Erro ao Excluir Card', 'Falha na exclusão.');

    expect(document.getElementById('modal-erro')?.style.display).toBe('flex');
    expect(document.getElementById('modal-erro-mensagem')?.textContent).toBe(
      'Falha na exclusão.',
    );

    const promessaConfirmacao = modais.abrirConfirmacao(
      'Excluir card',
      'Deseja continuar?',
    );
    (document.getElementById('btnConfirmOk') as HTMLButtonElement).click();

    await expect(promessaConfirmacao).resolves.toBe(true);
  });
});
