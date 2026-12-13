import { paymentService } from '../services/payment.service';
import { asyncHandler } from '../utils/async-handler';

export const paymentController = {
    list: asyncHandler(async (_req, res) => {
        res.json(await paymentService.list());
    }),
    add: asyncHandler(async (req, res) => {
        res.status(201).json(await paymentService.add(req.body));
    }),
    pay: asyncHandler(async (req, res) => {
        res.json(await paymentService.pay(req.params.id));
    }),
};