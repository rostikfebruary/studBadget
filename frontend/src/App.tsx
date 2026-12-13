import { useCallback, useRef, useState } from 'react';
import type { NoticeType, TabName } from './api/types';
import Notice from './components/Notice';
import HomePage from './pages/HomePage';
import OperationPage from './pages/OperationPage';
import PaymentsPage from './pages/PaymentsPage';
import PeriodPage from './pages/PeriodPage';

const TABS: Array<{ id: TabName; label: string }> = [
  { id: 'home', label: 'Головна' },
  { id: 'operation', label: 'Операція' },
  { id: 'payments', label: 'Платежі' },
  { id: 'period', label: 'Параметри' },
];

interface NoticeState {
  text: string;
  type: NoticeType;
}

export default function App() {
  const [tab, setTab] = useState<TabName>('home');
  const [notice, setNotice] = useState<NoticeState | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const notify = useCallback((text: string, type: NoticeType = 'error') => {
    setNotice({ text, type });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNotice(null), 6000);
  }, []);

  const goHome = useCallback(() => setTab('home'), []);
  const goOperation = useCallback(() => setTab('operation'), []);
  const goPeriod = useCallback(() => setTab('period'), []);

  return (
      <>
        <header>
          <h1>StudBudget</h1>
          <nav>
            {TABS.map((t) => (
                <button
                    key={t.id}
                    type="button"
                    className={`tab${tab === t.id ? ' active' : ''}`}
                    onClick={() => setTab(t.id)}
                >
                  {t.label}
                </button>
            ))}
          </nav>
        </header>

        <main>
          {notice && <Notice text={notice.text} type={notice.type} />}
          {tab === 'home' && (
              <HomePage notify={notify} onNeedSettings={goPeriod} onAdd={goOperation} />
          )}
          {tab === 'operation' && <OperationPage notify={notify} onDone={goHome} />}
          {tab === 'payments' && <PaymentsPage notify={notify} />}
          {tab === 'period' && <PeriodPage notify={notify} onDone={goHome} />}
        </main>
      </>
  );
}