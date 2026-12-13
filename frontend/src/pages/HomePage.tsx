import { useEffect, useState } from 'react';
import { ApiError, api, errorText } from '../api/client';
import type { BudgetStatus, Notify, Plan, Transaction } from '../api/types';
import { todayStr } from '../utils/dates';
import { fmt } from '../utils/money';

interface Props {
    notify: Notify;
    onNeedSettings: () => void;
    onAdd: () => void;
}

const STATUS: Record<BudgetStatus, { text: string; cls: string }> = {
    WITHIN_LIMIT: { text: 'У межах ліміту', cls: 'ok' },
    LIMIT_EXCEEDED: { text: 'Ліміт перевищено', cls: 'warn' },
    INSUFFICIENT_FUNDS: { text: 'Коштів недостатньо', cls: 'bad' },
};

export default function HomePage({ notify, onNeedSettings, onAdd }: Props) {
    const [plan, setPlan] = useState<Plan | null>(null);
    const [today, setToday] = useState<Transaction[]>([]);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const p = await api.getPlan();
                const t = await api.getTransactions(todayStr());
                if (!cancelled) {
                    setPlan(p);
                    setToday(t);
                }
            } catch (e) {
                if (cancelled) return;
                if (e instanceof ApiError && e.code === 'NO_SETTINGS') {
                    notify('Спочатку задайте параметри періоду.');
                    onNeedSettings();
                } else if (e instanceof ApiError && e.code === 'INVALID_DAYS') {
                    notify('Дата наступного доходу настала або некоректна. Вкажіть нову.');
                    onNeedSettings();
                } else {
                    notify(errorText(e));
                }
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [notify, onNeedSettings]);

    if (!plan) return <p className="muted">Завантаження…</p>;

    const st = STATUS[plan.status];
    const rows: Array<[string, string]> = [
        ['Залишок на початок дня', `${fmt(plan.balanceStartOfDay)} грн`],
        ['Обов\'язкові платежі', `${fmt(plan.payments)} грн`],
        ['Заощадження', `${fmt(plan.savings)} грн`],
        ['Вільні кошти', `${fmt(plan.free)} грн`],
        ['Днів до доходу', String(plan.daysLeft)],
        ['Витрачено сьогодні', `${fmt(plan.spentToday)} грн`],
    ];

    return (
        <>
            <div className="card status">
                <div className="label">Денний ліміт</div>
                <div className="big">{fmt(plan.dailyLimit)} грн</div>
                <div className="label">Доступно на сьогодні</div>
                <div className="mid">{fmt(plan.available)} грн</div>
                <div className={`badge ${st.cls}`}>{st.text}</div>
                <p>{plan.explanation}</p>
            </div>

            <button type="button" className="primary" onClick={onAdd}>
                Додати витрату
            </button>

            <div className="card">
                <h2>Деталі розрахунку</h2>
                <dl>
                    {rows.map(([k, v]) => (
                        <div className="row" key={k}>
                            <dt>{k}</dt>
                            <dd>{v}</dd>
                        </div>
                    ))}
                </dl>
            </div>

            <div className="card">
                <h2>Операції за сьогодні</h2>
                <ul className="list">
                    {today.length === 0 && <li className="empty">Сьогодні операцій ще немає.</li>}
                    {today.map((t) => (
                        <li key={t.id}>
                            <div>
                                <div>{t.type === 'expense' ? (t.category ?? 'Витрата') : 'Дохід'}</div>
                                {t.comment && <div className="sub">{t.comment}</div>}
                            </div>
                            <div className={t.type}>
                                {t.type === 'expense' ? '-' : '+'}
                                {fmt(t.amountKop)} грн
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </>
    );
}