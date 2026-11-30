import { dadosEstaoAntigos, textoAtualizadoHa } from './tempo.js';

const FUSO_SAO_PAULO = 'America/Sao_Paulo';

const FRASES_POR_ATIVIDADE = {
  correr: {
    FAVORAVEL: '🏃‍♂️ Clima perfeito para sua corrida! Aproveite.',
    CHUVA_FORTE: '🌧️ Melhor evitar: Alta chance de chuva e pista escorregadia.',
    CALOR_EXCESSIVO:
      '🥵 Atenção: Calor excessivo! Hidrate-se muito ou corra na esteira.',
  },
  praia: {
    FAVORAVEL: '🏖️ Dia lindo! Não esqueça o protetor solar.',
    FRIO: '🥶 Está um pouco frio para pegar sol/mar hoje.',
    CHUVA_FORTE: '☁️ O tempo está fechando. Risco de perder a viagem.',
  },
  piquenique: {
    FAVORAVEL: '🧺 O parque espera por você! Ótimo clima.',
    VENTO_FORTE: '🌬️ Vento muito forte! Vai ser difícil segurar as toalhas.',
    CHUVA_FORTE: '☔ Risco de chuva. Piquenique em local coberto seria melhor.',
  },
  ciclismo: {
    FAVORAVEL: '🚴‍♂️ Ótimo clima para pedalar! Aproveite o trajeto.',
    CHUVA_FORTE: '🌧️ Pista molhada e baixa visibilidade: melhor evitar pedalar.',
    VENTO_FORTE: '🌬️ Vento forte no percurso! Pedalar pode ser perigoso.',
    CALOR_EXCESSIVO:
      '🥵 Calor intenso para pedalar! Hidrate-se bem ou escolha outro horário.',
  },
  trilha: {
    FAVORAVEL: '🥾 Tempo firme e agradável para fazer trilha!',
    CHUVA_FORTE: '🌧️ Risco de lama e terreno escorregadio na trilha.',
    VENTO_FORTE: '🌬️ Rajadas de vento fortes! Evite trechos expostos.',
    FRIO: '🥶 Temperatura muito baixa para a trilha hoje.',
  },
  acampamento: {
    FAVORAVEL: '⛺ Condições ótimas para acampar ao ar livre!',
    CHUVA_FORTE: '☔ Alta chance de chuva para armar barraca.',
    VENTO_FORTE: '🌬️ Vento forte! Pode comprometer a estrutura da barraca.',
    FRIO: '🥶 Noite muito fria para acampar sem preparo extra.',
  },
};

const DESCRICAO_MOTIVO = {
  FAVORAVEL: 'Motivo: Condições climáticas favoráveis.',
  CHUVA_FORTE: 'Motivo: Probabilidade de chuva acima do limite.',
  CALOR_EXCESSIVO: 'Motivo: Temperatura acima do limite.',
  FRIO: 'Motivo: Temperatura abaixo do limite.',
  VENTO_FORTE: 'Motivo: Velocidade do vento acima do limite.',
};

const VISUAL_POR_MOTIVO = {
  FAVORAVEL: {
    classe: 'clima-sol',
    imagem: 'https://cdn-icons-png.flaticon.com/512/869/869869.png',
  },
  CHUVA_FORTE: {
    classe: 'clima-chuva',
    imagem: 'https://cdn-icons-png.flaticon.com/512/4088/4088981.png',
  },
  FRIO: {
    classe: 'clima-frio',
    imagem: 'https://cdn-icons-png.flaticon.com/512/414/414927.png',
  },
  VENTO_FORTE: {
    classe: 'clima-frio',
    imagem: 'https://cdn-icons-png.flaticon.com/512/414/414927.png',
  },
  CALOR_EXCESSIVO: {
    classe: 'clima-sol',
    imagem: 'https://cdn-icons-png.flaticon.com/512/869/869869.png',
  },
};

const VISUAL_PADRAO = {
  classe: 'clima-frio',
  imagem: 'https://cdn-icons-png.flaticon.com/512/414/414927.png',
};

function normalizarAtividade(nome) {
  const chave = (nome || '').toLowerCase();
  if (chave === 'praia/piscina') return 'praia';
  return chave;
}

export function traduzirMotivo(atividadeNome, motivo) {
  const frasesAtividade =
    FRASES_POR_ATIVIDADE[normalizarAtividade(atividadeNome)];
  const frase = frasesAtividade?.[motivo];
  return frase || motivo;
}

export function formatarTemperatura(celsius, unidade = 'C') {
  if (unidade === 'F' && typeof globalThis.celsiusParaFahrenheit === 'function') {
    return `${globalThis.celsiusParaFahrenheit(celsius).toFixed(1)}°F`;
  }
  return `${celsius.toFixed(1)}°C`;
}

/**
 * Formata um timestamp UTC (ISO-8601 ou "YYYY-MM-DD HH:MM:SS") no fuso
 * de São Paulo ("HH:mm"), independentemente do fuso do navegador/computador.
 */
export function formatarHorarioSaoPaulo(dataUtc) {
  const texto = String(dataUtc || '').trim();
  const instante = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(texto)
    ? new Date(`${texto.replace(' ', 'T')}Z`)
    : new Date(texto);

  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: FUSO_SAO_PAULO,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(instante);
}

/**
 * Extrai a chave "YYYY-MM-DD" de uma string de data da previsão.
 */
export function extrairDiaIso(data) {
  const texto = String(data || '').trim();
  const match = texto.match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : '';
}

function criarItemMetrica(rotulo, valor, destacarValor = false) {
  const li = document.createElement('li');
  const strong = document.createElement('strong');

  if (destacarValor) {
    const span = document.createElement('span');
    span.textContent = `${rotulo} `;
    strong.textContent = valor;
    li.append(span, strong);
  } else {
    strong.textContent = `${rotulo} `;
    li.append(strong, document.createTextNode(valor));
  }

  return li;
}

export function renderizarOpcoesAtividades(selectEl, atividades) {
  selectEl.replaceChildren();

  for (const ativ of atividades) {
    const option = document.createElement('option');
    option.value = ativ.id;
    option.textContent = ativ.nome;
    selectEl.appendChild(option);
  }
}

export function renderizarMensagemLista(containerEl, mensagem) {
  const p = document.createElement('p');
  p.style.color = '#fff';
  p.style.gridColumn = '1/-1';
  p.style.textAlign = 'center';
  p.textContent = mensagem;
  containerEl.replaceChildren(p);
}

export function criarElementoCard(
  card,
  {
    unidadeTemperatura = 'C',
    onAtualizar = () => {},
    onExcluir = () => {},
    onAbrirPrevisao = () => {},
  } = {},
) {
  const condicaoBruta =
    typeof card.condicaoAtual === 'string' ? card.condicaoAtual.trim() : '';
  const ehMotivoConhecido = Object.prototype.hasOwnProperty.call(
    DESCRICAO_MOTIVO,
    condicaoBruta,
  );
  const visual =
    (ehMotivoConhecido && VISUAL_POR_MOTIVO[condicaoBruta]) || VISUAL_PADRAO;

  const cardDiv = document.createElement('div');
  cardDiv.className = `card ${visual.classe}`;
  cardDiv.id = `card-${card.id}`;

  const img = document.createElement('img');
  img.src = visual.imagem;
  img.alt = 'Ícone Clima';
  img.className = 'icone-clima-img';

  const cardBody = document.createElement('div');
  cardBody.className = 'card-body';
  cardBody.style.cursor = 'pointer';
  cardBody.addEventListener('click', () => onAbrirPrevisao(card));

  const cardHeader = document.createElement('div');
  cardHeader.className = 'card-header';
  const headerInfo = document.createElement('div');

  const titulo = document.createElement('h3');
  titulo.textContent = card.cidade;

  const atividadeSpan = document.createElement('span');
  atividadeSpan.className = 'atividade';
  atividadeSpan.textContent = card.atividade.nome;

  headerInfo.append(titulo, atividadeSpan);
  cardHeader.appendChild(headerInfo);

  const condicaoClasse = !ehMotivoConhecido
    ? 'neutro'
    : condicaoBruta === 'FAVORAVEL'
      ? 'apropriado'
      : 'inapropriado';

  const condicaoDiv = document.createElement('div');
  condicaoDiv.className = `card-condicao ${condicaoClasse}`;

  const fraseDiv = document.createElement('div');
  fraseDiv.className = 'frase-condicao';
  fraseDiv.textContent = condicaoBruta
    ? traduzirMotivo(card.atividade.nome, condicaoBruta)
    : 'Recomendação climática indisponível.';
  condicaoDiv.appendChild(fraseDiv);

  if (ehMotivoConhecido) {
    const motivoDiv = document.createElement('div');
    motivoDiv.className = 'card-motivo';
    motivoDiv.textContent = DESCRICAO_MOTIVO[condicaoBruta];
    condicaoDiv.appendChild(motivoDiv);
  }

  const listaInfo = document.createElement('ul');
  listaInfo.className = 'card-info';
  listaInfo.append(
    criarItemMetrica(
      '🌡️ Temperatura:',
      formatarTemperatura(card.temperatura, unidadeTemperatura),
    ),
    criarItemMetrica('💧 Umidade:', `${card.umidade.toFixed(0)}%`),
    criarItemMetrica('💨 Vento:', `${card.velocidadeVento.toFixed(1)} km/h`),
    criarItemMetrica(
      '☔ Chuva:',
      `${card.precipitacaoProbabilidade.toFixed(0)}%`,
    ),
  );

  const elementosTempo = [];
  if (card.updatedAt) {
    if (dadosEstaoAntigos(card.updatedAt)) {
      const avisoDiv = document.createElement('div');
      avisoDiv.className = 'aviso-dados-antigos';
      avisoDiv.textContent =
        '⚠️ Dados antigos. Clique em Atualizar para ver o clima atual.';
      elementosTempo.push(avisoDiv);
    }
    const atualizacaoP = document.createElement('p');
    atualizacaoP.className = 'card-atualizacao';
    atualizacaoP.textContent = `🕒 ${textoAtualizadoHa(card.updatedAt)}`;
    elementosTempo.push(atualizacaoP);
  }

  cardBody.append(cardHeader, condicaoDiv, ...elementosTempo, listaInfo);

  const cardActions = document.createElement('div');
  cardActions.className = 'card-actions';

  const btnAtualizar = document.createElement('button');
  btnAtualizar.type = 'button';
  btnAtualizar.className = 'btn-atualizar';
  btnAtualizar.textContent = 'Atualizar';
  btnAtualizar.addEventListener('click', (e) => {
    e.stopPropagation();
    onAtualizar(card.id, btnAtualizar);
  });

  const btnExcluir = document.createElement('button');
  btnExcluir.type = 'button';
  btnExcluir.className = 'btn-excluir';
  btnExcluir.textContent = 'Excluir';
  btnExcluir.addEventListener('click', (e) => {
    e.stopPropagation();
    onExcluir(card.id);
  });

  cardActions.append(btnAtualizar, btnExcluir);
  cardDiv.append(img, cardBody, cardActions);

  return cardDiv;
}

// Formata uma data de previsão como "segunda-feira, 30 de novembro"
// (em pt-BR, minúsculo — a capitalização fica a cargo de quem chama).
export function formatarDataPrevisao(data) {
  return new Date(data).toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

function capitalizar(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

// Dias da semana femininos usam "na"; sábado (6) e domingo (0) usam "no".
function artigoDoDia(data) {
  const diaSemana = new Date(data).getDay();
  return diaSemana === 0 || diaSemana === 6 ? 'no' : 'na';
}

// Linha no topo do modal com a sugestão do melhor dia para a atividade.
// `recomendado` é { data } quando há dia apropriado, ou null caso contrário.
export function criarLinhaMelhorDia(recomendado, atividadeNome) {
  const div = document.createElement('div');
  div.className = 'melhor-dia';

  if (!recomendado) {
    div.textContent = `Nenhum dia recomendado para ${atividadeNome} nos próximos dias.`;
    return div;
  }

  const artigo = artigoDoDia(recomendado.data);
  const d = new Date(recomendado.data);
  const diaSemana = d.toLocaleDateString('pt-BR', { weekday: 'long' });
  const diaMes = d.toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long',
  });

  // Dia da semana e data em negrito; o resto da frase em texto normal.
  const destaque = document.createElement('strong');
  destaque.textContent = `${diaSemana}, dia ${diaMes}`;
  div.append(
    document.createTextNode(`O melhor dia para ${atividadeNome} é ${artigo} `),
    destaque,
    document.createTextNode('.'),
  );
  return div;
}

export function criarElementoPrevisaoDia(
  item,
  atividadeNome,
  unidadeTemperatura = 'C',
  { onSelecionarDia } = {},
) {
  const { dadosClima, resultado, data } = item;

  const div = document.createElement('div');
  div.className = 'previsao-dia';

  const dataTexto = capitalizar(formatarDataPrevisao(data));

  const cabecalho = document.createElement('div');
  cabecalho.style.display = 'flex';
  cabecalho.style.justifyContent = 'space-between';
  cabecalho.style.alignItems = 'center';
  cabecalho.style.gap = '8px';
  cabecalho.style.marginBottom = '10px';

  const h4 = document.createElement('h4');
  h4.style.margin = '0';
  h4.style.fontSize = '1.1em';
  h4.style.color = '#80D0C7';
  h4.textContent = `📅 ${dataTexto}`;
  cabecalho.appendChild(h4);

  const diaIso = extrairDiaIso(data);
  if (typeof onSelecionarDia === 'function' && diaIso) {
    const btnHorarios = document.createElement('button');
    btnHorarios.type = 'button';
    btnHorarios.className = 'btn-ver-horarios';
    btnHorarios.textContent = 'Ver horários (3h)';
    btnHorarios.style.padding = '5px 10px';
    btnHorarios.style.borderRadius = '6px';
    btnHorarios.style.border = '1px solid #80D0C7';
    btnHorarios.style.background = 'rgba(128, 208, 199, 0.15)';
    btnHorarios.style.color = '#80D0C7';
    btnHorarios.style.cursor = 'pointer';
    btnHorarios.style.fontSize = '0.85em';
    btnHorarios.addEventListener('click', () => onSelecionarDia(diaIso, dataTexto));
    cabecalho.appendChild(btnHorarios);
  }

  const condicaoClasse = resultado.apropriado ? 'apropriado' : 'inapropriado';
  const condicaoDiv = document.createElement('div');
  condicaoDiv.className = `card-condicao ${condicaoClasse}`;
  condicaoDiv.style.marginBottom = '10px';
  condicaoDiv.textContent = traduzirMotivo(atividadeNome, resultado.motivo);

  const lista = document.createElement('ul');
  lista.className = 'card-info';
  lista.style.border = 'none';
  lista.style.padding = '0';
  lista.append(
    criarItemMetrica(
      '🌡️ Temperatura:',
      formatarTemperatura(dadosClima.temperatura, unidadeTemperatura),
      true,
    ),
    criarItemMetrica(
      '☔ Chance de Chuva:',
      `${dadosClima.probabilidadeChuva.toFixed(0)}%`,
      true,
    ),
    criarItemMetrica(
      '💨 Vento:',
      `${dadosClima.velocidadeVento.toFixed(1)} km/h`,
      true,
    ),
  );

  div.append(cabecalho, condicaoDiv, lista);
  return div;
}

export function criarElementoPrevisaoHora(
  item,
  atividadeNome,
  unidadeTemperatura = 'C',
) {
  const { dadosClima, resultado, data } = item;

  const div = document.createElement('div');
  div.className = 'previsao-dia previsao-hora';

  const horarioTexto = data
    ? formatarHorarioSaoPaulo(data)
    : item.horarioSaoPaulo || '--:--';

  const cabecalho = document.createElement('div');
  cabecalho.style.display = 'flex';
  cabecalho.style.justifyContent = 'space-between';
  cabecalho.style.alignItems = 'center';
  cabecalho.style.marginBottom = '10px';

  const h4 = document.createElement('h4');
  h4.style.margin = '0';
  h4.style.fontSize = '1.05em';
  h4.style.color = '#80D0C7';
  h4.textContent = `🕒 ${horarioTexto} (Horário de Brasília/SP)`;
  cabecalho.appendChild(h4);

  const condicaoClasse = resultado.apropriado ? 'apropriado' : 'inapropriado';
  const condicaoDiv = document.createElement('div');
  condicaoDiv.className = `card-condicao ${condicaoClasse}`;
  condicaoDiv.style.marginBottom = '10px';
  condicaoDiv.textContent = traduzirMotivo(atividadeNome, resultado.motivo);

  const lista = document.createElement('ul');
  lista.className = 'card-info';
  lista.style.border = 'none';
  lista.style.padding = '0';
  lista.append(
    criarItemMetrica(
      '🌡️ Temperatura:',
      formatarTemperatura(dadosClima.temperatura, unidadeTemperatura),
      true,
    ),
    criarItemMetrica(
      '☔ Chance de Chuva:',
      `${dadosClima.probabilidadeChuva.toFixed(0)}%`,
      true,
    ),
    criarItemMetrica(
      '💨 Vento:',
      `${dadosClima.velocidadeVento.toFixed(1)} km/h`,
      true,
    ),
  );

  div.append(cabecalho, condicaoDiv, lista);
  return div;
}