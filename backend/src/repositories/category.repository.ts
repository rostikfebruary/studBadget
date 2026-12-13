import { CategoryModel } from '../models/category.model';

export const categoryRepository = {
    findAll() {
        return CategoryModel.find().sort({ _id: 1 }).lean();
    },

    findById(id: string) {
        return CategoryModel.findById(id).lean();
    },

    count() {
        return CategoryModel.countDocuments();
    },

    insertMany(names: string[]) {
        return CategoryModel.insertMany(names.map((name) => ({ name })));
    },
};