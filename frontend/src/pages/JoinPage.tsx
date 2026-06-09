import { useState } from 'react';
import '../styles/JoinPage.css';

interface JoinPageProps {
    onJoin: (roomId: string) => void;
}

export default function JoinPage({ onJoin }: JoinPageProps) {
    const [roomId, setRoomId] = useState('');

    const handleJoin = () => {
        const trimmed = roomId.trim();
        if (trimmed) onJoin(trimmed);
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
                        placeholder="Enter Room ID"
                        value={roomId}
                        onChange={(e) => setRoomId(e.target.value)}
                        onKeyDown={handleKeyDown}
                        autoFocus
                    />
                    <button className="join-button" onClick={handleJoin} disabled={!roomId.trim()}>
                        Join Room
                    </button>
                </div>
            </div>
        </div>
    );
}
