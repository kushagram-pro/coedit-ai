const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
    cors: { origin: '*' }
});

const USER_COLORS = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
    '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#82E0AA',
    '#F8B4B4', '#A8E6CF', '#FFD3A5', '#C3B1E1', '#B5EAD7',
];

let colorIndex = 0;

// rooms: roomId -> { code, language, users: Map<socketId, {name, color}>, cursors: Map<socketId, {line, col}> }
const rooms = {};

function getOrCreateRoom(roomId) {
    if (!rooms[roomId]) {
        rooms[roomId] = {
            code: '',
            language: 'javascript',
            users: new Map(),
            cursors: new Map(),
        };
    }
    return rooms[roomId];
}

function getUserList(room) {
    return Array.from(room.users.entries()).map(([id, user]) => ({
        id,
        name: user.name,
        color: user.color,
    }));
}

io.on('connection', (socket) => {
    console.log(`Connected: ${socket.id}`);

    socket.on('join_room', ({ roomId, username }) => {
        socket.join(roomId);
        const room = getOrCreateRoom(roomId);

        const color = USER_COLORS[colorIndex % USER_COLORS.length];
        colorIndex++;

        room.users.set(socket.id, { name: username, color });
        socket.data.roomId = roomId;
        socket.data.username = username;

        // Send current room state to the joining user
        socket.emit('receive_code', room.code);
        socket.emit('receive_language', room.language);
        socket.emit('user_list', getUserList(room));

        // Send existing cursor positions to the joining user
        const cursorState = [];
        room.cursors.forEach((pos, id) => {
            const user = room.users.get(id);
            if (user) cursorState.push({ id, name: user.name, color: user.color, ...pos });
        });
        if (cursorState.length > 0) socket.emit('cursor_state', cursorState);

        // Notify everyone else of the new user
        socket.to(roomId).emit('user_joined', { name: username, color });
        socket.to(roomId).emit('user_list', getUserList(room));

        console.log(`${username} (${socket.id}) joined room ${roomId} (${room.users.size} users)`);
    });

    socket.on('leave_room', (roomId) => {
        const username = socket.data.username;
        socket.leave(roomId);
        if (rooms[roomId]) {
            rooms[roomId].users.delete(socket.id);
            rooms[roomId].cursors.delete(socket.id);
            socket.to(roomId).emit('user_left', { id: socket.id, name: username });
            socket.to(roomId).emit('user_list', getUserList(rooms[roomId]));
            socket.to(roomId).emit('cursor_remove', socket.id);
            if (rooms[roomId].users.size === 0) delete rooms[roomId];
        }
        socket.data.roomId = undefined;
        console.log(`${username} left room ${roomId}`);
    });

    socket.on('code_change', ({ roomId, code }) => {
        const room = rooms[roomId];
        if (room) {
            room.code = code;
            socket.to(roomId).emit('receive_code', code);
        }
    });

    socket.on('language_change', ({ roomId, language }) => {
        const room = rooms[roomId];
        if (room) {
            room.language = language;
            socket.to(roomId).emit('receive_language', language);
        }
    });

    socket.on('cursor_move', ({ roomId, line, col }) => {
        const room = rooms[roomId];
        if (room) {
            room.cursors.set(socket.id, { line, col });
            const user = room.users.get(socket.id);
            if (user) {
                socket.to(roomId).emit('cursor_update', {
                    id: socket.id,
                    name: user.name,
                    color: user.color,
                    line,
                    col,
                });
            }
        }
    });

    socket.on('disconnect', () => {
        const roomId = socket.data.roomId;
        const username = socket.data.username;
        if (roomId && rooms[roomId]) {
            rooms[roomId].users.delete(socket.id);
            rooms[roomId].cursors.delete(socket.id);
            socket.to(roomId).emit('user_left', { id: socket.id, name: username });
            socket.to(roomId).emit('user_list', getUserList(rooms[roomId]));
            socket.to(roomId).emit('cursor_remove', socket.id);
            if (rooms[roomId].users.size === 0) delete rooms[roomId];
        }
        console.log(`Disconnected: ${username || socket.id}`);
    });
});

server.listen(5000, () => {
    console.log('Server running on port 5000');
});
