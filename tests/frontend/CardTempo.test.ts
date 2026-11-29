import { describe, it, expect, beforeEach, afterEach } from 'vitest';
// @ts-expect-error módulo ES em JavaScript puro do frontend
import { criarElementoCard } from '../../public/js/render.js';

const haQuantoTempo = (horas: number) =>
  new Date(Date.now() - horas * 60 * 60 * 1000).toISOString();

const criarCard = (horasAtras: number) => ({
  id: 'card-tempo',
  cidade: 'São Paulo',
  atividade: { nome: 'Correr' },
  temperatura: 25,
  umidade: 60,
  velocidadeVento: 10,
  precipitacaoProbabilidade: 20,
  condicaoAtual: 'FAVORAVEL',
  updatedAt: haQuantoTempo(horasAtras),
});

beforeEach(() => {
  document.body.innerHTML = '';
});

afterEach(() => {
  document.body.innerHTML = '';
});

describe('aviso de dados antigos no card', () => {
  it('mostra o aviso quando o card tem 4 horas', () => {
    const elemento = criarElementoCard(criarCard(4));
    expect(elemento.querySelector('.aviso-dados-antigos')).not.toBeNull();
  });

  it('não mostra o aviso quando o card tem 1 hora', () => {
    const elemento = criarElementoCard(criarCard(1));
    expect(elemento.querySelector('.aviso-dados-antigos')).toBeNull();
  });

  it('mostra "atualizado há X" com base em updatedAt', () => {
    const elemento = criarElementoCard(criarCard(2));
    const texto = elemento.querySelector('.card-atualizacao')?.textContent;
    expect(texto).toContain('atualizado há 2 h');
  });
});
