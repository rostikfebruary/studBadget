
import { asyncHandler } from '../utils/async-handler';
import {categoryService} from "../services/category.service";

export const categoryController = {
    list: asyncHandler(async (_req, res) => {
        res.json(await categoryService.list());
    }),
};