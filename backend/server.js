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

// In-memory storage: roomId -> { code, language, users: Set<socketId> }
const rooms = {};

function getOrCreateRoom(roomId) {
    if (!rooms[roomId]) {
        rooms[roomId] = { code: '', language: 'javascript', users: new Set() };
    }
    return rooms[roomId];
}

io.on('connection', (socket) => {
    console.log(`Connected: ${socket.id}`);

    socket.on('join_room', (roomId) => {
        socket.join(roomId);
        const room = getOrCreateRoom(roomId);
        room.users.add(socket.id);
        socket.data.roomId = roomId;

        // Send existing room state to the newly joined user
        socket.emit('receive_code', room.code);
        socket.emit('receive_language', room.language);

        // Broadcast updated user count to everyone in the room
        io.to(roomId).emit('user_count', { count: room.users.size });

        console.log(`${socket.id} joined room ${roomId} (${room.users.size} users)`);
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
            // Broadcast to everyone else in the room
            socket.to(roomId).emit('receive_language', language);
        }
    });

    socket.on('disconnect', () => {
        const roomId = socket.data.roomId;
        if (roomId && rooms[roomId]) {
            rooms[roomId].users.delete(socket.id);
            const count = rooms[roomId].users.size;
            io.to(roomId).emit('user_count', { count });
            if (count === 0) delete rooms[roomId];
        }
        console.log(`Disconnected: ${socket.id}`);
    });
});

server.listen(5000, () => {
    console.log('Server running on port 5000');
});
