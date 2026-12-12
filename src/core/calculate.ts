import { PlanInput, PlanResult, BudgetStatus } from './types';
import { validatePlanInput } from './validation';
import { buildExplanation } from './explain';

export function calculatePlan(input: PlanInput): PlanResult {
    validatePlanInput(input);

    const { balanceStartOfDay: B, payments: P, savings: S, spentToday: E, daysLeft: d } = input;

    const free = B - P - S;
    const dailyLimit = Math.floor(Math.max(0, free) / d);
    const available = dailyLimit - E;

    let status: BudgetStatus;
    if (free <= 0) status = 'INSUFFICIENT_FUNDS';
    else if (E > dailyLimit) status = 'LIMIT_EXCEEDED';
    else status = 'WITHIN_LIMIT';

    return {
        free,
        dailyLimit,
        available,
        status,
        explanation: buildExplanation(status, free, dailyLimit, available, d),
    };
}