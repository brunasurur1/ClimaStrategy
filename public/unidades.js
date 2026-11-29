// Conversão de temperatura usada pelo front (°C -> °F).
// Função pura, testada em tests/unit/unidades.test.ts.
export function celsiusParaFahrenheit(celsius) {
  return (celsius * 9) / 5 + 32;
}
