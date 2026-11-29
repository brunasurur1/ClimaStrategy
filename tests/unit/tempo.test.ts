import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// tempo.js é um script do navegador (sem export). Aqui carregamos o
// arquivo e pegamos as funções para testar, do mesmo jeito que o navegador faz.
const codigo = readFileSync(
  fileURLToPath(new URL('../../public/tempo.js', import.meta.url)),
  'utf-8',
);
const { textoAtualizadoHa, dadosEstaoAntigos } = new Function(
  `${codigo}\nreturn { textoAtualizadoHa, dadosEstaoAntigos };`,
)() as {
  textoAtualizadoHa: (data: string, agora?: Date) => string;
  dadosEstaoAntigos: (data: string, agora?: Date) => boolean;
};

const agora = new Date('2026-11-29T12:00:00Z');
const haQuantoTempo = (horas: number) =>
  new Date(agora.getTime() - horas * 60 * 60 * 1000).toISOString();

describe('dadosEstaoAntigos', () => {
  it('mostra o aviso quando o card tem 4 horas', () => {
    expect(dadosEstaoAntigos(haQuantoTempo(4), agora)).toBe(true);
  });

  it('não mostra o aviso quando o card tem 1 hora', () => {
    expect(dadosEstaoAntigos(haQuantoTempo(1), agora)).toBe(false);
  });

  it('mostra o aviso exatamente a partir de 3 horas', () => {
    expect(dadosEstaoAntigos(haQuantoTempo(3), agora)).toBe(true);
  });
});

describe('textoAtualizadoHa', () => {
  it('mostra minutos quando passou menos de uma hora', () => {
    expect(textoAtualizadoHa(haQuantoTempo(0.5), agora)).toBe(
      'atualizado há 30 min',
    );
  });

  it('mostra horas quando passou algumas horas', () => {
    expect(textoAtualizadoHa(haQuantoTempo(2), agora)).toBe(
      'atualizado há 2 h',
    );
  });

  it('mostra dias quando passou um dia ou mais', () => {
    expect(textoAtualizadoHa(haQuantoTempo(26), agora)).toBe(
      'atualizado há 1 d',
    );
  });
});
