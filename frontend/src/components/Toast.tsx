import { useEffect } from 'react';
import type { ToastMessage } from '../pages/EditorPage';
import '../styles/Toast.css';

interface ToastProps {
    messages: ToastMessage[];
    onRemove: (id: number) => void;
}

export default function Toast({ messages, onRemove }: ToastProps) {
    if (messages.length === 0) return null;
    return (
        <div className="toast-container">
            {messages.map((msg) => (
                <ToastItem key={msg.id} message={msg} onRemove={onRemove} />
            ))}
        </div>
    );
}

function ToastItem({ message, onRemove }: { message: ToastMessage; onRemove: (id: number) => void }) {
    useEffect(() => {
        const timer = setTimeout(() => onRemove(message.id), 3000);
        return () => clearTimeout(timer);
    }, [message.id, onRemove]);

    return (
        <div className="toast-item">
            {message.color && (
                <span className="toast-dot" style={{ background: message.color }} />
            )}
            <span className="toast-text">{message.text}</span>
        </div>
    );
}
