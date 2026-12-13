
import { asyncHandler } from '../utils/async-handler';
import {categoryService} from "../services/category.servise";

export const categoryController = {
    list: asyncHandler(async (_req, res) => {
        res.json(await categoryService.list());
    }),
};