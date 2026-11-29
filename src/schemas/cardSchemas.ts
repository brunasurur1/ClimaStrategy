import { z } from 'zod';

export const criarCardSchema = z.object({
  cidade: z
    .string({ error: 'Cidade é obrigatória.' })
    .trim()
    .min(1, 'Cidade é obrigatória.'),
  atividadeId: z
    .string({ error: 'atividadeId é obrigatório.' })
    .trim()
    .min(1, 'atividadeId é obrigatório.'),
});

export const cardIdParamSchema = z.object({
  id: z
    .string({ error: 'ID do card é obrigatório.' })
    .trim()
    .min(1, 'ID do card é obrigatório.'),
});
