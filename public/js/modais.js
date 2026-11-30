import {
  criarElementoPrevisaoDia,
  criarElementoPrevisaoHora,
  criarLinhaMelhorDia,
} from './render.js';

export function criarControladorModais() {
  const modalOverlay = document.getElementById('modal-overlay');
  const modalCloseBtn = document.getElementById('modal-close');
  const modalTitulo = document.getElementById('modal-titulo');
  const modalBody = document.getElementById('modal-body');

  const modalErro = document.getElementById('modal-erro');
  const modalTituloErro = document.getElementById('modal-erro-titulo');
  const modalErroMensagem = document.getElementById('modal-erro-mensagem');
  const modalErroFecharBtn = document.getElementById('modal-erro-close');

  const modalConfirm = document.getElementById('modalConfirm');
  const modalConfirmTitulo = document.getElementById('modalConfirmTitulo');
  const modalConfirmMensagem = document.getElementById('modalConfirmMensagem');
  const btnConfirmCancelar = document.getElementById('btnConfirmCancelar');
  const btnConfirmOk = document.getElementById('btnConfirmOk');

  function fecharModalPrevisao() {
    if (modalOverlay) modalOverlay.style.display = 'none';
  }

  function fecharModalErro() {
    if (modalErro) modalErro.style.display = 'none';
  }

  modalCloseBtn?.addEventListener('click', fecharModalPrevisao);
  modalOverlay?.addEventListener('click', (e) => {
    if (e.target === modalOverlay) fecharModalPrevisao();
  });

  modalErroFecharBtn?.addEventListener('click', fecharModalErro);
  modalErro?.addEventListener('click', (e) => {
    if (e.target === modalErro) fecharModalErro();
  });

  function mostrarErro(titulo, mensagem) {
    if (!modalErro || !modalTituloErro || !modalErroMensagem) return;
    modalTituloErro.textContent = titulo;
    modalErroMensagem.textContent = mensagem;
    modalErro.style.display = 'flex';
  }

  function mostrarErroCriacao(cidadeBuscada, erro) {
    const status = erro && typeof erro === 'object' ? erro.status : undefined;
    const detalhe = erro instanceof Error ? erro.message : String(erro || '');

    if (status === 404) {
      mostrarErro(
        'Cidade Não Localizada',
        `Não encontramos resultados para “${cidadeBuscada}”. Verifique se o nome está correto e tente novamente.`,
      );
      return;
    }

    if (status === 502 || status === undefined) {
      mostrarErro(
        'Serviço Indisponível',
        'O serviço de clima está temporariamente indisponível. Tente novamente em alguns instantes.',
      );
      return;
    }

    if (status === 400) {
      mostrarErro(
        'Dados Inválidos',
        detalhe || 'Verifique os dados informados e tente novamente.',
      );
      return;
    }

    mostrarErro(
      'Erro ao Criar Card',
      detalhe || 'Ocorreu um erro inesperado ao criar o card.',
    );
  }

  function abrirConfirmacao(titulo, mensagem) {
    return new Promise((resolve) => {
      if (
        !modalConfirm ||
        !modalConfirmTitulo ||
        !modalConfirmMensagem ||
        !btnConfirmCancelar ||
        !btnConfirmOk
      ) {
        resolve(false);
        return;
      }

      modalConfirmTitulo.textContent = titulo;
      modalConfirmMensagem.textContent = mensagem;
      modalConfirm.style.display = 'flex';

      btnConfirmCancelar.onclick = () => {
        modalConfirm.style.display = 'none';
        resolve(false);
      };

      btnConfirmOk.onclick = () => {
        modalConfirm.style.display = 'none';
        resolve(true);
      };
    });
  }

  async function abrirModalPrevisao(
    card,
    { obterPrevisao, obterPrevisaoPorHora, unidadeTemperatura },
  ) {
    if (!modalOverlay || !modalTitulo || !modalBody) return;

    modalOverlay.style.display = 'flex';

    async function carregarVisaoPorHora(diaIso, dataTexto) {
      modalTitulo.textContent = `Horários (${dataTexto}): ${card.atividade.nome} em ${card.cidade}`;

      const carregando = document.createElement('p');
      carregando.style.textAlign = 'center';
      carregando.textContent = 'Carregando previsão por hora...';
      modalBody.replaceChildren(carregando);

      try {
        const resposta = await obterPrevisaoPorHora(card.id, diaIso);
        const faixas = resposta?.faixas ?? [];

        const btnVoltar = document.createElement('button');
        btnVoltar.type = 'button';
        btnVoltar.className = 'btn-voltar-dias';
        btnVoltar.textContent = '← Voltar para os dias';
        btnVoltar.style.marginBottom = '12px';
        btnVoltar.style.padding = '6px 12px';
        btnVoltar.style.borderRadius = '6px';
        btnVoltar.style.border = '1px solid rgba(255, 255, 255, 0.3)';
        btnVoltar.style.background = 'rgba(255, 255, 255, 0.08)';
        btnVoltar.style.color = '#fff';
        btnVoltar.style.cursor = 'pointer';
        btnVoltar.addEventListener('click', () => carregarVisaoDiaria());

        if (faixas.length === 0) {
          const vazio = document.createElement('p');
          vazio.textContent = 'Sem faixas de 3 horas disponíveis para este dia.';
          modalBody.replaceChildren(btnVoltar, vazio);
          return;
        }

        const elementosFaixas = faixas.map((faixa) =>
          criarElementoPrevisaoHora(
            faixa,
            card.atividade.nome,
            unidadeTemperatura,
          ),
        );
        modalBody.replaceChildren(btnVoltar, ...elementosFaixas);
      } catch (error) {
        const mensagemErro = document.createElement('p');
        mensagemErro.style.color = '#ff6b6b';
        mensagemErro.style.textAlign = 'center';
        mensagemErro.textContent =
          error instanceof Error
            ? error.message
            : 'Erro ao carregar previsão por hora.';
        modalBody.replaceChildren(mensagemErro);
      }
    }

    async function carregarVisaoDiaria() {
      modalTitulo.textContent = `Previsão: ${card.atividade.nome} em ${card.cidade}`;

      const carregando = document.createElement('p');
      carregando.style.textAlign = 'center';
      carregando.textContent = 'Carregando previsão...';
      modalBody.replaceChildren(carregando);

      try {
        const previsao = await obterPrevisao(card.id);
        const dias = previsao?.dias ?? [];

        if (dias.length === 0) {
          const vazio = document.createElement('p');
          vazio.textContent = 'Sem dados de previsão futura.';
          modalBody.replaceChildren(vazio);
          return;
        }

        const linhaMelhorDia = criarLinhaMelhorDia(
          previsao.recomendado,
          card.atividade.nome,
        );

        const opcoesDia =
          typeof obterPrevisaoPorHora === 'function'
            ? {
                onSelecionarDia: (diaIso, dataTexto) =>
                  carregarVisaoPorHora(diaIso, dataTexto),
              }
            : {};

        const elementos = dias.map((item) =>
          criarElementoPrevisaoDia(
            item,
            card.atividade.nome,
            unidadeTemperatura,
            opcoesDia,
          ),
        );
        modalBody.replaceChildren(linhaMelhorDia, ...elementos);
      } catch (error) {
        const mensagemErro = document.createElement('p');
        mensagemErro.style.color = '#ff6b6b';
        mensagemErro.style.textAlign = 'center';
        mensagemErro.textContent =
          error instanceof Error
            ? error.message
            : 'Erro ao carregar previsão.';
        modalBody.replaceChildren(mensagemErro);
      }
    }

    await carregarVisaoDiaria();
  }

  return {
    mostrarErro,
    mostrarErroCriacao,
    abrirConfirmacao,
    abrirModalPrevisao,
  };
}