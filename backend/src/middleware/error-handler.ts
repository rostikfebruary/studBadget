import { NextFunction, Request, Response } from 'express';
import { ValidationError } from '../core/types';

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
    if (err instanceof ValidationError) {
        const status = err.code.endsWith('NOT_FOUND') ? 404 : 400;
        res.status(status).json({ error: { code: err.code, message: err.message } });
        return;
    }
    if (err instanceof SyntaxError) {
        res.status(400).json({ error: { code: 'INVALID_JSON', message: 'Некоректний JSON у запиті.' } });
        return;
    }
    console.error(err);
    res.status(500).json({ error: { code: 'INTERNAL', message: 'Внутрішня помилка сервера.' } });
}