import { describe, it, expect } from 'vitest';
import { celsiusParaFahrenheit } from '../../public/unidades.js';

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
