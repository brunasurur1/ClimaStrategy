// Tempo desde a última atualização do card e aviso de dados antigos.

// Depois desse tempo (em horas) o card mostra o aviso de dados antigos.
// O grupo pode trocar este valor.
export const HORAS_PARA_DADOS_ANTIGOS = 3;

// Quantas horas se passaram desde a data informada.
export function horasDesde(dataTexto, agora = new Date()) {
  return (agora - new Date(dataTexto)) / (1000 * 60 * 60);
}

// Texto curto como "Atualizado há 30 min", "Atualizado há 2 h" ou "Atualizado há 1 d".
export function textoAtualizadoHa(dataTexto, agora = new Date()) {
  const minutos = Math.floor((agora - new Date(dataTexto)) / 60000);
  if (minutos < 1) return 'Atualizado agora';
  if (minutos < 60) return `Atualizado há ${minutos} min`;

  const horas = Math.floor(minutos / 60);
  if (horas < 24) return `Atualizado há ${horas} h`;

  const dias = Math.floor(horas / 24);
  return `Atualizado há ${dias} d`;
}

// Verdadeiro quando o card está com dados antigos (a partir de 3 horas).
export function dadosEstaoAntigos(dataTexto, agora = new Date()) {
  return horasDesde(dataTexto, agora) >= HORAS_PARA_DADOS_ANTIGOS;
}