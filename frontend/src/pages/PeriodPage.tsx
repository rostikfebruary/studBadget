import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { api, errorText } from '../api/client';
import type { Notify } from '../api/types';
import { todayStr } from '../utils/dates';
import { MAX_KOP, toInput, toKop } from '../utils/money';

interface Props {
    notify: Notify;
    onDone: () => void;
}

export default function PeriodPage({ notify, onDone }: Props) {
    const [opening, setOpening] = useState('');
    const [savings, setSavings] = useState('');
    const [start, setStart] = useState(todayStr());
    const [next, setNext] = useState('');

    useEffect(() => {
        let cancelled = false;
        api
            .getPeriod()
            .then((p) => {
                if (cancelled || !p) return;
                setOpening(toInput(p.openingBalanceKop));
                setSavings(toInput(p.savingsKop));
                setStart(p.periodStart);
                setNext(p.nextIncomeDate);
            })
            .catch((e) => notify(errorText(e)));
        return () => {
            cancelled = true;
        };
    }, [notify]);

    async function onSubmit(ev: FormEvent<HTMLFormElement>) {
        ev.preventDefault();
        const openingBalanceKop = toKop(opening);
        const savingsKop = toKop(savings);
        if (openingBalanceKop === null || openingBalanceKop > MAX_KOP) {
            notify('Введіть початковий залишок від 0 до 1 000 000 грн.');
            return;
        }
        if (savingsKop === null || savingsKop > MAX_KOP) {
            notify('Введіть суму заощаджень від 0 до 1 000 000 грн (можна 0).');
            return;
        }
        if (!start || !next) {
            notify('Вкажіть обидві дати.');
            return;
        }
        if (next <= todayStr()) {
            notify('Дата наступного доходу має бути пізнішою за сьогодні.');
            return;
        }
        try {
            await api.setPeriod({
                openingBalanceKop,
                savingsKop,
                periodStart: start,
                nextIncomeDate: next,
            });
            notify('Параметри збережено.', 'info');
            onDone();
        } catch (e) {
            notify(errorText(e));
        }
    }

    return (
        <div className="card">
            <h2>Параметри періоду</h2>
            <form onSubmit={onSubmit} noValidate>
                <label>
                    Початковий залишок, грн
                    <input
                        type="text"
                        inputMode="decimal"
                        placeholder="3000,00"
                        value={opening}
                        onChange={(e) => setOpening(e.target.value)}
                    />
                </label>
                <label>
                    Заощадження, грн
                    <input
                        type="text"
                        inputMode="decimal"
                        placeholder="200,00"
                        value={savings}
                        onChange={(e) => setSavings(e.target.value)}
                    />
                </label>
                <label>
                    Початок періоду
                    <input type="date" value={start} onChange={(e) => setStart(e.target.value)} />
                </label>
                <label>
                    Дата наступного доходу
                    <input type="date" value={next} onChange={(e) => setNext(e.target.value)} />
                </label>
                <button type="submit" className="primary">
                    Зберегти
                </button>
            </form>
        </div>
    );
}