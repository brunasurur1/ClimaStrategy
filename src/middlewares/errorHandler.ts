import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { ErroDeDominio } from '../domain/erros/ErrosDeDominio';

export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  void _next;

  if (error instanceof ZodError) {
    const primeiraMensagem =
      error.issues[0]?.message ?? 'Dados de entrada inválidos.';
    res.status(400).json({ message: primeiraMensagem });
    return;
  }

  if (error instanceof ErroDeDominio) {
    res.status(error.statusCode).json({ message: error.message });
    return;
  }

  const mensagem =
    error instanceof Error ? error.message : 'Erro interno do servidor.';
  res.status(500).json({ message: mensagem });
}
