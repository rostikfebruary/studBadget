import { ValidationError } from '../core/types';
import { MAX_AMOUNT_KOP } from '../core/validation';
import { isValidDate } from './dates';

export type Body = Record<string, unknown>;

export function asBody(b: unknown): Body {
    return b !== null && typeof b === 'object' ? (b as Body) : {};
}

export function amount(v: unknown, name: string, min = 0): number {
    if (typeof v !== 'number' || !Number.isInteger(v) || v < min || v > MAX_AMOUNT_KOP) {
        throw new ValidationError('INVALID_AMOUNT', `Некоректна сума: ${name}.`);
    }
    return v;
}

export function date(v: unknown, name: string): string {
    if (!isValidDate(v)) {
        throw new ValidationError('INVALID_DATE', `Некоректна дата: ${name}. Формат РРРР-ММ-ДД.`);
    }
    return v;
}

export function text(v: unknown, name: string, max: number, required: boolean): string | null {
    const t = typeof v === 'string' ? v.trim() : '';
    if (t === '') {
        if (required) throw new ValidationError('INVALID_TEXT', `Не заповнено: ${name}.`);
        return null;
    }
    if (t.length > max) {
        throw new ValidationError('INVALID_TEXT', `Задовге значення: ${name} (до ${max} символів).`);
    }
    return t;
}

export function objectId(v: unknown, name: string): string {
    if (typeof v !== 'string' || !/^[a-f\d]{24}$/i.test(v)) {
        throw new ValidationError('INVALID_ID', `Некоректний ідентифікатор: ${name}.`);
    }
    return v;
}