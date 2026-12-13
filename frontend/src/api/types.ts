export type BudgetStatus = 'WITHIN_LIMIT' | 'LIMIT_EXCEEDED' | 'INSUFFICIENT_FUNDS';

export interface Plan {
    date: string;
    nextIncomeDate: string;
    balanceStartOfDay: number;
    payments: number;
    savings: number;
    daysLeft: number;
    spentToday: number;
    free: number;
    dailyLimit: number;
    available: number;
    status: BudgetStatus;
    explanation: string;
}

export interface Period {
    openingBalanceKop: number;
    savingsKop: number;
    periodStart: string;
    nextIncomeDate: string;
}

export interface Category {
    id: string;
    name: string;
}

export interface Transaction {
    id: string;
    type: 'income' | 'expense';
    amountKop: number;
    txDate: string;
    category: string | null;
    comment: string | null;
}

export interface Payment {
    id: string;
    title: string;
    amountKop: number;
    dueDate: string;
    isPaid: boolean;
    paidDate: string | null;
}

export type TabName = 'home' | 'operation' | 'payments' | 'period';
export type NoticeType = 'error' | 'info';
export type Notify = (text: string, type?: NoticeType) => void;