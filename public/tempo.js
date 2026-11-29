// Tempo desde a última atualização do card e aviso de dados antigos.
// Script do navegador (sem export), testado em tests/unit/tempo.test.ts.

// Depois desse tempo (em horas) o card mostra o aviso de dados antigos.
// O grupo pode trocar este valor.
const HORAS_PARA_DADOS_ANTIGOS = 3;

// Quantas horas se passaram desde a data informada.
function horasDesde(dataTexto, agora = new Date()) {
  return (agora - new Date(dataTexto)) / (1000 * 60 * 60);
}

// Texto curto como "atualizado há 30 min", "atualizado há 2 h" ou "atualizado há 1 d".
function textoAtualizadoHa(dataTexto, agora = new Date()) {
  const minutos = Math.floor((agora - new Date(dataTexto)) / 60000);
  if (minutos < 1) return 'atualizado agora';
  if (minutos < 60) return `atualizado há ${minutos} min`;

  const horas = Math.floor(minutos / 60);
  if (horas < 24) return `atualizado há ${horas} h`;

  const dias = Math.floor(horas / 24);
  return `atualizado há ${dias} d`;
}

// Verdadeiro quando o card está com dados antigos (a partir de 3 horas).
function dadosEstaoAntigos(dataTexto, agora = new Date()) {
  return horasDesde(dataTexto, agora) >= HORAS_PARA_DADOS_ANTIGOS;
}
