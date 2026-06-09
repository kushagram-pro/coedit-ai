import { useEffect, useRef, useState } from 'react';
import Editor from '@monaco-editor/react';
import socket from '../socket';
import TopBar from '../components/TopBar';
import { DEFAULT_LANGUAGE } from '../languages';
import '../styles/EditorPage.css';

interface EditorPageProps {
    roomId: string;
}

export default function EditorPage({ roomId }: EditorPageProps) {
    const [code, setCode] = useState('');
    const [userCount, setUserCount] = useState(1);
    const [language, setLanguage] = useState(DEFAULT_LANGUAGE);

    // Prevent re-emitting changes that came from the server
    const isRemoteChange = useRef(false);

    useEffect(() => {
        socket.emit('join_room', roomId);

        socket.on('receive_code', (incoming: string) => {
            isRemoteChange.current = true;
            setCode(incoming);
        });

        socket.on('receive_language', (incoming: string) => {
            setLanguage(incoming);
        });

        socket.on('user_count', ({ count }: { count: number }) => {
            setUserCount(count);
        });

        return () => {
            socket.off('receive_code');
            socket.off('receive_language');
            socket.off('user_count');
        };
    }, [roomId]);

    const handleCodeChange = (value: string | undefined) => {
        if (isRemoteChange.current) {
            isRemoteChange.current = false;
            return;
        }
        const newCode = value ?? '';
        setCode(newCode);
        socket.emit('code_change', { roomId, code: newCode });
    };

    const handleLanguageChange = (newLanguage: string) => {
        setLanguage(newLanguage);
        socket.emit('language_change', { roomId, language: newLanguage });
    };

    return (
        <div className="editor-container">
            <TopBar
                roomId={roomId}
                userCount={userCount}
                language={language}
                onLanguageChange={handleLanguageChange}
            />
            <div className="editor-wrapper">
                <Editor
                    height="100%"
                    language={language}
                    theme="vs-dark"
                    value={code}
                    onChange={handleCodeChange}
                    options={{
                        fontSize: 14,
                        minimap: { enabled: false },
                        wordWrap: 'on',
                        automaticLayout: true,
                        scrollBeyondLastLine: false,
                    }}
                />
            </div>
        </div>
    );
}
