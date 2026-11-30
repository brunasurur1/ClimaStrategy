import { criarResultado } from './IEstrategia';
import type { IEstrategia, ResultadoAvaliacao } from './IEstrategia';
import type { CondicoesClimaticas } from '../interfaces/CondicoesClimaticas';

/**
 * Limites de cada atividade (antes eram números mágicos).
 * Unidades: temperatura em °C, vento em km/h, chuva em % (0-100).
 */
const CORRER_CHUVA_MAX = 50;
const CORRER_TEMP_MAX = 30;

const PRAIA_TEMP_MIN = 23;
const PRAIA_CHUVA_MAX = 30;

const PIQUENIQUE_VENTO_MAX = 20;
const PIQUENIQUE_CHUVA_MAX = 40;

const CICLISMO_CHUVA_MAX = 40;
const CICLISMO_VENTO_MAX = 25;
const CICLISMO_TEMP_MAX = 32;

const TRILHA_CHUVA_MAX = 30;
const TRILHA_VENTO_MAX = 30;
const TRILHA_TEMP_MIN = 12;

const ACAMPAMENTO_CHUVA_MAX = 30;
const ACAMPAMENTO_VENTO_MAX = 25;
const ACAMPAMENTO_TEMP_MIN = 10;

export class EstrategiaCorrer implements IEstrategia {
  avaliar(clima: CondicoesClimaticas): ResultadoAvaliacao {
    if (clima.probabilidadeChuva > CORRER_CHUVA_MAX) {
      return criarResultado('CHUVA_FORTE');
    }

    if (clima.temperatura > CORRER_TEMP_MAX) {
      return criarResultado('CALOR_EXCESSIVO');
    }

    return criarResultado('FAVORAVEL');
  }
}

export class EstrategiaPraia implements IEstrategia {
  avaliar(clima: CondicoesClimaticas): ResultadoAvaliacao {
    if (clima.temperatura < PRAIA_TEMP_MIN) {
      return criarResultado('FRIO');
    }

    if (clima.probabilidadeChuva > PRAIA_CHUVA_MAX) {
      return criarResultado('CHUVA_FORTE');
    }

    return criarResultado('FAVORAVEL');
  }
}

export class EstrategiaPiquenique implements IEstrategia {
  avaliar(clima: CondicoesClimaticas): ResultadoAvaliacao {
    if (clima.velocidadeVento > PIQUENIQUE_VENTO_MAX) {
      return criarResultado('VENTO_FORTE');
    }

    if (clima.probabilidadeChuva > PIQUENIQUE_CHUVA_MAX) {
      return criarResultado('CHUVA_FORTE');
    }

    return criarResultado('FAVORAVEL');
  }
}

export class EstrategiaCiclismo implements IEstrategia {
  avaliar(clima: CondicoesClimaticas): ResultadoAvaliacao {
    if (clima.probabilidadeChuva > CICLISMO_CHUVA_MAX) {
      return criarResultado('CHUVA_FORTE');
    }

    if (clima.velocidadeVento > CICLISMO_VENTO_MAX) {
      return criarResultado('VENTO_FORTE');
    }

    if (clima.temperatura > CICLISMO_TEMP_MAX) {
      return criarResultado('CALOR_EXCESSIVO');
    }

    return criarResultado('FAVORAVEL');
  }
}

export class EstrategiaTrilha implements IEstrategia {
  avaliar(clima: CondicoesClimaticas): ResultadoAvaliacao {
    if (clima.probabilidadeChuva > TRILHA_CHUVA_MAX) {
      return criarResultado('CHUVA_FORTE');
    }

    if (clima.velocidadeVento > TRILHA_VENTO_MAX) {
      return criarResultado('VENTO_FORTE');
    }

    if (clima.temperatura < TRILHA_TEMP_MIN) {
      return criarResultado('FRIO');
    }

    return criarResultado('FAVORAVEL');
  }
}

export class EstrategiaAcampamento implements IEstrategia {
  avaliar(clima: CondicoesClimaticas): ResultadoAvaliacao {
    if (clima.probabilidadeChuva > ACAMPAMENTO_CHUVA_MAX) {
      return criarResultado('CHUVA_FORTE');
    }

    if (clima.velocidadeVento > ACAMPAMENTO_VENTO_MAX) {
      return criarResultado('VENTO_FORTE');
    }

    if (clima.temperatura < ACAMPAMENTO_TEMP_MIN) {
      return criarResultado('FRIO');
    }

    return criarResultado('FAVORAVEL');
  }
}