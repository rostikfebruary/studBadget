import { calculatePlan } from '../core/calculate';
import { PlanResult } from '../core/types';
import { paymentRepository } from '../repositories/payment.repository';
import { transactionRepository } from '../repositories/transaction.repository';
import { daysBetween, todayStr } from '../utils/dates';
import { periodService } from './period.service';

export interface PlanResponse extends PlanResult {
    date: string;
    nextIncomeDate: string;
    balanceStartOfDay: number;
    payments: number;
    savings: number;
    daysLeft: number;
    spentToday: number;
}

export const planService = {
    async getPlan(today: string = todayStr()): Promise<PlanResponse> {
        const period = await periodService.require();
        const daysLeft = daysBetween(today, period.nextIncomeDate);

        const [sums, paidTotal, payments] = await Promise.all([
            transactionRepository.sums(period.periodStart, today),
            paymentRepository.sumPaid(),
            paymentRepository.sumUnpaidDueBefore(period.nextIncomeDate),
        ]);

        // Залишок на початок дня: поточний залишок + витрати за сьогодні.
        const balanceStartOfDay =
            period.openingBalanceKop + sums.income - sums.expense - paidTotal + sums.spentToday;

        const result = calculatePlan({
            balanceStartOfDay,
            payments,
            savings: period.savingsKop,
            spentToday: sums.spentToday,
            daysLeft,
        });

        return {
            date: today,
            nextIncomeDate: period.nextIncomeDate,
            balanceStartOfDay,
            payments,
            savings: period.savingsKop,
            daysLeft,
            spentToday: sums.spentToday,
            ...result,
        };
    },
};