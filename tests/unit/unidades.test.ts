import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// unidades.js é um script do navegador (sem export). Aqui carregamos o
// arquivo e pegamos a função para testar, do mesmo jeito que o navegador faz.
const codigo = readFileSync(
  fileURLToPath(new URL('../../public/unidades.js', import.meta.url)),
  'utf-8',
);
const celsiusParaFahrenheit = new Function(
  `${codigo}\nreturn celsiusParaFahrenheit;`,
)() as (celsius: number) => number;

describe('celsiusParaFahrenheit', () => {
  it('converte 0 °C para 32 °F', () => {
    expect(celsiusParaFahrenheit(0)).toBe(32);
  });

  it('converte 100 °C para 212 °F', () => {
    expect(celsiusParaFahrenheit(100)).toBe(212);
  });

  it('converte -40 °C para -40 °F', () => {
    expect(celsiusParaFahrenheit(-40)).toBe(-40);
  });

  it('converte 25 °C para 77 °F', () => {
    expect(celsiusParaFahrenheit(25)).toBe(77);
  });
});
