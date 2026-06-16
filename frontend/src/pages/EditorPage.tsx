import { useEffect, useRef, useState, useCallback } from 'react';
import Editor from '@monaco-editor/react';
import type { OnMount } from '@monaco-editor/react';
import socket from '../socket';
import TopBar from '../components/TopBar';
import Toast from '../components/Toast';
import { DEFAULT_LANGUAGE } from '../languages';
import '../styles/EditorPage.css';

export interface User {
    id: string;
    name: string;
    color: string;
}

export interface ToastMessage {
    id: number;
    text: string;
    color?: string;
}

interface RemoteCursor {
    name: string;
    color: string;
    line: number;
    col: number;
}

interface EditorPageProps {
    roomId: string;
    username: string;
    onLeave: () => void;
}

function hexToRgba(hex: string, alpha: number): string {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function getCursorClassName(socketId: string): string {
    return `rc-${socketId.replace(/[^a-zA-Z0-9]/g, '')}`;
}

export default function EditorPage({ roomId, username, onLeave }: EditorPageProps) {
    const [code, setCode] = useState('');
    const [language, setLanguage] = useState(DEFAULT_LANGUAGE);
    const [users, setUsers] = useState<User[]>([]);
    const [toasts, setToasts] = useState<ToastMessage[]>([]);
    const [connected, setConnected] = useState(socket.connected);

    const isRemoteChange = useRef(false);
    const editorRef = useRef<Parameters<OnMount>[0] | null>(null);
    const monacoRef = useRef<Parameters<OnMount>[1] | null>(null);
    const decorationIdsRef = useRef<string[]>([]);
    const remoteCursorsRef = useRef<Map<string, RemoteCursor>>(new Map());
    const styleElRef = useRef<HTMLStyleElement | null>(null);
    const toastIdRef = useRef(0);
    const lastCursorEmitRef = useRef(0);

    const addToast = useCallback((text: string, color?: string) => {
        const id = toastIdRef.current++;
        setToasts((prev) => [...prev, { id, text, color }]);
    }, []);

    const removeToast = useCallback((id: number) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const ensureCursorStyle = useCallback((socketId: string, color: string) => {
        if (!styleElRef.current) {
            styleElRef.current = document.createElement('style');
            document.head.appendChild(styleElRef.current);
        }
        const className = getCursorClassName(socketId);
        if (!styleElRef.current.textContent?.includes(className)) {
            styleElRef.current.textContent += `
.${className}-line { background: ${hexToRgba(color, 0.1)} !important; }
.${className}-glyph { background: ${color}; border-radius: 50%; opacity: 0.85; }
`;
        }
        return className;
    }, []);

    const refreshDecorations = useCallback(() => {
        const editor = editorRef.current;
        const monaco = monacoRef.current;
        if (!editor || !monaco) return;

        const decorations: {
            range: { startLineNumber: number; startColumn: number; endLineNumber: number; endColumn: number };
            options: Record<string, unknown>;
        }[] = [];

        remoteCursorsRef.current.forEach((cursor, id) => {
            const className = ensureCursorStyle(id, cursor.color);
            decorations.push({
                range: {
                    startLineNumber: cursor.line,
                    startColumn: 1,
                    endLineNumber: cursor.line,
                    endColumn: 1,
                },
                options: {
                    isWholeLine: true,
                    className: `${className}-line`,
                    glyphMarginClassName: `${className}-glyph`,
                    glyphMarginHoverMessage: { value: `**${cursor.name}**` },
                    stickiness: 1, // NeverGrowsWhenTypingAtStart
                },
            });
        });

        decorationIdsRef.current = editor.deltaDecorations(decorationIdsRef.current, decorations as any);
    }, [ensureCursorStyle]);

    const handleEditorMount: OnMount = useCallback((editor, monaco) => {
        editorRef.current = editor;
        monacoRef.current = monaco;

        editor.onDidChangeCursorPosition((e) => {
            const now = Date.now();
            if (now - lastCursorEmitRef.current > 50) {
                lastCursorEmitRef.current = now;
                socket.emit('cursor_move', {
                    roomId,
                    line: e.position.lineNumber,
                    col: e.position.column,
                });
            }
        });
    }, [roomId]);

    useEffect(() => {
        socket.emit('join_room', { roomId, username });

        const onCode = (incoming: string) => {
            isRemoteChange.current = true;
            setCode(incoming);
        };
        const onLanguage = (incoming: string) => setLanguage(incoming);
        const onUserList = (list: User[]) => setUsers(list);
        const onUserJoined = ({ name, color }: { name: string; color: string }) =>
            addToast(`${name} joined`, color);
        const onUserLeft = ({ name }: { name: string }) =>
            addToast(`${name} left`);
        const onCursorUpdate = ({ id, name, color, line, col }: { id: string; name: string; color: string; line: number; col: number }) => {
            remoteCursorsRef.current.set(id, { name, color, line, col });
            refreshDecorations();
        };
        const onCursorState = (cursors: Array<{ id: string; name: string; color: string; line: number; col: number }>) => {
            cursors.forEach(({ id, name, color, line, col }) => {
                remoteCursorsRef.current.set(id, { name, color, line, col });
            });
            refreshDecorations();
        };
        const onCursorRemove = (id: string) => {
            remoteCursorsRef.current.delete(id);
            refreshDecorations();
        };
        const onConnect = () => setConnected(true);
        const onDisconnect = () => setConnected(false);

        socket.on('receive_code', onCode);
        socket.on('receive_language', onLanguage);
        socket.on('user_list', onUserList);
        socket.on('user_joined', onUserJoined);
        socket.on('user_left', onUserLeft);
        socket.on('cursor_update', onCursorUpdate);
        socket.on('cursor_state', onCursorState);
        socket.on('cursor_remove', onCursorRemove);
        socket.on('connect', onConnect);
        socket.on('disconnect', onDisconnect);

        return () => {
            socket.emit('leave_room', roomId);
            socket.off('receive_code', onCode);
            socket.off('receive_language', onLanguage);
            socket.off('user_list', onUserList);
            socket.off('user_joined', onUserJoined);
            socket.off('user_left', onUserLeft);
            socket.off('cursor_update', onCursorUpdate);
            socket.off('cursor_state', onCursorState);
            socket.off('cursor_remove', onCursorRemove);
            socket.off('connect', onConnect);
            socket.off('disconnect', onDisconnect);

            styleElRef.current?.remove();
            styleElRef.current = null;
            remoteCursorsRef.current.clear();
        };
    }, [roomId, username, addToast, refreshDecorations]);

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
                users={users}
                language={language}
                connected={connected}
                onLanguageChange={handleLanguageChange}
                onLeave={onLeave}
            />
            <div className="editor-wrapper">
                <Editor
                    height="100%"
                    language={language}
                    theme="vs-dark"
                    value={code}
                    onChange={handleCodeChange}
                    onMount={handleEditorMount}
                    options={{
                        fontSize: 14,
                        minimap: { enabled: false },
                        wordWrap: 'on',
                        automaticLayout: true,
                        scrollBeyondLastLine: false,
                        glyphMargin: true,
                    }}
                />
            </div>
            <Toast messages={toasts} onRemove={removeToast} />
        </div>
    );
}
