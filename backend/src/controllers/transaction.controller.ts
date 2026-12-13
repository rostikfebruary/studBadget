import { transactionService } from '../services/transaction.service';
import { asyncHandler } from '../utils/async-handler';

export const transactionController = {
    list: asyncHandler(async (req, res) => {
        const day = typeof req.query.date === 'string' ? req.query.date : undefined;
        res.json(await transactionService.list(day));
    }),
    add: asyncHandler(async (req, res) => {
        res.status(201).json(await transactionService.add(req.body));
    }),
};