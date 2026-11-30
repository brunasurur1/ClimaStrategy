const FUSO_SAO_PAULO = 'America/Sao_Paulo';

/**
 * Converte uma string de data da OpenWeather ("YYYY-MM-DD HH:MM:SS" em UTC)
 * ou ISO-8601 para um objeto `Date` representando o instante UTC real.
 */
export function parseInstanteUtc(dataTexto: string): Date {
  const normalizado = dataTexto.trim();
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(normalizado)) {
    return new Date(`${normalizado.replace(' ', 'T')}Z`);
  }
  return new Date(normalizado);
}

/**
 * Retorna a data civil ("YYYY-MM-DD") no fuso horário de São Paulo
 * para um instante UTC, independentemente do `TZ` do sistema.
 */
export function obterDiaEmSaoPaulo(instante: Date): string {
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: FUSO_SAO_PAULO,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(instante);

  const ano = partes.find((p) => p.type === 'year')?.value ?? '0000';
  const mes = partes.find((p) => p.type === 'month')?.value ?? '01';
  const dia = partes.find((p) => p.type === 'day')?.value ?? '01';

  return `${ano}-${mes}-${dia}`;
}

/**
 * Formata o horário ("HH:mm") no fuso horário de São Paulo
 * para um instante UTC, independentemente do `TZ` do sistema.
 */
export function formatarHorarioSaoPaulo(dataOuInstante: string | Date): string {
  const instante =
    dataOuInstante instanceof Date
      ? dataOuInstante
      : parseInstanteUtc(dataOuInstante);

  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: FUSO_SAO_PAULO,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(instante);
}