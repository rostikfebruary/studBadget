import { planService } from '../services/plan.service';
import { asyncHandler } from '../utils/async-handler';

export const planController = {
    get: asyncHandler(async (_req, res) => {
        res.json(await planService.getPlan());
    }),
};