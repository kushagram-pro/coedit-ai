import { useState } from 'react';
import JoinPage from './pages/JoinPage';
import EditorPage from './pages/EditorPage';
import './styles/global.css';

export default function App() {
    const [roomId, setRoomId] = useState<string | null>(null);

    if (!roomId) {
        return <JoinPage onJoin={setRoomId} />;
    }

    return <EditorPage roomId={roomId} />;
}
