/**
 * Classe base para erros de domínio que possuem um código de status HTTP
 * semântico associado. Permite ao middleware central mapear respostas HTTP
 * sem inspecionar strings de mensagem.
 */
export abstract class ErroDeDominio extends Error {
  public readonly statusCode: number;

  constructor(mensagem: string, statusCode: number) {
    super(mensagem);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class CardNaoEncontrado extends ErroDeDominio {
  constructor(mensagem = 'Card não encontrado.') {
    super(mensagem, 404);
  }
}

export class CidadeNaoEncontrada extends ErroDeDominio {
  constructor(mensagem = 'Cidade não encontrada.') {
    super(mensagem, 404);
  }
}

export class AtividadeNaoEncontrada extends ErroDeDominio {
  constructor(mensagem = 'Atividade não encontrada.') {
    super(mensagem, 404);
  }
}

export class ProvedorIndisponivel extends ErroDeDominio {
  constructor(mensagem = 'Serviço de clima temporariamente indisponível.') {
    super(mensagem, 502);
  }
}
