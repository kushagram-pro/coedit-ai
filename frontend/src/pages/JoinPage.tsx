import { useState } from 'react';
import '../styles/JoinPage.css';

interface JoinPageProps {
    onJoin: (roomId: string, username: string) => void;
}

function generateRoomId(): string {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
}

export default function JoinPage({ onJoin }: JoinPageProps) {
    const [roomId, setRoomId] = useState('');
    const [username, setUsername] = useState('');

    const canJoin = roomId.trim() && username.trim();

    const handleJoin = () => {
        if (canJoin) onJoin(roomId.trim(), username.trim());
    };

    const handleCreate = () => {
        if (!username.trim()) return;
        onJoin(generateRoomId(), username.trim());
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') handleJoin();
    };

    return (
        <div className="join-container">
            <div className="join-card">
                <h1 className="join-title">CoEdit AI</h1>
                <p className="join-subtitle">Real-time collaborative code editor</p>
                <div className="join-form">
                    <input
                        className="join-input"
                        type="text"
                        placeholder="Your name"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        onKeyDown={handleKeyDown}
                        autoFocus
                    />
                    <input
                        className="join-input"
                        type="text"
                        placeholder="Room ID"
                        value={roomId}
                        onChange={(e) => setRoomId(e.target.value)}
                        onKeyDown={handleKeyDown}
                    />
                    <button
                        className="join-button"
                        onClick={handleJoin}
                        disabled={!canJoin}
                    >
                        Join Room
                    </button>
                    <button
                        className="join-button join-button--secondary"
                        onClick={handleCreate}
                        disabled={!username.trim()}
                    >
                        Create New Room
                    </button>
                </div>
            </div>
        </div>
    );
}
