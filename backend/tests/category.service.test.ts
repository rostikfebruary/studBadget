import { categoryRepository } from '../src/repositories/category.repository';
import {categoryService} from "../src/services/category.service";

jest.mock('../src/repositories/category.repository');
const repo = jest.mocked(categoryRepository);

beforeEach(() => jest.resetAllMocks());

describe('categoryService', () => {
    test('list перетворює записи на DTO', async () => {
        repo.findAll.mockResolvedValue([{ _id: { toString: () => 'c1' }, name: 'Їжа' }] as never);
        expect(await categoryService.list()).toEqual([{ id: 'c1', name: 'Їжа' }]);
    });

    test('ensureDefaults створює категорії у порожній базі', async () => {
        repo.count.mockResolvedValue(0 as never);
        await categoryService.ensureDefaults();
        expect(repo.insertMany).toHaveBeenCalledTimes(1);
        expect(repo.insertMany).toHaveBeenCalledWith(expect.arrayContaining(['Їжа', 'Транспорт']));
    });

    test('ensureDefaults нічого не робить, якщо категорії вже є', async () => {
        repo.count.mockResolvedValue(5 as never);
        await categoryService.ensureDefaults();
        expect(repo.insertMany).not.toHaveBeenCalled();
    });
});