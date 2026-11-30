import { criarClienteApi } from './api.js';
import { criarControladorModais } from './modais.js';
import {
  criarElementoCard,
  renderizarMensagemLista,
  renderizarOpcoesAtividades,
} from './render.js';

function obterHoraSaoPaulo(agora = new Date()) {
  const horaTexto = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    hour: '2-digit',
    hour12: false,
  }).format(agora);

  return Number.parseInt(horaTexto, 10);
}

function aplicarTemaPorHorario(agora = new Date()) {
  const hora = obterHoraSaoPaulo(agora);
  const ehNoite = hora >= 18 || hora < 6;

  document.body.classList.toggle('tema-noite', ehNoite);
  document.body.classList.toggle('tema-dia', !ehNoite);
}

function iniciarApp() {
  aplicarTemaPorHorario();

  const api = criarClienteApi();
  const modais = criarControladorModais();

  const formBusca = document.getElementById('form-busca');
  const selectAtividade = document.getElementById('select-atividade');
  const inputCidade = document.getElementById('input-cidade');
  const dashboardContainer = document.getElementById('dashboard-container');
  const loadingMessage = document.getElementById('loading-message');
  const btnUnidade = document.getElementById('btn-unidade');

  let unidadeTemperatura = 'C';

  async function carregarAtividades() {
    if (!selectAtividade) return;

    try {
      const atividades = await api.listarAtividades();
      renderizarOpcoesAtividades(selectAtividade, atividades);
    } catch (error) {
      console.error('Erro ao carregar atividades:', error);
      const option = document.createElement('option');
      option.value = '';
      option.textContent = 'Erro ao carregar';
      selectAtividade.replaceChildren(option);
    }
  }

  async function carregarCards() {
    if (!dashboardContainer || !loadingMessage) return;

    try {
      loadingMessage.style.display = 'block';
      loadingMessage.textContent = 'Carregando cards salvos...';
      dashboardContainer.replaceChildren();

      const cards = await api.listarCards();
      loadingMessage.style.display = 'none';

      if (cards.length === 0) {
        renderizarMensagemLista(
          dashboardContainer,
          'Nenhum card salvo ainda.',
        );
        return;
      }

      const elementos = cards.map((card) =>
        criarElementoCard(card, {
          unidadeTemperatura,
          onAtualizar: handleAtualizarCard,
          onExcluir: handleExcluirCard,
          onAbrirPrevisao: (cardSelecionado) =>
            modais.abrirModalPrevisao(cardSelecionado, {
              obterPrevisao: (id) => api.obterPrevisaoCard(id),
              ...(typeof api.obterPrevisaoPorHoraCard === 'function'
                ? {
                    obterPrevisaoPorHora: (id, dia) =>
                      api.obterPrevisaoPorHoraCard(id, dia),
                  }
                : {}),
              unidadeTemperatura,
            }),
        }),
      );

      dashboardContainer.replaceChildren(...elementos);
    } catch (error) {
      console.error('Erro ao carregar cards:', error);
      loadingMessage.textContent = 'Erro de conexão.';
    }
  }

  async function handleCriarCard(e) {
    e.preventDefault();
    if (!selectAtividade || !inputCidade) return;

    const atividadeId = selectAtividade.value;
    const cidade = inputCidade.value.trim();

    if (!atividadeId || !cidade) {
      modais.mostrarErro(
        'Campos Obrigatórios',
        'Selecione uma atividade e informe a cidade.',
      );
      return;
    }

    const btn = e.target.querySelector('button[type="submit"]');
    const textoOriginal = btn ? btn.textContent : '';
    if (btn) {
      btn.textContent = 'Consultando...';
      btn.disabled = true;
    }

    try {
      await api.criarCard(cidade, atividadeId);
      inputCidade.value = '';
      await carregarCards();
    } catch (error) {
      console.error('Erro ao criar card:', error);
      modais.mostrarErroCriacao(cidade, error);
    } finally {
      if (btn) {
        btn.textContent = textoOriginal;
        btn.disabled = false;
      }
    }
  }

  async function handleExcluirCard(id) {
    const confirmar = await modais.abrirConfirmacao(
      'Excluir card',
      'Tem certeza que deseja excluir este card?',
    );
    if (!confirmar) return;

    try {
      await api.excluirCard(id);
      await carregarCards();
    } catch (error) {
      console.error('Erro ao excluir card:', error);
      modais.mostrarErro(
        'Erro ao Excluir Card',
        error instanceof Error
          ? error.message
          : 'Não foi possível excluir o card.',
      );
    }
  }

  async function handleAtualizarCard(id, btnElement) {
    const textoOriginal = btnElement.textContent;
    btnElement.textContent = '...';
    btnElement.disabled = true;

    try {
      await api.atualizarCard(id);
      await carregarCards();
    } catch (error) {
      console.error('Erro ao atualizar card:', error);
      modais.mostrarErro(
        'Erro ao Atualizar Card',
        error instanceof Error
          ? error.message
          : 'Não foi possível atualizar o card.',
      );
    } finally {
      btnElement.textContent = textoOriginal;
      btnElement.disabled = false;
    }
  }

  function alternarUnidade() {
    unidadeTemperatura = unidadeTemperatura === 'C' ? 'F' : 'C';
    if (btnUnidade) {
      btnUnidade.textContent =
        unidadeTemperatura === 'C' ? 'Mostrar em °F' : 'Mostrar em °C';
    }
    carregarCards();
  }

  formBusca?.addEventListener('submit', handleCriarCard);
  btnUnidade?.addEventListener('click', alternarUnidade);

  carregarAtividades();
  carregarCards();
}

document.addEventListener('DOMContentLoaded', iniciarApp);