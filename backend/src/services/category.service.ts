import { categoryRepository } from '../repositories/category.repository';

const DEFAULT_CATEGORIES = ['Їжа', 'Транспорт', 'Навчання', 'Розваги', 'Інше'];

export const categoryService = {
    async list() {
        const rows = await categoryRepository.findAll();
        return rows.map((c) => ({ id: c._id.toString(), name: c.name }));
    },

    /** Створює стандартні категорії під час першого запуску. */
    async ensureDefaults(): Promise<void> {
        if ((await categoryRepository.count()) === 0) {
            await categoryRepository.insertMany(DEFAULT_CATEGORIES);
        }
    },
};