import axios from 'axios';
import {
  CidadeNaoEncontrada,
  ProvedorIndisponivel,
} from '../domain/erros/ErrosDeDominio';
import type { CondicoesClimaticas } from '../domain/interfaces/CondicoesClimaticas';
import type { ProvedorClima } from '../domain/interfaces/ProvedorClima';
import {
  obterDiaEmSaoPaulo,
  parseInstanteUtc,
} from '../domain/logica/fusoSaoPaulo';

const MS_PARA_KMH = 3.6;
const TIMEOUT_MS = 5000;

interface ItemForecast {
  dt_txt: string;
  main: { temp: number; humidity: number };
  wind: { speed: number };
  pop: number;
}

interface RespostaForecast {
  list: ItemForecast[];
  city: { name: string };
}

export class OpenWeatherClient implements ProvedorClima {
  private readonly apiKey: string;
  private readonly baseUrl = 'https://api.openweathermap.org/data/2.5/forecast';

  constructor(private readonly timeoutMs: number = TIMEOUT_MS) {
    if (!process.env.OPENWEATHER_API_KEY) {
      throw new Error('API Key do OpenWeather não configurada no .env');
    }
    this.apiKey = process.env.OPENWEATHER_API_KEY;
  }

  /**
   * Busca o clima atual da cidade (primeiro registro do /forecast, que
   * é o endpoint que fornece 'pop', a probabilidade de precipitação).
   */
  async buscarClima(
    cidade: string,
  ): Promise<{ dados: CondicoesClimaticas; nomeCidade: string }> {
    const resposta = await this.buscarForecast(cidade);

    return {
      dados: this.paraCondicoes(resposta.list[0]),
      nomeCidade: resposta.city.name,
    };
  }

  /** Busca a previsão dos próximos dias (um registro por dia, às 12:00). */
  async buscarPrevisaoFutura(cidade: string): Promise<CondicoesClimaticas[]> {
    const resposta = await this.buscarForecast(cidade);

    const previsoesDiarias: CondicoesClimaticas[] = [];
    const diasProcessados = new Set<string>();

    // O 'list' contém previsões a cada 3h, em UTC, no formato "YYYY-MM-DD HH:MM:SS".
    // Lemos o texto direto, sem Date, para o resultado não depender do fuso do computador.
    for (const previsao of resposta.list) {
      const [dia, hora] = previsao.dt_txt.split(' ');

      // Só o registro do meio-dia (12:00 UTC) de um dia ainda não adicionado
      if (hora.startsWith('12:') && !diasProcessados.has(dia)) {
        diasProcessados.add(dia);

        previsoesDiarias.push({
          ...this.paraCondicoes(previsao),
          // Data para o frontend saber o dia
          data: previsao.dt_txt,
        });
      }
    }

    return previsoesDiarias;
  }

  /**
   * Busca todas as faixas de 3 horas de um dia específico (`YYYY-MM-DD`)
   * considerando o dia civil no fuso de São Paulo.
   */
  async buscarPrevisaoPorHora(
    cidade: string,
    dia: string,
  ): Promise<CondicoesClimaticas[]> {
    const resposta = await this.buscarForecast(cidade);

    const faixas: CondicoesClimaticas[] = [];

    for (const previsao of resposta.list) {
      const instante = parseInstanteUtc(previsao.dt_txt);
      const diaSaoPaulo = obterDiaEmSaoPaulo(instante);

      if (diaSaoPaulo === dia) {
        faixas.push({
          ...this.paraCondicoes(previsao),
          data: instante.toISOString(),
        });
      }
    }

    return faixas;
  }

  /** Única chamada HTTP à OpenWeather, usada pelos métodos públicos. */
  private async buscarForecast(cidade: string): Promise<RespostaForecast> {
    try {
      const resposta = await axios.get<RespostaForecast>(this.baseUrl, {
        params: {
          q: cidade,
          appid: this.apiKey,
          units: 'metric', // Para temperatura em Celsius
          lang: 'pt_br',
        },
        timeout: this.timeoutMs,
      });

      return resposta.data;
    } catch (error) {
      console.error(
        'Erro ao consultar OpenWeather:',
        this.mensagemDeErro(error),
      );

      if (axios.isAxiosError(error) && error.response?.status === 404) {
        throw new CidadeNaoEncontrada();
      }

      throw new ProvedorIndisponivel();
    }
  }

  /** Único mapeamento da resposta da OpenWeather para o nosso domínio. */
  private paraCondicoes(item: ItemForecast): CondicoesClimaticas {
    return {
      temperatura: item.main.temp,
      umidade: item.main.humidity,
      velocidadeVento: item.wind.speed * MS_PARA_KMH,
      probabilidadeChuva: item.pop * 100,
    };
  }

  private mensagemDeErro(error: unknown): string {
    if (axios.isAxiosError(error)) {
      return error.response?.data?.message || error.message;
    }
    return error instanceof Error ? error.message : String(error);
  }
}