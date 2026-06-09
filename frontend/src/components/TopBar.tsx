import { useState } from 'react';
import { LANGUAGES, findLanguage } from '../languages';
import '../styles/TopBar.css';

interface TopBarProps {
    roomId: string;
    userCount: number;
    language: string;
    onLanguageChange: (language: string) => void;
}

export default function TopBar({ roomId, userCount, language, onLanguageChange }: TopBarProps) {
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
            <span className="topbar-title">CoEdit AI</span>

            <div className="topbar-meta">
                <span className="topbar-room">Room: <strong>{roomId}</strong></span>
                <span className="topbar-users">Users Online: <strong>{userCount}</strong></span>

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

                <button className="topbar-copy" onClick={handleCopy}>
                    {copied ? 'Copied!' : 'Copy Room ID'}
                </button>
            </div>
        </div>
    );
}
