import { ValidationError } from '../core/types';
import { paymentRepository } from '../repositories/payment.repository';
import { todayStr } from '../utils/dates';
import { amount, asBody, date, objectId, text } from '../utils/validators';

export const paymentService = {
    async add(body: unknown) {
        const b = asBody(body);
        const title = text(b.title, 'назва платежу', 100, true) as string;
        const amountKop = amount(b.amountKop, 'сума платежу', 1);
        const dueDate = date(b.dueDate, 'дата сплати');
        const created = await paymentRepository.create({ title, amountKop, dueDate });
        return { id: created._id.toString() };
    },

    async list() {
        const rows = await paymentRepository.findAll();
        return rows.map((p) => ({
            id: p._id.toString(),
            title: p.title,
            amountKop: p.amountKop,
            dueDate: p.dueDate,
            isPaid: p.isPaid,
            paidDate: p.paidDate ?? null,
        }));
    },

    async pay(rawId: unknown, today: string = todayStr()) {
        const id = objectId(rawId, 'платіж');
        const updated = await paymentRepository.markPaid(id, today);
        if (!updated) {
            throw new ValidationError('PAYMENT_NOT_FOUND', 'Неоплачений платіж не знайдено.');
        }
        return { id, paidDate: today };
    },
};