import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { api, errorText } from '../api/client';
import type { Notify, Payment } from '../api/types';
import { todayStr } from '../utils/dates';
import { MAX_KOP, fmt, toKop } from '../utils/money';

interface Props {
    notify: Notify;
}

export default function PaymentsPage({ notify }: Props) {
    const [list, setList] = useState<Payment[]>([]);
    const [version, setVersion] = useState(0);
    const [title, setTitle] = useState('');
    const [amount, setAmount] = useState('');
    const [due, setDue] = useState(todayStr());

    useEffect(() => {
        let cancelled = false;
        api
            .getPayments()
            .then((data) => {
                if (!cancelled) setList(data);
            })
            .catch((e) => notify(errorText(e)));
        return () => {
            cancelled = true;
        };
    }, [version, notify]);

    async function onSubmit(ev: FormEvent<HTMLFormElement>) {
        ev.preventDefault();
        const amountKop = toKop(amount);
        if (title.trim() === '') {
            notify('Вкажіть назву платежу.');
            return;
        }
        if (amountKop === null || amountKop < 1 || amountKop > MAX_KOP) {
            notify('Введіть суму від 0,01 до 1 000 000 грн.');
            return;
        }
        if (!due) {
            notify('Вкажіть дату сплати.');
            return;
        }
        try {
            await api.addPayment({ title: title.trim(), amountKop, dueDate: due });
            setTitle('');
            setAmount('');
            notify('Платіж додано.', 'info');
            setVersion((v) => v + 1);
        } catch (e) {
            notify(errorText(e));
        }
    }

    async function onPay(id: string) {
        try {
            await api.payPayment(id);
            notify('Платіж позначено сплаченим.', 'info');
            setVersion((v) => v + 1);
        } catch (e) {
            notify(errorText(e));
        }
    }

    return (
        <>
            <div className="card">
                <h2>Обов'язкові платежі</h2>
                <ul className="list">
                    {list.length === 0 && <li className="empty">Платежів ще немає.</li>}
                    {list.map((p) => (
                        <li key={p.id}>
                            <div>
                                <div>{p.title}</div>
                                <div className="sub">
                                    {fmt(p.amountKop)} грн, до {p.dueDate}
                                </div>
                            </div>
                            {p.isPaid ? (
                                <div className="paid">сплачено {p.paidDate}</div>
                            ) : (
                                <button type="button" className="small-btn" onClick={() => onPay(p.id)}>
                                    Сплачено
                                </button>
                            )}
                        </li>
                    ))}
                </ul>
            </div>

            <div className="card">
                <h2>Новий платіж</h2>
                <form onSubmit={onSubmit} noValidate>
                    <label>
                        Назва
                        <input
                            type="text"
                            maxLength={100}
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                    </label>
                    <label>
                        Сума, грн
                        <input
                            type="text"
                            inputMode="decimal"
                            placeholder="800,00"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                        />
                    </label>
                    <label>
                        Дата сплати
                        <input type="date" value={due} onChange={(e) => setDue(e.target.value)} />
                    </label>
                    <button type="submit" className="primary">
                        Додати
                    </button>
                </form>
            </div>
        </>
    );
}