import { ValidationError } from '../core/types';
import { categoryRepository } from '../repositories/category.repository';
import { transactionRepository } from '../repositories/transaction.repository';
import { asBody, amount, date, objectId, text } from '../utils/validators';
import { periodService } from './period.service';

export const transactionService = {
    async add(body: unknown) {
        const b = asBody(body);
        const period = await periodService.require();

        if (b.type !== 'income' && b.type !== 'expense') {
            throw new ValidationError('INVALID_TYPE', 'Тип операції: income або expense.');
        }
        const amountKop = amount(b.amountKop, 'сума операції', 1);
        const txDate = date(b.txDate, 'дата операції');
        if (txDate < period.periodStart) {
            throw new ValidationError('INVALID_DATE', 'Дата операції раніше за початок періоду.');
        }
        const comment = text(b.comment, 'коментар', 200, false);

        let categoryId: string | null = null;
        if (b.type === 'expense') {
            if (b.categoryId === undefined || b.categoryId === null) {
                throw new ValidationError('INVALID_CATEGORY', 'Для витрати потрібна категорія.');
            }
            categoryId = objectId(b.categoryId, 'категорія');
            if (!(await categoryRepository.findById(categoryId))) {
                throw new ValidationError('INVALID_CATEGORY', 'Такої категорії не існує.');
            }
        }

        const created = await transactionRepository.create({
            type: b.type,
            amountKop,
            txDate,
            categoryId,
            comment,
        });
        return { id: created._id.toString() };
    },

    async list(day?: string) {
        const checkedDay = day === undefined ? undefined : date(day, 'дата');
        const [rows, cats] = await Promise.all([
            transactionRepository.findAll(checkedDay),
            categoryRepository.findAll(),
        ]);
        const names = new Map(cats.map((c) => [c._id.toString(), c.name]));
        return rows.map((r) => ({
            id: r._id.toString(),
            type: r.type,
            amountKop: r.amountKop,
            txDate: r.txDate,
            category: r.categoryId ? (names.get(r.categoryId.toString()) ?? null) : null,
            comment: r.comment ?? null,
        }));
    },
};