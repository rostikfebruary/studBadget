export type BudgetStatus = 'WITHIN_LIMIT' | 'LIMIT_EXCEEDED' | 'INSUFFICIENT_FUNDS';

/** Усі суми в копійках. */
export interface PlanInput {
    balanceStartOfDay: number; // B
    payments: number;          // P
    savings: number;           // S
    spentToday: number;        // E
    daysLeft: number;          // d
}

export interface PlanResult {
    free: number;       // F
    dailyLimit: number; // L
    available: number;  // R
    status: BudgetStatus;
    explanation: string;
}

export class ValidationError extends Error {
    constructor(public code: string, message: string) {
        super(message);
        this.name = 'ValidationError';
    }
}