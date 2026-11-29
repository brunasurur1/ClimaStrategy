import nock from 'nock';

interface ClimaMock {
  temperatura: number;
  umidade: number;
  vento: number;
  chuva: number;
}

// ======================================================
// SIMULAÇÃO DE CONSULTA CLIMÁTICA
// ======================================================

export function simularClima(
  cidade: string,
  clima: ClimaMock = {
    temperatura: 25,
    umidade: 60,
    vento: 5,
    chuva: 0.1,
  },
  nomeCidade: string = cidade,
) {
  return nock('https://api.openweathermap.org')
    .get('/data/2.5/forecast')
    .query({
      q: cidade,
      appid: 'chave-ficticia-de-teste',
      units: 'metric',
      lang: 'pt_br',
    })
    .reply(200, {
      city: {
        name: nomeCidade,
      },
      list: [
        {
          main: {
            temp: clima.temperatura,
            humidity: clima.umidade,
          },
          wind: {
            speed: clima.vento,
          },
          pop: clima.chuva,
          dt_txt: '2026-12-01 12:00:00',
        },
      ],
    });
}

// ======================================================
// SIMULAÇÃO DE CIDADE INEXISTENTE
// ======================================================

export function simularCidadeInexistente(cidade: string) {
  return nock('https://api.openweathermap.org')
    .get('/data/2.5/forecast')
    .query({
      q: cidade,
      appid: 'chave-ficticia-de-teste',
      units: 'metric',
      lang: 'pt_br',
    })
    .reply(404, {
      cod: '404',
      message: 'city not found',
    });
}

// ======================================================
// SIMULAÇÃO DE PREVISÃO CLIMÁTICA
// ======================================================

export function simularPrevisao(cidade: string) {
  return nock('https://api.openweathermap.org')
    .get('/data/2.5/forecast')
    .query({
      q: cidade,
      appid: 'chave-ficticia-de-teste',
      units: 'metric',
      lang: 'pt_br',
    })
    .reply(200, {
      city: {
        name: cidade,
      },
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
          main: { temp: 32, humidity: 80 },
          wind: { speed: 10 },
          pop: 0.7,
          dt_txt: '2026-12-02 12:00:00',
        },
        {
          main: { temp: 35, humidity: 50 },
          wind: { speed: 5 },
          pop: 0.1,
          dt_txt: '2026-12-03 12:00:00',
        },
      ],
    });
}

// ======================================================
// SIMULAÇÃO DE PREVISÃO COM MELHOR DIA (dias 3 e 5 apropriados)
// ======================================================

// Previsão de 5 dias para a atividade "Correr" (reprova com chuva > 50%
// ou temperatura > 30 °C). Apenas os dias 3 e 5 são apropriados; o
// esperado é que o melhor dia seja o dia 3 (o primeiro apropriado).
export function simularPrevisaoComMelhorDia(cidade: string) {
  return nock('https://api.openweathermap.org')
    .get('/data/2.5/forecast')
    .query({
      q: cidade,
      appid: 'chave-ficticia-de-teste',
      units: 'metric',
      lang: 'pt_br',
    })
    .reply(200, {
      city: { name: cidade },
      list: [
        // Dia 1: chuva alta -> reprova
        {
          main: { temp: 25, humidity: 70 },
          wind: { speed: 5 },
          pop: 0.8,
          dt_txt: '2026-12-01 12:00:00',
        },
        // Dia 2: calor excessivo -> reprova
        {
          main: { temp: 34, humidity: 50 },
          wind: { speed: 5 },
          pop: 0.1,
          dt_txt: '2026-12-02 12:00:00',
        },
        // Dia 3: favorável -> primeiro apropriado (melhor dia)
        {
          main: { temp: 24, humidity: 55 },
          wind: { speed: 5 },
          pop: 0.1,
          dt_txt: '2026-12-03 12:00:00',
        },
        // Dia 4: chuva alta -> reprova
        {
          main: { temp: 26, humidity: 75 },
          wind: { speed: 5 },
          pop: 0.9,
          dt_txt: '2026-12-04 12:00:00',
        },
        // Dia 5: favorável -> apropriado, mas depois do dia 3
        {
          main: { temp: 22, humidity: 50 },
          wind: { speed: 5 },
          pop: 0.0,
          dt_txt: '2026-12-05 12:00:00',
        },
      ],
    });
}

// ======================================================
// SIMULAÇÃO DE PREVISÃO SEM NENHUM DIA APROPRIADO
// ======================================================

// Previsão de 3 dias para "Correr" em que todos os dias reprovam.
export function simularPrevisaoSemDiaBom(cidade: string) {
  return nock('https://api.openweathermap.org')
    .get('/data/2.5/forecast')
    .query({
      q: cidade,
      appid: 'chave-ficticia-de-teste',
      units: 'metric',
      lang: 'pt_br',
    })
    .reply(200, {
      city: { name: cidade },
      list: [
        {
          main: { temp: 25, humidity: 70 },
          wind: { speed: 5 },
          pop: 0.8,
          dt_txt: '2026-12-01 12:00:00',
        },
        {
          main: { temp: 34, humidity: 50 },
          wind: { speed: 5 },
          pop: 0.1,
          dt_txt: '2026-12-02 12:00:00',
        },
        {
          main: { temp: 33, humidity: 60 },
          wind: { speed: 5 },
          pop: 0.2,
          dt_txt: '2026-12-03 12:00:00',
        },
      ],
    });
}

// ======================================================
// SIMULAÇÃO DE FALHA DO PROVEDOR (500)
// ======================================================

export function simularFalhaOpenWeather(cidade: string) {
  return nock('https://api.openweathermap.org')
    .get('/data/2.5/forecast')
    .query({
      q: cidade,
      appid: 'chave-ficticia-de-teste',
      units: 'metric',
      lang: 'pt_br',
    })
    .reply(500, {
      cod: '500',
      message: 'internal error',
    });
}
