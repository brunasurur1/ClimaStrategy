// Conversão de temperatura usada pelo front (°C -> °F).
// Função simples e global, testada em tests/unit/unidades.test.ts.
function celsiusParaFahrenheit(celsius) {
  return (celsius * 9) / 5 + 32;
}
