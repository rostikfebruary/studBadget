import request from 'supertest';
import { createApp } from '../src/app';
import { ValidationError } from '../src/core/types';
import { paymentService } from '../src/services/payment.service';
import { planService } from '../src/services/plan.service';
import { transactionService } from '../src/services/transaction.service';

jest.mock('../src/services/plan.service');
jest.mock('../src/services/payment.service');
jest.mock('../src/services/transaction.service');

const plan = jest.mocked(planService);
const payments = jest.mocked(paymentService);
const transactions = jest.mocked(transactionService);

beforeEach(() => jest.resetAllMocks());
afterEach(() => jest.restoreAllMocks());

describe('REST API', () => {
    test('GET /api/plan повертає 200 і JSON', async () => {
        plan.getPlan.mockResolvedValue({ status: 'WITHIN_LIMIT' } as never);
        const res = await request(createApp()).get('/api/plan');
        expect(res.status).toBe(200);
        expect(res.body.status).toBe('WITHIN_LIMIT');
    });

    test('помилка перевірки дає 400 з кодом і повідомленням', async () => {
        plan.getPlan.mockRejectedValue(new ValidationError('NO_SETTINGS', 'Задайте параметри.'));
        const res = await request(createApp()).get('/api/plan');
        expect(res.status).toBe(400);
        expect(res.body).toEqual({ error: { code: 'NO_SETTINGS', message: 'Задайте параметри.' } });
    });

    test('платіж не знайдено дає 404', async () => {
        payments.pay.mockRejectedValue(new ValidationError('PAYMENT_NOT_FOUND', 'Не знайдено.'));
        const res = await request(createApp()).patch('/api/payments/abc/pay');
        expect(res.status).toBe(404);
        expect(res.body.error.code).toBe('PAYMENT_NOT_FOUND');
    });

    test('POST /api/transactions повертає 201', async () => {
        transactions.add.mockResolvedValue({ id: 'tx1' } as never);
        const res = await request(createApp())
            .post('/api/transactions')
            .send({ type: 'income', amountKop: 1000, txDate: '2026-12-13' });
        expect(res.status).toBe(201);
        expect(res.body).toEqual({ id: 'tx1' });
    });

    test('некоректний JSON дає 400', async () => {
        const res = await request(createApp())
            .post('/api/transactions')
            .set('Content-Type', 'application/json')
            .send('{bad json');
        expect(res.status).toBe(400);
        expect(res.body.error.code).toBe('INVALID_JSON');
    });

    test('непередбачена помилка дає 500 без деталей', async () => {
        jest.spyOn(console, 'error').mockImplementation(() => undefined);
        plan.getPlan.mockRejectedValue(new Error('boom'));
        const res = await request(createApp()).get('/api/plan');
        expect(res.status).toBe(500);
        expect(res.body.error.code).toBe('INTERNAL');
        expect(JSON.stringify(res.body)).not.toContain('boom');
    });

    test('CORS дозволяє запити з фронтенда', async () => {
        plan.getPlan.mockResolvedValue({ status: 'WITHIN_LIMIT' } as never);
        const res = await request(createApp()).get('/api/plan').set('Origin', 'http://localhost:5173');
        expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    });
});