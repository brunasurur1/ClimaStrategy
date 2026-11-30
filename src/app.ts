import express from 'express';
import path from 'node:path';
import cors from 'cors';
import { montarCasosDeUso, type CasosDeUso } from './main';
import { errorHandler } from './middlewares/errorHandler';
import {
  cardIdParamSchema,
  criarCardSchema,
  forecastQuerySchema,
} from './schemas/cardSchemas';

// Função principal para iniciar o servidor
export function createApp(casosDeUso: CasosDeUso = montarCasosDeUso()) {
  const app = express();

  // Middlewares
  app.use(cors()); // Permite acesso do frontend
  app.use(express.json()); // Habilita o parsing de JSON no body
  // Entrega a página do front (pasta public) pelo próprio servidor
  app.use(express.static(path.resolve(process.cwd(), 'public')));

  // --- DEFINIÇÃO DAS ROTAS (CONTROLLERS) ---

  // [GET] /atividades - Lista atividades para o <select> do frontend
  app.get('/atividades', async (_req, res) => {
    const atividades = await casosDeUso.listarAtividades.executar();
    res.json(atividades);
  });

  // [GET] /cards - (READ) Lista todos os cards
  app.get('/cards', async (_req, res) => {
    const cards = await casosDeUso.listarCards.executar();
    res.json(cards);
  });

  // [POST] /cards - (CREATE) Cria um novo card
  app.post('/cards', async (req, res) => {
    const { cidade, atividadeId } = criarCardSchema.parse(req.body);
    const novoCard = await casosDeUso.criarCard.executar(cidade, atividadeId);
    res.status(201).json(novoCard);
  });

  // [PUT] /cards/:id - (UPDATE) Atualiza um card
  app.put('/cards/:id', async (req, res) => {
    const { id } = cardIdParamSchema.parse(req.params);
    const cardAtualizado = await casosDeUso.atualizarCard.executar(id);
    res.json(cardAtualizado);
  });

  // [DELETE] /cards/:id - (DELETE) Remove um card
  app.delete('/cards/:id', async (req, res) => {
    const { id } = cardIdParamSchema.parse(req.params);
    await casosDeUso.excluirCard.executar(id);
    res.status(204).send();
  });

  // [GET] /cards/:id/forecast - Previsão por dia ou por hora (?dia=YYYY-MM-DD)
  app.get('/cards/:id/forecast', async (req, res) => {
    const { id } = cardIdParamSchema.parse(req.params);
    const { dia } = forecastQuerySchema.parse(req.query);

    if (dia) {
      const previsaoPorHora =
        await casosDeUso.obterPrevisaoPorHoraDoCard.executar(id, dia);
      res.json(previsaoPorHora);
      return;
    }

    const previsaoComEstrategia =
      await casosDeUso.obterPrevisaoDoCard.executar(id);
    res.json(previsaoComEstrategia);
  });

  // Middleware central de tratamento de erros (deve ficar após todas as rotas)
  app.use(errorHandler);

  return app;
}