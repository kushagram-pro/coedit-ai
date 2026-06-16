import { useState } from 'react';
import JoinPage from './pages/JoinPage';
import EditorPage from './pages/EditorPage';
import './styles/global.css';

interface Session {
    roomId: string;
    username: string;
}

export default function App() {
    const [session, setSession] = useState<Session | null>(null);

    if (!session) {
        return (
            <JoinPage
                onJoin={(roomId, username) => setSession({ roomId, username })}
            />
        );
    }

    return (
        <EditorPage
            roomId={session.roomId}
            username={session.username}
            onLeave={() => setSession(null)}
        />
    );
}
