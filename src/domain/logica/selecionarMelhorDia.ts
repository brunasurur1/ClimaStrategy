import type { CondicoesClimaticas } from '../interfaces/CondicoesClimaticas';
import type { ResultadoAvaliacao } from './IEstrategia';

/**
 * Previsão de um dia já avaliada pela estratégia da atividade.
 * É o formato produzido por `ObterPrevisaoDoCard` para cada dia.
 */
export interface PrevisaoDiaAvaliada {
  data?: string;
  dadosClima: CondicoesClimaticas;
  resultado: ResultadoAvaliacao;
}

/**
 * Dia recomendado para a atividade. Carrega apenas a data: os motivos
 * de cada dia continuam visíveis na lista de previsão (camada de
 * apresentação), então não é preciso repetir o motivo aqui.
 */
export interface DiaRecomendado {
  data?: string;
}

/**
 * Escolhe o melhor dia para a atividade entre a previsão já avaliada.
 *
 * Regra: o melhor dia é o PRIMEIRO dia classificado como apropriado.
 * A previsão chega ordenada por dia (um registro por dia, às 12:00 UTC),
 * então o primeiro apropriado é também o mais cedo — cobrindo o critério
 * de desempate. Quando nenhum dia é apropriado (ou a lista está vazia),
 * não há recomendação e o retorno é `null`.
 */
export function selecionarMelhorDia(
  dias: PrevisaoDiaAvaliada[],
): DiaRecomendado | null {
  const melhor = dias.find((dia) => dia.resultado.apropriado);

  if (!melhor) {
    return null;
  }

  return { data: melhor.data };
}
