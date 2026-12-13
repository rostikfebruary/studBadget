import type { NoticeType } from '../api/types';

interface Props {
    text: string;
    type: NoticeType;
}

export default function Notice({ text, type }: Props) {
    return <div className={`message ${type}`}>{text}</div>;
}