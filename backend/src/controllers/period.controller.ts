import { periodService } from '../services/period.service';
import { asyncHandler } from '../utils/async-handler';

export const periodController = {
    get: asyncHandler(async (_req, res) => {
        res.json(await periodService.get());
    }),
    set: asyncHandler(async (req, res) => {
        res.json(await periodService.set(req.body));
    }),
};