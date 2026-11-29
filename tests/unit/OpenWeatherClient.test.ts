import {
  describe,
  it,
  expect,
  beforeAll,
  afterAll,
  afterEach,
  vi,
} from 'vitest';
import nock from 'nock';
import {
  CidadeNaoEncontrada,
  ProvedorIndisponivel,
} from '../../src/domain/erros/ErrosDeDominio';
import { OpenWeatherClient } from '../../src/infra/OpenWeatherClient';

const URL_OPENWEATHER = 'https://api.openweathermap.org';

describe('OpenWeatherClient', () => {
  beforeAll(() => {
    process.env.OPENWEATHER_API_KEY = 'chave-ficticia-de-teste';
    nock.disableNetConnect();
  });

  afterEach(() => {
    nock.cleanAll();
    vi.restoreAllMocks();
  });

  afterAll(() => {
    nock.enableNetConnect();
  });

  it('lança CidadeNaoEncontrada quando a API responde 404 no buscarClima', async () => {
    nock(URL_OPENWEATHER)
      .get('/data/2.5/forecast')
      .query(true)
      .reply(404, { cod: '404', message: 'city not found' });

    const cliente = new OpenWeatherClient();

    await expect(
      cliente.buscarClima('CidadeInexistente'),
    ).rejects.toBeInstanceOf(CidadeNaoEncontrada);
  });

  it('lança ProvedorIndisponivel quando a API falha (500) no buscarClima', async () => {
    nock(URL_OPENWEATHER)
      .get('/data/2.5/forecast')
      .query(true)
      .reply(500, { message: 'erro interno' });

    const cliente = new OpenWeatherClient();

    await expect(cliente.buscarClima('Campinas')).rejects.toBeInstanceOf(
      ProvedorIndisponivel,
    );
  });

  it('lança ProvedorIndisponivel quando ocorre falha de rede no buscarPrevisaoFutura', async () => {
    nock(URL_OPENWEATHER)
      .get('/data/2.5/forecast')
      .query(true)
      .replyWithError('ECONNRESET');

    const cliente = new OpenWeatherClient();

    await expect(
      cliente.buscarPrevisaoFutura('Campinas'),
    ).rejects.toBeInstanceOf(ProvedorIndisponivel);
  });

  it('devolve o registro das 12:00 UTC de cada dia, nos mesmos horários em qualquer fuso', async () => {
    nock(URL_OPENWEATHER)
      .get('/data/2.5/forecast')
      .query(true)
      .reply(200, {
        city: { name: 'Campinas' },
        list: [
          {
            main: { temp: 24, humidity: 60 },
            wind: { speed: 5 },
            pop: 0.1,
            dt_txt: '2026-12-01 09:00:00',
          },
          {
            main: { temp: 25, humidity: 60 },
            wind: { speed: 5 },
            pop: 0.1,
            dt_txt: '2026-12-01 12:00:00',
          },
          {
            main: { temp: 30, humidity: 70 },
            wind: { speed: 5 },
            pop: 0.2,
            dt_txt: '2026-12-01 15:00:00',
          },
          {
            main: { temp: 32, humidity: 80 },
            wind: { speed: 10 },
            pop: 0.7,
            dt_txt: '2026-12-02 12:00:00',
          },
        ],
      });

    const cliente = new OpenWeatherClient();
    const previsoes = await cliente.buscarPrevisaoFutura('Campinas');

    expect(previsoes.map((p) => p.data)).toEqual([
      '2026-12-01 12:00:00',
      '2026-12-02 12:00:00',
    ]);
    expect(previsoes[0].temperatura).toBe(25);
  });

  it('converte o vento de m/s para km/h', async () => {
    nock(URL_OPENWEATHER)
      .get('/data/2.5/forecast')
      .query(true)
      .reply(200, {
        city: { name: 'Campinas' },
        list: [
          {
            main: { temp: 25, humidity: 60 },
            wind: { speed: 10 },
            pop: 0.1,
            dt_txt: '2026-12-01 12:00:00',
          },
        ],
      });

    const cliente = new OpenWeatherClient();
    const { dados } = await cliente.buscarClima('Campinas');

    expect(dados.velocidadeVento).toBeCloseTo(36, 5);
  });

  describe('timeout', () => {
    const respostaLenta = () =>
      nock(URL_OPENWEATHER)
        .get('/data/2.5/forecast')
        .query(true)
        .delay(200)
        .reply(200, {
          city: { name: 'Campinas' },
          list: [
            {
              main: { temp: 25, humidity: 60 },
              wind: { speed: 5 },
              pop: 0.1,
              dt_txt: '2026-12-01 12:00:00',
            },
          ],
        });

    it('lança ProvedorIndisponivel quando a API demora mais que o timeout', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      respostaLenta();

      const cliente = new OpenWeatherClient(50);

      await expect(cliente.buscarClima('Campinas')).rejects.toBeInstanceOf(
        ProvedorIndisponivel,
      );
    });

    it('aceita a mesma resposta lenta quando o timeout é maior que o atraso', async () => {
      respostaLenta();

      const cliente = new OpenWeatherClient();
      const { nomeCidade } = await cliente.buscarClima('Campinas');

      expect(nomeCidade).toBe('Campinas');
    });
  });
});
