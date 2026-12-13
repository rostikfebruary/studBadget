import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { api, errorText } from '../api/client';
import type { Category, Notify } from '../api/types';
import { todayStr } from '../utils/dates';
import { MAX_KOP, toKop } from '../utils/money';

interface Props {
    notify: Notify;
    onDone: () => void;
}

export default function OperationPage({ notify, onDone }: Props) {
    const [categories, setCategories] = useState<Category[]>([]);
    const [type, setType] = useState<'expense' | 'income'>('expense');
    const [amount, setAmount] = useState('');
    const [date, setDate] = useState(todayStr());
    const [categoryId, setCategoryId] = useState('');
    const [comment, setComment] = useState('');

    useEffect(() => {
        let cancelled = false;
        api
            .getCategories()
            .then((list) => {
                if (cancelled) return;
                setCategories(list);
                setCategoryId((prev) => prev || list[0]?.id || '');
            })
            .catch((e) => notify(errorText(e)));
        return () => {
            cancelled = true;
        };
    }, [notify]);

    async function onSubmit(ev: FormEvent<HTMLFormElement>) {
        ev.preventDefault();
        const amountKop = toKop(amount);
        if (amountKop === null || amountKop < 1 || amountKop > MAX_KOP) {
            notify('Введіть суму від 0,01 до 1 000 000 грн, наприклад 150,50.');
            return;
        }
        if (!date) {
            notify('Вкажіть дату операції.');
            return;
        }
        try {
            await api.addTransaction({
                type,
                amountKop,
                txDate: date,
                comment,
                ...(type === 'expense' ? { categoryId } : {}),
            });
            notify('Операцію збережено.', 'info');
            onDone();
        } catch (e) {
            notify(errorText(e));
        }
    }

    return (
        <div className="card">
            <h2>Нова операція</h2>
            <form onSubmit={onSubmit} noValidate>
                <label>
                    Тип
                    <select value={type} onChange={(e) => setType(e.target.value as 'expense' | 'income')}>
                        <option value="expense">Витрата</option>
                        <option value="income">Дохід</option>
                    </select>
                </label>
                <label>
                    Сума, грн
                    <input
                        type="text"
                        inputMode="decimal"
                        placeholder="150,00"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                    />
                </label>
                <label>
                    Дата
                    <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                </label>
                {type === 'expense' && (
                    <label>
                        Категорія
                        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                            {categories.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name}
                                </option>
                            ))}
                        </select>
                    </label>
                )}
                <label>
                    Коментар (необов'язково)
                    <input
                        type="text"
                        maxLength={200}
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                    />
                </label>
                <button type="submit" className="primary">
                    Зберегти
                </button>
            </form>
        </div>
    );
}