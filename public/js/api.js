const DEFAULT_API_URL = 'http://localhost:3000';

export function obterApiUrl() {
  if (typeof window !== 'undefined' && window.CLIMA_API_URL) {
    return window.CLIMA_API_URL;
  }

  const urlDoHtml = document.body?.dataset?.apiUrl?.trim();
  if (urlDoHtml) {
    return urlDoHtml;
  }

  return DEFAULT_API_URL;
}

class ErroHttp extends Error {
  constructor(mensagem, status) {
    super(mensagem);
    this.name = 'ErroHttp';
    this.status = status;
  }
}

async function requisitarJson(url, opcoes = {}) {
  const res = await fetch(url, opcoes);

  if (!res.ok) {
    const dados = await res.json().catch(() => ({}));
    throw new ErroHttp(
      dados.message || `Erro HTTP ${res.status}.`,
      res.status,
    );
  }

  if (res.status === 204) {
    return null;
  }

  return res.json();
}

export function criarClienteApi(baseUrl = obterApiUrl()) {
  return {
    listarAtividades() {
      return requisitarJson(`${baseUrl}/atividades`);
    },

    listarCards() {
      return requisitarJson(`${baseUrl}/cards`);
    },

    criarCard(cidade, atividadeId) {
      return requisitarJson(`${baseUrl}/cards`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cidade, atividadeId }),
      });
    },

    atualizarCard(id) {
      return requisitarJson(`${baseUrl}/cards/${encodeURIComponent(id)}`, {
        method: 'PUT',
      });
    },

    excluirCard(id) {
      return requisitarJson(`${baseUrl}/cards/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
    },

    obterPrevisaoCard(id) {
      return requisitarJson(
        `${baseUrl}/cards/${encodeURIComponent(id)}/forecast`,
      );
    },

    obterPrevisaoPorHoraCard(id, dia) {
      const params = new URLSearchParams({ dia });
      return requisitarJson(
        `${baseUrl}/cards/${encodeURIComponent(id)}/forecast?${params.toString()}`,
      );
    },
  };
}