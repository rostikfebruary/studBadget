export const MAX_KOP = 100_000_000; // 1 000 000 грн

/** "1234,50" або "1234.5" -> копійки; якщо формат неправильний, null. */
export function toKop(value: string): number | null {
    const s = value.trim().replace(/\s/g, '').replace(',', '.');
    if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
    const [h, c = ''] = s.split('.');
    return Number(h) * 100 + Number((c + '00').slice(0, 2));
}

/** копійки -> "1 234,50" */
export function fmt(kop: number): string {
    const sign = kop < 0 ? '-' : '';
    const abs = Math.abs(kop);
    const h = Math.floor(abs / 100)
        .toString()
        .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return `${sign}${h},${String(abs % 100).padStart(2, '0')}`;
}

/** копійки -> "1234,50" (для полів вводу) */
export function toInput(kop: number): string {
    return fmt(kop).replace(/\s/g, '');
}