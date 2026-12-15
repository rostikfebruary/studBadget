import { paymentRepository } from '../src/repositories/payment.repository';
import { paymentService } from '../src/services/payment.service';

jest.mock('../src/repositories/payment.repository');
const repo = jest.mocked(paymentRepository);

const ID = '507f1f77bcf86cd799439011';

beforeEach(() => jest.resetAllMocks());

describe('paymentService.add', () => {
    test('додає платіж', async () => {
        repo.create.mockResolvedValue({ _id: { toString: () => 'p1' } } as never);
        const r = await paymentService.add({ title: ' Гуртожиток ', amountKop: 80000, dueDate: '2026-12-15' });
        expect(r).toEqual({ id: 'p1' });
        expect(repo.create).toHaveBeenCalledWith({
            title: 'Гуртожиток',
            amountKop: 80000,
            dueDate: '2026-12-15',
        });
    });

    test('порожня назва', async () => {
        await expect(
            paymentService.add({ title: '  ', amountKop: 80000, dueDate: '2026-12-15' }),
        ).rejects.toHaveProperty('code', 'INVALID_TEXT');
        expect(repo.create).not.toHaveBeenCalled();
    });

    test('нульова сума', async () => {
        await expect(
            paymentService.add({ title: 'Інтернет', amountKop: 0, dueDate: '2026-12-15' }),
        ).rejects.toHaveProperty('code', 'INVALID_AMOUNT');
    });

    test('некоректна дата', async () => {
        await expect(
            paymentService.add({ title: 'Інтернет', amountKop: 10000, dueDate: '15.12.2026' }),
        ).rejects.toHaveProperty('code', 'INVALID_DATE');
    });
});

describe('paymentService.list', () => {
    test('перетворює записи на DTO', async () => {
        repo.findAll.mockResolvedValue([
            {
                _id: { toString: () => 'p1' },
                title: 'Гуртожиток',
                amountKop: 80000,
                dueDate: '2026-12-15',
                isPaid: false,
            },
            {
                _id: { toString: () => 'p2' },
                title: 'Зв\'язок',
                amountKop: 20000,
                dueDate: '2026-12-10',
                isPaid: true,
                paidDate: '2026-12-10',
            },
        ] as never);
        const r = await paymentService.list();
        expect(r[0]).toMatchObject({ id: 'p1', isPaid: false, paidDate: null });
        expect(r[1]).toMatchObject({ id: 'p2', isPaid: true, paidDate: '2026-12-10' });
    });
});

describe('paymentService.pay', () => {
    test('позначає платіж сплаченим', async () => {
        repo.markPaid.mockResolvedValue({ _id: ID } as never);
        const r = await paymentService.pay(ID, '2026-12-13');
        expect(r).toEqual({ id: ID, paidDate: '2026-12-13' });
        expect(repo.markPaid).toHaveBeenCalledWith(ID, '2026-12-13');
    });

    test('платіж не знайдено або вже сплачений', async () => {
        repo.markPaid.mockResolvedValue(null as never);
        await expect(paymentService.pay(ID, '2026-12-13')).rejects.toHaveProperty(
            'code',
            'PAYMENT_NOT_FOUND',
        );
    });

    test('некоректний ідентифікатор', async () => {
        await expect(paymentService.pay('abc', '2026-12-13')).rejects.toHaveProperty(
            'code',
            'INVALID_ID',
        );
        expect(repo.markPaid).not.toHaveBeenCalled();
    });
});