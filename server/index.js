const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*', // Allow all origins for simplicity in this MVP
        methods: ['GET', 'POST'],
    },
});

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // Relay drawing events to other clients
    socket.on('draw', (data) => {
        socket.broadcast.emit('draw', data);
    });

    socket.on('beginPath', (data) => {
        socket.broadcast.emit('beginPath', data);
    });

    socket.on('endPath', () => {
        socket.broadcast.emit('endPath');
    });

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });
});

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
