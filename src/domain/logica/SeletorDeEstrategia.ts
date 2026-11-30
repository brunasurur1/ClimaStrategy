import type { IEstrategia, ResultadoAvaliacao } from './IEstrategia';
import type { CondicoesClimaticas } from '../interfaces/CondicoesClimaticas';
import { EstrategiaNaoRegistradaError } from './EstrategiaNaoRegistradaError';

import {
  EstrategiaAcampamento,
  EstrategiaCiclismo,
  EstrategiaCorrer,
  EstrategiaPiquenique,
  EstrategiaPraia,
  EstrategiaTrilha,
} from './EstrategiasConcretas';

/**
 * Seleciona e aplica a estratégia de avaliação a partir da chave
 * estável da atividade.
 *
 * O roteamento é feito por um registry (Map chave → estratégia),
 * em vez de um switch sobre o nome exibido. Adicionar uma atividade
 * é apenas criar a classe de estratégia e registrá-la aqui ou via
 * `registrar()` — sem tocar em nenhum condicional (Open/Closed).
 */
export class SeletorDeEstrategia {
  private readonly estrategias: Map<string, IEstrategia> = new Map<
    string,
    IEstrategia
  >([
    ['correr', new EstrategiaCorrer()],
    ['praia', new EstrategiaPraia()],
    ['piquenique', new EstrategiaPiquenique()],
    ['ciclismo', new EstrategiaCiclismo()],
    ['trilha', new EstrategiaTrilha()],
    ['acampamento', new EstrategiaAcampamento()],
  ]);

  /**
   * Registra dinamicamente uma estratégia no registry para a `chave` informada.
   */
  public registrar(chave: string, estrategia: IEstrategia): this {
    this.estrategias.set(chave, estrategia);
    return this;
  }

  /**
   * Avalia o clima aplicando a estratégia registrada para a `chave`.
   * Lança `EstrategiaNaoRegistradaError` se não houver estratégia.
   */
  public processar(
    chave: string,
    clima: CondicoesClimaticas,
  ): ResultadoAvaliacao {
    const estrategia = this.estrategias.get(chave);

    if (!estrategia) {
      throw new EstrategiaNaoRegistradaError(chave);
    }

    return estrategia.avaliar(clima);
  }
}