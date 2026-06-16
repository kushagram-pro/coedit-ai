import { useState } from 'react';
import { LANGUAGES, findLanguage } from '../languages';
import type { User } from '../pages/EditorPage';
import '../styles/TopBar.css';

interface TopBarProps {
    roomId: string;
    users: User[];
    language: string;
    connected: boolean;
    onLanguageChange: (language: string) => void;
    onLeave: () => void;
}

export default function TopBar({
    roomId,
    users,
    language,
    connected,
    onLanguageChange,
    onLeave,
}: TopBarProps) {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(roomId).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    const currentLang = findLanguage(language);

    return (
        <div className="topbar">
            <div className="topbar-left">
                <span className="topbar-title">CoEdit AI</span>
                <span
                    className={`topbar-status ${connected ? 'status--connected' : 'status--disconnected'}`}
                    title={connected ? 'Connected' : 'Disconnected'}
                />
            </div>

            <div className="topbar-meta">
                <button className="topbar-room-btn" onClick={handleCopy} title="Click to copy Room ID">
                    <span className="topbar-room-label">Room</span>
                    <strong className="topbar-room-id">{roomId}</strong>
                    <span className="topbar-copy-hint">{copied ? '✓' : '⧉'}</span>
                </button>

                <div className="topbar-avatars">
                    {users.map((user) => (
                        <span
                            key={user.id}
                            className="topbar-avatar"
                            style={{ background: user.color }}
                            title={user.name}
                        >
                            {user.name[0].toUpperCase()}
                        </span>
                    ))}
                </div>

                <div className="topbar-lang-wrapper">
                    <select
                        className="topbar-lang-select"
                        value={language}
                        onChange={(e) => onLanguageChange(e.target.value)}
                    >
                        {LANGUAGES.map((lang) => (
                            <option key={lang.id} value={lang.id}>
                                {lang.label}
                            </option>
                        ))}
                    </select>
                    <span
                        className={`topbar-validation-badge ${currentLang.hasValidation ? 'badge--live' : 'badge--highlight'}`}
                        title={
                            currentLang.hasValidation
                                ? 'Live error diagnostics enabled'
                                : 'Syntax highlighting only — no language server'
                        }
                    >
                        {currentLang.hasValidation ? 'Live errors' : 'Highlight only'}
                    </span>
                </div>

                <button className="topbar-leave" onClick={onLeave}>
                    Leave
                </button>
            </div>
        </div>
    );
}
