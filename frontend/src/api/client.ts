import type { Category, Payment, Period, Plan, Transaction } from './types';

const BASE: string = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';

export class ApiError extends Error {
    code: string | undefined;

    constructor(message: string, code?: string) {
        super(message);
        this.code = code;
    }
}

export function errorText(e: unknown): string {
    return e instanceof Error ? e.message : 'Невідома помилка.';
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
    let res: Response;
    try {
        res = await fetch(`${BASE}${path}`, {
            headers: { 'Content-Type': 'application/json' },
            ...options,
        });
    } catch {
        throw new ApiError('Не вдалося зв\'язатися із сервером. Перевірте, чи він запущений.', 'NETWORK');
    }
    const data: unknown = await res.json().catch(() => null);
    if (!res.ok) {
        const err = (data as { error?: { code?: string; message?: string } } | null)?.error;
        throw new ApiError(err?.message ?? 'Помилка запиту.', err?.code);
    }
    return data as T;
}

export const api = {
    getPlan: () => request<Plan>('/plan'),

    getPeriod: () => request<Period | null>('/period'),
    setPeriod: (body: Period) =>
        request<Period>('/period', { method: 'PUT', body: JSON.stringify(body) }),

    getCategories: () => request<Category[]>('/categories'),

    getTransactions: (date: string) => request<Transaction[]>(`/transactions?date=${date}`),
    addTransaction: (body: {
        type: 'income' | 'expense';
        amountKop: number;
        txDate: string;
        categoryId?: string;
        comment: string;
    }) => request<{ id: string }>('/transactions', { method: 'POST', body: JSON.stringify(body) }),

    getPayments: () => request<Payment[]>('/payments'),
    addPayment: (body: { title: string; amountKop: number; dueDate: string }) =>
        request<{ id: string }>('/payments', { method: 'POST', body: JSON.stringify(body) }),
    payPayment: (id: string) =>
        request<{ id: string; paidDate: string }>(`/payments/${id}/pay`, { method: 'PATCH' }),
};